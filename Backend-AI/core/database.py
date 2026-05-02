"""
Database configuration and connection management.
Initializes a global, asynchronous MongoDB connection using Motor.
"""

from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from core.config import MONGO_URI, DB_NAME

client: AsyncIOMotorClient = AsyncIOMotorClient(MONGO_URI)

db: AsyncIOMotorDatabase = client[DB_NAME]


def get_database() -> AsyncIOMotorDatabase:
    """
    Retrieves the active asynchronous MongoDB database instance.

    Returns:
        AsyncIOMotorDatabase: The configured Motor database connection instance,
            ready for asynchronous queries.
    """
    return db
