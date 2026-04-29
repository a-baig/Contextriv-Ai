from pydantic import BaseModel
from typing import List, Optional


class ChatResponse(BaseModel):
    response: str
    sources: List[dict]
    chatbot_id: str
    model: str
    provider: str
    latency_ms: int
    tokens_used: Optional[int] = None
