"""
Recordings CRUD routes.
"""

import os
from datetime import datetime, timezone
import mimetypes

from bson import ObjectId
from fastapi import APIRouter, File, Form, HTTPException, Request, UploadFile
from fastapi.responses import FileResponse, StreamingResponse

from app.database import get_database
from app.models import (
    RecordingListResponse,
    RecordingResponse,
    recording_doc_to_response,
)
from app.services.storage import delete_file, save_upload, validate_file

router = APIRouter(prefix="/recordings", tags=["Recordings"])


def iter_full_file(file_path: str, chunk_size: int = 1024 * 1024):
    """Generator to stream a full file in chunks."""
    with open(file_path, "rb") as f:
        while chunk := f.read(chunk_size):
            yield chunk


@router.post("/upload", response_model=RecordingResponse, status_code=201)
async def upload_recording(
    file: UploadFile = File(..., description="Audio or video recording file"),
    client_name: str = Form(..., description="Client's name"),
    category: str = Form(..., description="Consultation category"),
    consultation_date: str = Form(..., description="Consultation date (YYYY-MM-DD)"),
):
    """
    Upload a new consultation recording with metadata.
    Saves the file locally and creates a MongoDB document.
    """
    # Validate file type
    is_valid, error_msg = validate_file(file)
    if not is_valid:
        raise HTTPException(status_code=400, detail=error_msg)

    # Save file to disk
    try:
        uuid_filename, file_path, file_size = await save_upload(file)
    except ValueError as e:
        raise HTTPException(status_code=413, detail=str(e))

    # Determine correct MIME type (browsers often send application/octet-stream for .mov)
    mime_type = file.content_type or "application/octet-stream"
    if mime_type == "application/octet-stream" and file.filename:
        guessed, _ = mimetypes.guess_type(file.filename)
        if guessed:
            mime_type = guessed

    # Create database document
    now = datetime.now(timezone.utc)
    doc = {
        "client_name": client_name.strip(),
        "category": category.strip(),
        "consultation_date": consultation_date,
        "file_path": file_path,
        "original_filename": file.filename or "recording",
        "file_size": file_size,
        "mime_type": mime_type,
        "transcript": None,
        "summary": None,
        "created_at": now,
        "updated_at": now,
    }

    db = get_database()
    result = await db["recordings"].insert_one(doc)
    doc["_id"] = str(result.inserted_id)

    return recording_doc_to_response(doc)


@router.get("", response_model=RecordingListResponse)
async def get_all_recordings():
    """Get all recordings, sorted by creation date (newest first)."""
    db = get_database()
    cursor = db["recordings"].find().sort("created_at", -1)
    docs = await cursor.to_list(length=1000)

    recordings = [recording_doc_to_response(doc) for doc in docs]
    return RecordingListResponse(recordings=recordings, total=len(recordings))


@router.get("/search", response_model=RecordingListResponse)
async def search_recordings(q: str = ""):
    """
    Search recordings by client name (case-insensitive).
    Returns all recordings if query is empty.
    """
    db = get_database()

    if q.strip():
        # Case-insensitive regex search on client_name
        query = {"client_name": {"$regex": q.strip(), "$options": "i"}}
    else:
        query = {}

    cursor = db["recordings"].find(query).sort("created_at", -1)
    docs = await cursor.to_list(length=1000)

    recordings = [recording_doc_to_response(doc) for doc in docs]
    return RecordingListResponse(recordings=recordings, total=len(recordings))


@router.get("/{recording_id}", response_model=RecordingResponse)
async def get_recording(recording_id: str):
    """Get a single recording by ID."""
    db = get_database()

    if not ObjectId.is_valid(recording_id):
        raise HTTPException(status_code=400, detail="Invalid recording ID")

    doc = await db["recordings"].find_one({"_id": ObjectId(recording_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Recording not found")

    return recording_doc_to_response(doc)


@router.delete("/{recording_id}", status_code=200)
async def delete_recording(recording_id: str):
    """Delete a recording and its file."""
    db = get_database()

    if not ObjectId.is_valid(recording_id):
        raise HTTPException(status_code=400, detail="Invalid recording ID")

    # Find the document first to get file path
    doc = await db["recordings"].find_one({"_id": ObjectId(recording_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Recording not found")

    # Delete the file
    await delete_file(doc["file_path"])

    # Delete the database document
    await db["recordings"].delete_one({"_id": ObjectId(recording_id)})

    return {"message": "Recording deleted successfully", "id": recording_id}


@router.get("/{recording_id}/file")
async def get_recording_file(recording_id: str, request: Request):
    """Stream the recording file for playback with range request support."""
    db = get_database()

    if not ObjectId.is_valid(recording_id):
        raise HTTPException(status_code=400, detail="Invalid recording ID")

    doc = await db["recordings"].find_one({"_id": ObjectId(recording_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Recording not found")

    file_path = doc["file_path"]
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Recording file not found on disk")

    # Correct MIME type if it was stored as generic
    media_type = doc.get("mime_type", "application/octet-stream")
    if media_type == "application/octet-stream":
        filename = doc.get("original_filename", "")
        guessed, _ = mimetypes.guess_type(filename)
        if guessed:
            media_type = guessed

    # Chrome on Linux doesn't support video/quicktime — remap to video/mp4
    # (MOV and MP4 share the same MPEG-4 container, so this is safe)
    if media_type == "video/quicktime":
        media_type = "video/mp4"

    file_size = os.path.getsize(file_path)
    range_header = request.headers.get("range")

    if range_header:
        # Parse range header: "bytes=start-end"
        range_str = range_header.replace("bytes=", "")
        parts = range_str.split("-")
        start = int(parts[0]) if parts[0] else 0
        end = int(parts[1]) if parts[1] else file_size - 1
        end = min(end, file_size - 1)
        content_length = end - start + 1

        def iter_file():
            with open(file_path, "rb") as f:
                f.seek(start)
                remaining = content_length
                while remaining > 0:
                    chunk_size = min(1024 * 1024, remaining)
                    data = f.read(chunk_size)
                    if not data:
                        break
                    remaining -= len(data)
                    yield data

        return StreamingResponse(
            iter_file(),
            status_code=206,
            media_type=media_type,
            headers={
                "Content-Range": f"bytes {start}-{end}/{file_size}",
                "Accept-Ranges": "bytes",
                "Content-Length": str(content_length),
                "Content-Disposition": "inline",
            },
        )

    return StreamingResponse(
        iter_full_file(file_path),
        media_type=media_type,
        headers={
            "Accept-Ranges": "bytes",
            "Content-Length": str(file_size),
            "Content-Disposition": "inline",
        },
    )


@router.post("/{recording_id}/transcribe", response_model=RecordingResponse)
async def transcribe_recording_endpoint(recording_id: str):
    """
    Trigger AI transcription for a recording.
    Uses OpenAI's gpt-4o-mini-transcribe model.
    """
    from app.services.ai import transcribe_recording

    db = get_database()

    if not ObjectId.is_valid(recording_id):
        raise HTTPException(status_code=400, detail="Invalid recording ID")

    doc = await db["recordings"].find_one({"_id": ObjectId(recording_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Recording not found")

    # Transcribe the file
    try:
        transcript = await transcribe_recording(doc["file_path"])
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Transcription failed: {str(e)}")

    # Update the document
    now = datetime.now(timezone.utc)
    await db["recordings"].update_one(
        {"_id": ObjectId(recording_id)},
        {"$set": {"transcript": transcript, "updated_at": now}},
    )

    # Return updated document
    updated_doc = await db["recordings"].find_one({"_id": ObjectId(recording_id)})
    return recording_doc_to_response(updated_doc)


@router.post("/{recording_id}/summarize", response_model=RecordingResponse)
async def summarize_recording_endpoint(recording_id: str):
    """
    Trigger AI summarization for a recording.
    Requires transcript to exist first. Uses OpenAI's gpt-4o-mini model.
    """
    from app.services.ai import generate_summary

    db = get_database()

    if not ObjectId.is_valid(recording_id):
        raise HTTPException(status_code=400, detail="Invalid recording ID")

    doc = await db["recordings"].find_one({"_id": ObjectId(recording_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Recording not found")

    if not doc.get("transcript"):
        raise HTTPException(
            status_code=400,
            detail="Transcript is required before generating a summary. Please transcribe first.",
        )

    # Generate summary
    try:
        summary = await generate_summary(doc["transcript"])
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Summarization failed: {str(e)}")

    # Update the document
    now = datetime.now(timezone.utc)
    await db["recordings"].update_one(
        {"_id": ObjectId(recording_id)},
        {"$set": {"summary": summary, "updated_at": now}},
    )

    # Return updated document
    updated_doc = await db["recordings"].find_one({"_id": ObjectId(recording_id)})
    return recording_doc_to_response(updated_doc)
