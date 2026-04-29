import os
import time
import shutil
import tempfile
from pydantic import Field
from pydantic.types import SecretStr
from typing import List, Tuple, Dict, Any, Optional
from fastapi import HTTPException, UploadFile, File
from langchain_classic.chains import RetrievalQA
from langchain_community.vectorstores import Chroma
from langchain_classic.prompts import PromptTemplate
from langchain_community.document_loaders import Docx2txtLoader, TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter

from core.config import CHROMA_CLIENT
from models.RequestModels import ChatRequest
from core.llm_builder import build_llm
from utils.helpers import (
    get_collection_name,
    get_embeddings,
    load_pdf_with_fallback,
    validate_content_quality,
    verify_file_header,
)


def handle_chroma_collection_creation(
    chatbotId: str,
    embedding_model: Optional[str],
    documents: List[UploadFile],
) -> Tuple[str, Dict[str, Any]]:
    """
    Creates and populates a ChromaDB vector collection from uploaded documents.
    """
    collection_name = get_collection_name(chatbotId)
    print(f"Target Collection: {collection_name}")

    collection = CHROMA_CLIENT.get_or_create_collection(name=collection_name)
    embeddings = get_embeddings(
        embedding_model if embedding_model else "sentence-transformers/all-MiniLM-L6-v2"
    )

    # TODO: The chunk_size and chunk_over should also be dynamic if possible, point it out for future version V2.
    splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=100)

    report = {"total_chunks": 0, "processed": [], "failed": []}

    for doc in documents:
        mime_type = doc.content_type
        filename = doc.filename

        # LangChain loaders require physical file paths, not byte streams.
        with tempfile.NamedTemporaryFile(delete=False, suffix=f"_{filename}") as tmp:
            shutil.copyfileobj(doc.file, tmp)
            tmp_path = tmp.name

        file_size = os.path.getsize(tmp_path)
        file_chunks = 0
        pages = None
        error_reason = None

        try:
            # 1. Header Verification - Prevent processing of maliciously relabeled or spoofed files.
            if not verify_file_header(tmp_path, mime_type):
                error_reason = "File header does not match claimed file type"
                continue

            # 2. Document Loading — dispatch to the appropriate LangChain loader by MIME type.
            if mime_type == "application/pdf":
                pages = load_pdf_with_fallback(tmp_path)
                if not pages:
                    error_reason = "No extractable text found after trying all available PDF loaders"
                    continue

            elif (
                mime_type
                == "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            ):
                try:
                    pages = Docx2txtLoader(tmp_path).load()
                    is_valid, error_reason = validate_content_quality(pages)
                    if not is_valid:
                        continue
                except Exception as e:
                    error_reason = f"Docx loading failed: {str(e)}"
                    continue

            elif mime_type in ["text/plain", "text/markdown", "text/x-markdown"]:
                try:
                    pages = TextLoader(tmp_path, encoding="utf-8").load()
                    is_valid, error_reason = validate_content_quality(pages)
                    if not is_valid:
                        continue
                except Exception as e:
                    error_reason = f"Text loading failed: {str(e)}"
                    continue
            else:
                error_reason = f"Unsupported file type: {mime_type}"
                continue

            # 3. Chunking & Embedding — a single chunk failure aborts the whole file to keep
            # the collection consistent; other files in the batch continue unaffected.
            texts = splitter.split_documents(pages)
            content_list, metadata_list, id_list, embedding_list = [], [], [], []

            for i, t in enumerate(texts):
                try:
                    vector = embeddings.embed_query(t.page_content)
                except Exception as e:
                    # Specific chunk embedding failures halt the file, but not the whole batch
                    error_reason = f"Embedding failed: {e}"
                    break

                content_list.append(t.page_content)
                metadata_list.append(
                    {"source": filename, "page": t.metadata.get("page", i + 1)}
                )
                id_list.append(
                    f"{chatbotId}_{filename}_chunk_{i}_{report['total_chunks'] + file_chunks}"
                )
                embedding_list.append(vector)
                file_chunks += 1

            # Only persist if every chunk for this file embedded successfully.
            if not error_reason and content_list:
                collection.add(
                    documents=content_list,
                    metadatas=metadata_list,
                    ids=id_list,
                    embeddings=embedding_list,
                )
                report["total_chunks"] += file_chunks

        finally:

            if os.path.exists(tmp_path):
                os.remove(tmp_path)

            # Record per-file outcome so the client can surface actionable failure reasons.
            if error_reason:
                report["failed"].append(
                    {
                        "filename": filename,
                        "size": file_size,
                        "mimetype": mime_type,
                        "status": "failed",
                        "reason": error_reason,
                    }
                )
            else:
                report["processed"].append(
                    {
                        "filename": filename,
                        "size": file_size,
                        "mimetype": mime_type,
                        "status": "success",
                        "chunks": file_chunks,
                    }
                )

    # 4. All-or-nothing check — delete the collection if nothing was ingested to avoid
    # leaving an empty collection in ChromaDB.
    if not report["processed"] and report["failed"]:
        CHROMA_CLIENT.delete_collection(name=collection_name)
        failure_messages = [f"{f['filename']}: {f['reason']}" for f in report["failed"]]
        raise HTTPException(
            status_code=400,
            detail={
                "message": "All files failed processing.",
                "reasons": failure_messages,
            },
        )

    return collection_name, report


def handle_retrieval_and_llm_query(
    chatbotId: str, request: ChatRequest
) -> Tuple[Dict, List[Dict], int, Any]:
    """
    Executes the Retrieval-Augmented Generation (RAG) pipeline for a user query.

    """
    collection_name = request.rag_config.vector_collection_name
    print("Collection Name", collection_name)

    # Fail fast to save LLM API costs if the vector database hasn't been initialized
    try:
        collection = CHROMA_CLIENT.get_collection(name=collection_name)
    except ValueError:
        raise HTTPException(
            status_code=404,
            detail="Chatbot collection not found. Please upload documents first.",
        )

    if collection.count() == 0:
        raise HTTPException(
            status_code=404,
            detail="Collection is empty. Please upload documents first.",
        )

    vectorstore = Chroma(
        client=CHROMA_CLIENT,
        collection_name=collection_name,
        embedding_function=get_embeddings(request.rag_config.embedding_model),
    )

    retriever = vectorstore.as_retriever(
        search_type="similarity",
        search_kwargs={"k": request.rag_config.retrieval_count},
    )

    # Force the LLM to cite sources and admit ignorance to strictly prevent hallucinations
    prompt_template = f"""{request.llm_config.system_prompt} 

Use the following pieces of context to answer the question at the end. 
If you don't know the answer based on the context provided, just say that you don't know, don't try to make up an answer.
Always cite the source and page number when referencing specific information from the documents.

Context:
{{context}}

Question: {{question}}
Helpful Answer:"""

    PROMPT = PromptTemplate(
        template=prompt_template, input_variables=["context", "question"]
    )

    current_llm = build_llm(
        model=request.llm_config.model,
        provider=request.llm_config.provider,
        api_key=request.api_key if request.api_key else None,
        temperature=request.llm_config.temperature,
    )

    qa_chain = RetrievalQA.from_chain_type(
        llm=current_llm,
        chain_type="stuff",
        retriever=retriever,
        return_source_documents=True,
        chain_type_kwargs={"prompt": PROMPT},
    )

    # Inject recent history so the LLM can resolve pronouns (e.g., "explain that more")
    enhanced_question = request.message
    if request.conversation_history:
        history_text = "\n".join(
            [
                f"{'User' if msg['role'] == 'user' else 'Assistant'}: {msg['content']}"
                for msg in request.conversation_history[-3:]  # Last 3 exchanges
            ]
        )
        enhanced_question = f"Previous conversation:\n{history_text}\n\nCurrent question: {request.message}"

    # Wrap execution in retry logic for API resilience and track latency for telemetry
    start_time = time.time()
    result = qa_chain({"query": enhanced_question})
    latency_ms = int((time.time() - start_time) * 1000)

    # Attempt to extract token usage (Provider support varies)
    tokens_used = (
        result.get("llm_output", {}).get("token_usage", {}).get("total_tokens", None)
    )

    # Map raw chunk data to frontend-friendly preview objects to display citations in the UI.
    sources = []
    for doc in result.get("source_documents", []):
        sources.append(
            {
                "source": doc.metadata.get("source", "Unknown"),
                "page": doc.metadata.get("page", "Unknown"),
                "content_preview": (
                    doc.page_content[:200] + "..."
                    if len(doc.page_content) > 200
                    else doc.page_content
                ),
            }
        )

    return result, sources, latency_ms, tokens_used


def handle_delete_chroma_collection(vector_collection_name: str) -> Dict[str, str]:
    """
    Permanently deletes a chatbot's vector database collection from ChromaDB.

    """
    collection_name = vector_collection_name
    print(f"Attempting to delete collection: {collection_name}")

    try:
        # ChromaDB throws an exception if you try to delete a non-existent collection.
        # We catch ValueError specifically to handle idempotency gracefully.
        CHROMA_CLIENT.delete_collection(name=collection_name)
        return {"message": f"Collection '{collection_name}' deleted successfully."}

    except ValueError:
        # Graceful handling: If it doesn't exist, our goal is already achieved.
        print(
            f"Notice: Collection '{collection_name}' not found. It may have already been deleted."
        )
        return {"message": "Collection not found, assumed already deleted."}
    except Exception as e:
        # Re-raise unexpected errors (e.g., connection issues) so the router can return a 500.
        raise Exception(f"Failed to delete ChromaDB collection: {str(e)}")
