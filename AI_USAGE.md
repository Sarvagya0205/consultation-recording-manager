# AI Usage Documentation

## Overview

This project integrates OpenAI's API to provide two AI-powered features:
1. **Audio/Video Transcription** — Converting consultation recordings to text
2. **Consultation Summarization** — Generating structured summaries from transcripts

---

## Models Used

### `gpt-4o-mini-transcribe`
- **Purpose**: Audio/video transcription
- **Why**: Cost-efficient, high-accuracy speech-to-text model optimized for high-volume transcription tasks
- **Endpoint**: `/v1/audio/transcriptions`
- **File size limit**: 25 MB
- **Supported formats**: mp3, mp4, mpeg, mpga, m4a, wav, webm

### `gpt-4o-mini`
- **Purpose**: Consultation summary generation
- **Why**: Fast, cost-effective language model suitable for structured text analysis
- **Endpoint**: `/v1/chat/completions`
- **Response format**: JSON object

---

## Prompt Engineering

### Summarization Prompt

The summarization prompt instructs the model to act as an "expert astrology consultation analyst" and return a structured JSON response with four sections:

```json
{
    "overview": "2-3 sentence consultation overview",
    "key_concerns": ["List of client concerns discussed"],
    "recommendations": ["List of astrologer recommendations"],
    "follow_up_actions": ["List of follow-up actions suggested"]
}
```

Key prompt design decisions:
- **Temperature**: Set to 0.3 for consistent, focused outputs
- **Response format**: Enforced as `json_object` to guarantee valid JSON
- **Role prompting**: System prompt establishes domain expertise
- **Structured output**: Explicit JSON schema in prompt ensures predictable structure

---

## Integration Architecture

```
User triggers AI feature
        ↓
FastAPI endpoint (routes/recordings.py)
        ↓
AI service (services/ai.py)
        ↓
OpenAI API call
        ↓
Result stored in MongoDB
        ↓
Updated recording returned to frontend
```

---

## Limitations

1. **File size**: OpenAI transcription is limited to 25 MB files
2. **Processing time**: Transcription of long recordings may take significant time
3. **Cost**: Each API call incurs OpenAI usage charges
4. **Language**: Primarily optimized for English consultations
5. **Synchronous**: Current implementation blocks until AI processing completes

---

## Future AI Improvements

- Background processing with progress tracking
- Streaming transcription for real-time results
- Multi-language support
- Custom fine-tuned models for astrology-specific terminology
- Speaker diarization (identifying different speakers)
- Sentiment analysis of consultation tone
- Addition of .MOV file type support for IOS