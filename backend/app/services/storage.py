"""
File storage service for managing uploaded recording files.
"""

import os
import uuid
import aiofiles
from fastapi import UploadFile

from app.config import get_settings


# Allowed MIME types for audio/video uploads
ALLOWED_MIME_TYPES = {
    # Audio
    "audio/mpeg",
    "audio/mp3",
    "audio/wav",
    "audio/x-wav",
    "audio/ogg",
    "audio/webm",
    "audio/mp4",
    "audio/m4a",
    "audio/x-m4a",
    "audio/aac",
    "audio/flac",
    # Video
    "video/mp4",
    "video/webm",
    "video/ogg",
    "video/quicktime",
    "video/x-msvideo",
    "video/x-matroska",
}


def get_upload_dir() -> str:
    """Get the absolute path to the uploads directory, creating it if needed."""
    settings = get_settings()
    upload_dir = os.path.abspath(settings.UPLOAD_DIR)
    os.makedirs(upload_dir, exist_ok=True)
    return upload_dir


def validate_file(file: UploadFile) -> tuple[bool, str]:
    """
    Validate the uploaded file type.
    Returns (is_valid, error_message).
    """
    if not file.content_type:
        # Check file extension as fallback
        if file.filename and file.filename.lower().endswith(('.mov', '.mp4', '.mp3', '.wav', '.webm', '.ogg', '.m4a', '.aac', '.flac', '.mkv', '.avi')):
            return True, ""
        return False, "File has no content type"

    # Accept any audio/* or video/* MIME type
    if file.content_type.startswith("audio/") or file.content_type.startswith("video/"):
        return True, ""

    if file.content_type in ALLOWED_MIME_TYPES:
        return True, ""

    # For generic MIME types (e.g. application/octet-stream), check file extension
    if file.filename and file.filename.lower().endswith(('.mov', '.mp4', '.mp3', '.wav', '.webm', '.ogg', '.m4a', '.aac', '.flac', '.mkv', '.avi')):
        return True, ""

    return False, f"Unsupported file type: {file.content_type}. Allowed types: audio/*, video/*"


async def save_upload(file: UploadFile) -> tuple[str, str, int]:
    """
    Save an uploaded file to the uploads directory with a UUID filename.

    Returns:
        tuple: (uuid_filename, absolute_file_path, file_size_bytes)
    """
    settings = get_settings()
    upload_dir = get_upload_dir()

    # Generate UUID filename while preserving the extension
    original_name = file.filename or "recording"
    _, ext = os.path.splitext(original_name)
    if not ext:
        # Try to infer extension from content type
        ext_map = {
            "audio/mpeg": ".mp3",
            "audio/mp3": ".mp3",
            "audio/wav": ".wav",
            "audio/x-wav": ".wav",
            "audio/ogg": ".ogg",
            "audio/webm": ".webm",
            "audio/mp4": ".m4a",
            "audio/m4a": ".m4a",
            "audio/aac": ".aac",
            "audio/flac": ".flac",
            "video/mp4": ".mp4",
            "video/webm": ".webm",
            "video/ogg": ".ogv",
            "video/quicktime": ".mov",
        }
        ext = ext_map.get(file.content_type or "", ".bin")

    uuid_filename = f"{uuid.uuid4()}{ext}"
    file_path = os.path.join(upload_dir, uuid_filename)

    # Write file in chunks to handle large files
    file_size = 0
    async with aiofiles.open(file_path, "wb") as out_file:
        while chunk := await file.read(1024 * 1024):  # 1 MB chunks
            file_size += len(chunk)
            # Check file size limit
            if file_size > settings.max_file_size_bytes:
                # Clean up partial file
                await out_file.close()
                os.remove(file_path)
                raise ValueError(
                    f"File exceeds maximum size of {settings.MAX_FILE_SIZE_MB} MB"
                )
            await out_file.write(chunk)

    return uuid_filename, file_path, file_size


async def delete_file(file_path: str) -> bool:
    """
    Delete a file from the filesystem.

    Returns:
        bool: True if file was deleted, False if it didn't exist.
    """
    abs_path = os.path.abspath(file_path)
    if os.path.exists(abs_path):
        os.remove(abs_path)
        return True
    return False
