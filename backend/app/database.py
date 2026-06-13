"""
Async MongoDB connection management using Motor.
"""

from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from app.config import get_settings


class Database:
    """Manages the async MongoDB client lifecycle."""

    client: AsyncIOMotorClient | None = None
    db: AsyncIOMotorDatabase | None = None


# Global database instance
database = Database()


async def connect_to_mongo() -> None:
    """Initialize the MongoDB connection on application startup."""
    settings = get_settings()
    try:
        database.client = AsyncIOMotorClient(
            settings.MONGODB_URI,
            serverSelectionTimeoutMS=5000,
        )
        database.db = database.client[settings.DATABASE_NAME]
        # Verify connection
        await database.client.admin.command("ping")
        print(f"✅ Connected to MongoDB: {settings.DATABASE_NAME}")
    except Exception as e:
        print(f"⚠️  MongoDB connection failed: {e}")
        print("⚠️  The app will start, but database operations will fail.")
        print("⚠️  Please check your MONGODB_URI in .env")
        database.client = None
        database.db = None


async def close_mongo_connection() -> None:
    """Close the MongoDB connection on application shutdown."""
    if database.client:
        database.client.close()
        print("🔌 MongoDB connection closed")


def get_database() -> AsyncIOMotorDatabase:
    """Get the active database instance. Used as a FastAPI dependency."""
    if database.db is None:
        raise RuntimeError("Database not initialized. Call connect_to_mongo() first.")
    return database.db
