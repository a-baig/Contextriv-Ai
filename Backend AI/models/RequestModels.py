from pydantic import BaseModel, Field
from pydantic.types import SecretStr
from typing import List, Optional, Literal


class LLMConfig(BaseModel):
    model: str
    provider: Literal["gemini", "groq", "openrouter"]
    system_prompt: str = "You are a helpful assistant."
    temperature: float = 0.5


class RAGConfig(BaseModel):
    vector_collection_name: str
    embedding_model: str = Field(default="sentence-transformers/all-MiniLM-L6-v2")
    retrieval_count: int = Field(default=5)


class ChatRequest(BaseModel):
    message: str
    api_key: SecretStr
    llm_config: LLMConfig
    rag_config: RAGConfig
    conversation_history: Optional[List[dict]] = Field(default_factory=list)

