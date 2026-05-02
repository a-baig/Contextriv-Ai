import os
import chromadb
from dotenv import load_dotenv
from pydantic.types import SecretStr

load_dotenv()

MONGO_URI = os.getenv("MONGODB_URI", "")
DB_NAME = os.getenv("DB_NAME", "contextrivai")
ORIGINS = os.getenv("ALLOWED_ORIGINS", "").split(",")
GEMINI_API_KEY = SecretStr(os.getenv("GEMINI_API_KEY", ""))
GROQ_API_KEY = SecretStr(os.getenv("GROQ_API_KEY", ""))

if not MONGO_URI:
    raise ValueError(
        "MONGO_URI is not defined in the environment variables. This is required to connect to the right MongoDB database."
    )

if not ORIGINS or ORIGINS == [""]:
    raise ValueError(
        "ORIGINS are not defined in the environment variables. These are required for CORS configuration."
    )

if not GEMINI_API_KEY:
    raise ValueError("GEMINI_API_KEY is not defined in the environment variables.")

if not GROQ_API_KEY:
    raise ValueError("GROQ_API_KEY is not defined in the environment variables.")

CHROMA_CLIENT = chromadb.PersistentClient(path="./chroma_db")
