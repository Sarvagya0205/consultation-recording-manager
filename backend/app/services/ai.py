"""
AI service for transcription and summarization using OpenAI API.
"""

import json
from openai import OpenAI

from app.config import get_settings


def _get_client() -> OpenAI:
    """Get an OpenAI client instance."""
    settings = get_settings()
    if not settings.has_openai_key:
        raise RuntimeError("OpenAI API key is not configured")
    return OpenAI(api_key=settings.OPENAI_API_KEY)


async def transcribe_recording(file_path: str) -> str:
    """
    Transcribe an audio/video recording using OpenAI's gpt-4o-mini-transcribe model.

    Args:
        file_path: Absolute path to the recording file.

    Returns:
        The transcription text.

    Raises:
        RuntimeError: If OpenAI API key is not configured.
        Exception: If the API call fails.
    """
    import os

    client = _get_client()

    # OpenAI only supports: mp3, mp4, mpeg, mpga, m4a, wav, webm
    # Map unsupported extensions to compatible ones
    ext_map = {
        ".mov": ".mp4",   # MOV and MP4 share the same container format
        ".ogg": ".webm",
        ".avi": ".mp4",
        ".mkv": ".mp4",
        ".flac": ".wav",
    }

    _, ext = os.path.splitext(file_path)
    mapped_ext = ext_map.get(ext.lower(), ext)
    safe_filename = f"recording{mapped_ext}"

    with open(file_path, "rb") as audio_file:
        transcription = client.audio.transcriptions.create(
            model="gpt-4o-mini-transcribe",
            file=(safe_filename, audio_file),
        )

    return transcription.text


async def generate_summary(transcript: str) -> dict:
    """
    Generate a structured summary from a transcript using OpenAI's gpt-4o-mini.

    Args:
        transcript: The full transcription text.

    Returns:
        A dict with keys: overview, key_concerns, recommendations, follow_up_actions.

    Raises:
        RuntimeError: If OpenAI API key is not configured.
        Exception: If the API call fails.
    """
    client = _get_client()

    system_prompt = """You are an expert astrology consultation analyst. Given a transcript of an astrology consultation, 
generate a structured summary. Return your response as a valid JSON object with exactly these keys:

{
    "overview": "A concise 2-3 sentence overview of the consultation",
    "key_concerns": ["List of key concerns or topics discussed by the client"],
    "recommendations": ["List of recommendations or insights provided by the astrologer"],
    "follow_up_actions": ["List of follow-up actions or next steps suggested"]
}

Be thorough but concise. Extract the most important information from the consultation.
If certain sections have no relevant content, use empty arrays or an appropriate brief message.
Return ONLY the JSON object, no additional text."""

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": f"Please analyze this consultation transcript and provide a structured summary:\n\n{transcript}"},
        ],
        temperature=0.3,
        response_format={"type": "json_object"},
    )

    result_text = response.choices[0].message.content
    summary = json.loads(result_text)

    # Ensure all expected keys exist
    return {
        "overview": summary.get("overview", ""),
        "key_concerns": summary.get("key_concerns", []),
        "recommendations": summary.get("recommendations", []),
        "follow_up_actions": summary.get("follow_up_actions", []),
    }
