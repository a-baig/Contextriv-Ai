from typing import Tuple
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.document_loaders import (
    PyMuPDFLoader,
    PDFPlumberLoader,
    PyPDFLoader,
)

# In-memory cache to prevent redundant model loading and reduce RAM overhead 
# when the same embedding model is called across multiple requests.
_embedding_cache: dict[str, HuggingFaceEmbeddings] = {}


def get_embeddings(model_name: str) -> HuggingFaceEmbeddings:
    """
    Retrieves or initializes a HuggingFace embedding model using an in-memory cache.
   
    """

    if model_name not in _embedding_cache:
        _embedding_cache[model_name] = HuggingFaceEmbeddings(model_name=model_name)
    return _embedding_cache[model_name]


def get_collection_name(chatbotId: str):
    """
    Generates a standardized ChromaDB collection name for a given chatbot.

    Args:
        chatbotId (str): The unique identifier for the chatbot.

    Returns:
        str: The formatted collection name (e.g., "chatbot_123").
    """
    return f"chatbot_{chatbotId}"


def verify_file_header(file_path: str, mime_type: str | None) -> bool:
    """
    Verifies the magic bytes of a file against its claimed MIME type to prevent spoofing.

    Args:
        file_path (str): The physical path to the temporary file on disk.
        mime_type (str | None): The MIME type claimed by the HTTP request payload.

    Returns:
        bool: True if the file signature matches the MIME type or if it is a raw text format.
              False if the MIME type is missing or the signature is invalid.
    """
    # Fail immediately if the client request omitted the Content-Type header
    if not mime_type:
        return False
    
    with open(file_path, "rb") as f:
        # 4 bytes is the standard length needed to identify PDF and ZIP/DOCX signatures
        header = f.read(4)

    if mime_type == "application/pdf":
        return header.startswith(b"%PDF")
    elif (
        mime_type
        == "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ):
        return header.startswith(b"PK")

    # Text and Markdown files don't have a strict magic byte header
    return True


def validate_content_quality(pages) -> Tuple[bool, str]:
    """
    Evaluates extracted document text to ensure it meets minimum thresholds for RAG utility.

    Checks for empty content, insufficient character count, and excessive whitespace 
    to prevent garbage data from corrupting the vector database.

    Args:
        pages (list): A list of LangChain Document objects containing extracted text.

    Returns:
        tuple: A 2-element tuple containing:
            - bool: True if the content passes quality checks, False otherwise.
            - str: An error message detailing the reason for failure (empty string if valid).
    """
    if not pages:
        return False, "No pages extracted."

    full_text = "".join(page.page_content for page in pages)
    total_chars = len(full_text)

    if total_chars == 0:
        return False, "Extracted text is empty."

    # Strip whitespace to measure actual semantic density
    non_whitespace_chars = len(
        full_text.replace(" ", "").replace("\n", "").replace("\t", "")
    )

    if non_whitespace_chars < 200:
        return (
            False,
            "Extracted text is too short (less than 200 non-whitespace characters).",
        )

    whitespace_ratio = 1 - (non_whitespace_chars / total_chars)
    if whitespace_ratio > 0.8:
        return False, "Extracted text has too much whitespace (over 80%)."

    return True, ""


def load_pdf_with_fallback(file_path: str):
    """
    Attempts to extract valid text from a PDF using multiple loaders in sequence.

    Different PDFs (scanned, digital, corrupted) process differently depending on the parser.
    This iterates through a predefined list of LangChain loaders until one successfully
    extracts quality text.

    Args:
        file_path (str): The path to the PDF file to be processed.

    Returns:
        list | None: A list of extracted Document objects if successful, or None if all loaders fail.
    """
    loaders = [PyMuPDFLoader, PDFPlumberLoader, PyPDFLoader]

    for LoaderClass in loaders:
        try:
            loader = LoaderClass(file_path)
            pages = loader.load()

            is_valid, _ = validate_content_quality(pages)
            if is_valid:
                return pages
        except Exception:
            # Move to the next parser if the current one crashes or returns garbage data
            continue  

    return None
