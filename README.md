# Consultation Recording Manager

A lightweight consultation recording management system designed to help astrologers securely organize and review consultation recordings. Upload recordings, manage metadata, access previous consultations, and leverage AI-powered transcription and summarization features.

> **Note:** This project was developed as part of a time-constrained technical assessment. The focus was on delivering a functional, well-structured solution while making pragmatic engineering decisions.

---

## Features

### Core Features
- **Upload** consultation recordings (audio & video, including `.mov`, `.mp4`, `.mp3`, `.wav`, `.webm`, and more)
- **Store** consultation metadata (client name, category, consultation date)
- **Dashboard** to view all consultations with card-based layout
- **Search** consultations by client name (case-insensitive)
- **View** consultation details with in-browser media playback (with HTTP Range support for seeking)
- **Delete** consultations with confirmation modal

### AI Features (Bonus)
- **Automatic transcription** using OpenAI's `gpt-4o-mini-transcribe`
- **AI-generated summaries** using `gpt-4o-mini`
- Extraction of:
  - Key concerns
  - Recommendations
  - Follow-up actions

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite 8, Tailwind CSS v4 |
| Backend | FastAPI 0.115, Python 3.12 |
| Database | MongoDB Atlas (Motor async driver) |
| Storage | Local filesystem (`uploads/` directory) |
| AI | OpenAI API (`gpt-4o-mini-transcribe`, `gpt-4o-mini`) |

---

## Architecture

```
React Frontend (Vite + Tailwind CSS v4)
    │   Port 5173
    │   Axios API Client
    ↓
FastAPI Backend (Uvicorn)
    │   Port 8000
    ↓
├── MongoDB Atlas ──── Metadata (client, category, date, transcript, summary)
├── uploads/ ───────── Recording files (UUID-named, local storage)
└── OpenAI API ─────── Transcription + Structured Summarization
```

---

## Project Structure

```
consultation-recording-manager/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI app, CORS, lifespan events
│   │   ├── config.py            # pydantic-settings configuration
│   │   ├── database.py          # Motor async MongoDB connection
│   │   ├── models.py            # Pydantic schemas & response models
│   │   ├── routes/
│   │   │   ├── home.py          # GET /api/ (dashboard stats)
│   │   │   ├── health.py        # GET /api/health
│   │   │   └── recordings.py    # Full CRUD + file streaming + AI triggers
│   │   └── services/
│   │       ├── storage.py       # File validation, UUID storage, cleanup
│   │       └── ai.py            # OpenAI transcription + structured summarization
│   ├── uploads/                 # Recording file storage
│   ├── requirements.txt
│   ├── .env                     # Environment config (user-created)
│   └── .env.example             # Template for .env
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── recordings.js    # Axios API client with all endpoints
│   │   ├── components/
│   │   │   ├── Navbar.jsx       # Navigation bar with active route highlighting
│   │   │   ├── SearchBar.jsx    # Debounced search input
│   │   │   ├── RecordingCard.jsx# Card with metadata, AI status, delete
│   │   │   ├── FileUploader.jsx # Drag-and-drop file upload
│   │   │   ├── MediaPlayer.jsx  # Audio/video player with range support
│   │   │   ├── TranscriptPanel.jsx  # Transcript display with copy button
│   │   │   ├── SummaryPanel.jsx     # Color-coded AI summary sections
│   │   │   ├── DeleteModal.jsx  # Confirmation dialog
│   │   │   └── LoadingSpinner.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx         # Landing page with stats and recent items
│   │   │   ├── Dashboard.jsx    # Recordings grid with search and delete
│   │   │   ├── Upload.jsx       # Upload form with progress tracking
│   │   │   └── ConsultationDetails.jsx  # Full detail view with player + AI
│   │   ├── App.jsx              # React Router setup
│   │   ├── main.jsx             # Entry point
│   │   └── index.css            # Design system (dark theme, glassmorphism)
│   ├── index.html
│   ├── vite.config.js           # Tailwind CSS v4 plugin + API proxy
│   └── package.json
├── README.md
└── AI_USAGE.md
```

---

## Getting Started

### Prerequisites
- Python 3.11+
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- OpenAI API key (optional — for AI features)

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
pip install --upgrade openai   # Ensure latest OpenAI SDK

# Configure environment
cp .env.example .env
# Edit .env with your MongoDB URI and OpenAI API key
# ⚠️ If your password contains special characters (like #),
#    URL-encode them (e.g. # → %23)

# Start the server
uvicorn app.main:app --reload --port 8000
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies API requests to the backend on `http://localhost:8000`.

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/` | Dashboard stats (totals, categories, recent) |
| `GET` | `/api/health` | Health check with DB status and uptime |
| `POST` | `/api/recordings/upload` | Upload recording (multipart form) |
| `GET` | `/api/recordings` | List all recordings (newest first) |
| `GET` | `/api/recordings/search?q=` | Search by client name |
| `GET` | `/api/recordings/{id}` | Get recording details |
| `DELETE` | `/api/recordings/{id}` | Delete recording and file |
| `GET` | `/api/recordings/{id}/file` | Stream file (supports Range requests) |
| `POST` | `/api/recordings/{id}/transcribe` | Trigger AI transcription |
| `POST` | `/api/recordings/{id}/summarize` | Trigger AI summarization |

---

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `MONGODB_URI` | MongoDB connection string | Yes |
| `DATABASE_NAME` | Database name | Yes |
| `OPENAI_API_KEY` | OpenAI API key | No (AI features fail gracefully) |
| `UPLOAD_DIR` | Upload directory path | No (defaults to `uploads`) |
| `MAX_FILE_SIZE_MB` | Max upload size in MB | No (defaults to `50`) |
| `FRONTEND_URL` | Frontend URL for CORS | No (defaults to `http://localhost:5173`) |

---

## Supported File Formats

### Upload
Any `audio/*` or `video/*` MIME type is accepted, plus extension-based fallback for files sent as `application/octet-stream` (common with `.mov` on some browsers):
`.mp3`, `.mp4`, `.wav`, `.webm`, `.ogg`, `.m4a`, `.aac`, `.flac`, `.mov`, `.avi`, `.mkv`

### Playback
In-browser playback uses the native `<video>` / `<audio>` HTML elements with HTTP Range request support. `.MOV` files are served as `video/mp4` for Chrome compatibility.

> **Note:** `.MOV` files encoded with HEVC (H.265) — common on iOS — may not play in Chrome on Linux due to missing codec support. `.mp4` files with H.264 encoding play universally.

### AI Transcription
OpenAI supports: `mp3`, `mp4`, `mpeg`, `mpga`, `m4a`, `wav`, `webm`. Unsupported extensions (like `.mov`) are automatically remapped to compatible formats when sent to the API.

---

## Assumptions & Design Decisions

1. **Local file storage** — Recordings are stored on the local filesystem for simplicity. In production, this should be replaced with cloud storage (S3, GCS).
2. **No authentication** — The app does not implement auth. This is a future improvement.
3. **Synchronous AI processing** — Transcription and summarization are triggered manually and processed synchronously. For production, background processing (Celery/Redis) is recommended.
4. **File size limit** — 50 MB max upload. OpenAI's transcription API has a 25 MB limit.
5. **Graceful degradation** — The app starts even if MongoDB or OpenAI credentials are missing, showing appropriate error messages.
6. **MIME type correction** — The backend auto-corrects `application/octet-stream` to the proper type using file extension detection, and remaps `video/quicktime` to `video/mp4` for browser compatibility.

---

## Future Improvements

- Authentication and authorization
- Cloud storage integration (AWS S3 / Cloudinary)
- Background processing for long recordings
- ffmpeg integration for HEVC → H.264 transcoding (iOS `.MOV` playback support)
- Full transcript search
- Analytics dashboard
- Role-based access control
- Real-time transcription via WebSocket
- Addition of native `.MOV` (HEVC) playback support for all browsers
