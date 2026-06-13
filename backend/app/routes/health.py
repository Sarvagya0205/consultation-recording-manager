"""
Health check route.
"""

import time
from fastapi import APIRouter

from app.models import HealthResponse
from app.database import database

router = APIRouter(tags=["Health"])

# Track startup time
_start_time = time.time()


@router.get("/health", response_model=HealthResponse)
async def health_check():
    """
    Health check endpoint.
    Returns API status, database connectivity, and uptime.
    """
    # Check database connectivity
    db_status = "disconnected"
    if database.client:
        try:
            await database.client.admin.command("ping")
            db_status = "connected"
        except Exception:
            db_status = "error"

    uptime = time.time() - _start_time

    return HealthResponse(
        status="ok" if db_status == "connected" else "degraded",
        database=db_status,
        uptime_seconds=round(uptime, 2),
    )
