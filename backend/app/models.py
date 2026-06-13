"""
Pydantic models for the Recording entity.
"""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


# --- Request Models ---

class RecordingCreate(BaseModel):
    """Schema for creating a new recording (form fields sent with upload)."""
    client_name: str = Field(..., min_length=1, max_length=200, description="Client's name")
    category: str = Field(..., min_length=1, max_length=100, description="Consultation category")
    consultation_date: str = Field(..., description="Consultation date in ISO format (YYYY-MM-DD)")


# --- Database Document Model ---

class SummaryData(BaseModel):
    """Structured AI-generated summary."""
    overview: str = ""
    key_concerns: list[str] = []
    recommendations: list[str] = []
    follow_up_actions: list[str] = []


class RecordingInDB(BaseModel):
    """Full recording document as stored in MongoDB."""
    id: str = Field(..., alias="_id", description="MongoDB document ID")
    client_name: str
    category: str
    consultation_date: str
    file_path: str
    original_filename: str
    file_size: int
    mime_type: str
    transcript: Optional[str] = None
    summary: Optional[SummaryData] = None
    created_at: datetime
    updated_at: datetime

    model_config = {
        "populate_by_name": True,
        "json_encoders": {
            datetime: lambda v: v.isoformat(),
        },
    }


# --- Response Models ---

class RecordingResponse(BaseModel):
    """API response schema for a single recording."""
    id: str
    client_name: str
    category: str
    consultation_date: str
    file_path: str
    original_filename: str
    file_size: int
    mime_type: str
    transcript: Optional[str] = None
    summary: Optional[SummaryData] = None
    created_at: str
    updated_at: str


class RecordingListResponse(BaseModel):
    """API response schema for listing recordings."""
    recordings: list[RecordingResponse]
    total: int


class DashboardStats(BaseModel):
    """Dashboard statistics response."""
    total_recordings: int = 0
    total_transcribed: int = 0
    total_summarized: int = 0
    recent_recordings: list[RecordingResponse] = []
    categories: dict[str, int] = {}


class HealthResponse(BaseModel):
    """Health check response."""
    status: str
    database: str
    uptime_seconds: float


def recording_doc_to_response(doc: dict) -> RecordingResponse:
    """Convert a MongoDB document dict to a RecordingResponse."""
    summary = None
    if doc.get("summary"):
        summary = SummaryData(**doc["summary"])

    return RecordingResponse(
        id=str(doc["_id"]),
        client_name=doc["client_name"],
        category=doc["category"],
        consultation_date=doc["consultation_date"],
        file_path=doc["file_path"],
        original_filename=doc["original_filename"],
        file_size=doc["file_size"],
        mime_type=doc["mime_type"],
        transcript=doc.get("transcript"),
        summary=summary,
        created_at=doc["created_at"].isoformat() if isinstance(doc["created_at"], datetime) else doc["created_at"],
        updated_at=doc["updated_at"].isoformat() if isinstance(doc["updated_at"], datetime) else doc["updated_at"],
    )
