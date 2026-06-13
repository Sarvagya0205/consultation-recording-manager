"""
Consultation Recording Manager — FastAPI Application Entry Point.
"""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import close_mongo_connection, connect_to_mongo
from app.routes import health, home, recordings


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manage application lifecycle — startup and shutdown."""
    # Startup
    await connect_to_mongo()
    print("🚀 Consultation Recording Manager API started")
    yield
    # Shutdown
    await close_mongo_connection()
    print("👋 Consultation Recording Manager API stopped")


# Create the FastAPI application
app = FastAPI(
    title="Consultation Recording Manager API",
    description="API for managing astrology consultation recordings with AI-powered transcription and summarization.",
    version="1.0.0",
    lifespan=lifespan,
)

# Configure CORS
settings = get_settings()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL,
        "http://localhost:5173",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(health.router, prefix="/api")
app.include_router(home.router, prefix="/api")
app.include_router(recordings.router, prefix="/api")
