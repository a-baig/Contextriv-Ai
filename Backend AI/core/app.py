# =============== ./core/app.py =============== #

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from core.config import ORIGINS

def create_app() -> FastAPI:
    """Creates and instance of FastAPI class and attach the CORS middleware with the instance."""
    app = FastAPI(
        title="ContextrivAi RAG Api",
        version="1.0.0"
    )

    # Add middleware
    app.add_middleware(
        CORSMiddleware,
        allow_origins=ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    return app
