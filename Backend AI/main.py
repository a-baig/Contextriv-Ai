import uvicorn
import os

from core.app import create_app
from core.config import load_dotenv
from core.database import get_database
from routes.ChatbotRoutes import ChatbotRouter

load_dotenv()

# App factory handles FastAPI instantiation and CORS config to keep this entrypoint lean.
app = create_app()
app.include_router(ChatbotRouter, prefix="/api/v1/chatbots")

@app.get("/health", tags=["Health Check"])
async def health_check():
    """Health check endpoint for uptime monitoring and deployment health checks."""
    return "FastAPI app is running successfully!"


if __name__ == "__main__":
    uvicorn.run(
        "main:app", host="0.0.0.0", port=int(os.getenv("PORT", "8000")), reload=True
    )
