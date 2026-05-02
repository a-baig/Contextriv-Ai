from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from typing import List, Optional

from models.RequestModels import ChatRequest
from models.ResponseModels import ChatResponse
from controllers.ChatbotControllers import (
    handle_chroma_collection_creation,
    handle_delete_chroma_collection,
    handle_retrieval_and_llm_query,
)

ChatbotRouter = APIRouter(tags=["Chatbot Management"])


@ChatbotRouter.post("/{chatbotId}")
async def create_chatbot_collection(
    chatbotId: str,
    embedding_model: Optional[str] = Form(None),
    documents: List[UploadFile] = File(...),
):

    try:

        collection_name, report = handle_chroma_collection_creation(
            chatbotId, embedding_model, documents
        )

        return {
            "message": "Collection created successfully",
            "collection_name": collection_name,
            "report": report,
        }

    except HTTPException:
        # Re-raise explicit HTTP exceptions from the controller to preserve accurate status codes
        raise
    except Exception as e:
        print(f"CRITICAL ERROR: {str(e)}")
        with open("error.json", "w") as j:
            import json

            json.dump(e, j)
        raise HTTPException(status_code=500, detail=str(e))


@ChatbotRouter.post("/{chatbotId}/chat")
def chat_with_chatbot(chatbotId: str, request: ChatRequest):
    """
    Executes a RAG-based chat query against a specific chatbot's collection.
    """
    try:
        # TODO (Phase V2): Implement logging and analytics.
        # Store latencyMs and tokensUsed in the database to populate the
        # frontend dashboard analytics for this specific chatbotId.
        result, sources, latency_ms, tokens_used = handle_retrieval_and_llm_query(
            chatbotId, request
        )

        return ChatResponse(
            response=result["result"],
            sources=sources,
            chatbot_id=chatbotId,
            model=request.llm_config.model,
            provider=request.llm_config.provider,
            latency_ms=latency_ms,
            tokens_used=tokens_used,
        )

    except HTTPException:
        raise
    except Exception as e:
        print(f"Error in chat endpoint: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@ChatbotRouter.delete("/{vector_collection_name}")
async def delete_chatbot_collection(vector_collection_name: str):
    """
    Deletes the vector database collection associated with a specific chatbot.

    """
    try:
        result = handle_delete_chroma_collection(vector_collection_name)
        return result
    except Exception as e:
        print(f"Error deleting collection endpoint: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
