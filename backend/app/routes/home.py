"""
Home / dashboard stats route.
"""

from fastapi import APIRouter

from app.database import get_database
from app.models import DashboardStats, recording_doc_to_response

router = APIRouter(tags=["Home"])


@router.get("/", response_model=DashboardStats)
async def get_dashboard_stats():
    """
    Dashboard statistics endpoint.
    Returns total counts, recent recordings, and category breakdown.
    """
    db = get_database()
    collection = db["recordings"]

    # Total recordings
    total_recordings = await collection.count_documents({})

    # Total transcribed
    total_transcribed = await collection.count_documents(
        {"transcript": {"$ne": None, "$exists": True}}
    )

    # Total summarized
    total_summarized = await collection.count_documents(
        {"summary": {"$ne": None, "$exists": True}}
    )

    # Recent recordings (last 5)
    recent_cursor = collection.find().sort("created_at", -1).limit(5)
    recent_docs = await recent_cursor.to_list(length=5)
    recent_recordings = [recording_doc_to_response(doc) for doc in recent_docs]

    # Category breakdown using aggregation
    category_pipeline = [
        {"$group": {"_id": "$category", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
    ]
    category_cursor = collection.aggregate(category_pipeline)
    category_results = await category_cursor.to_list(length=100)
    categories = {item["_id"]: item["count"] for item in category_results}

    return DashboardStats(
        total_recordings=total_recordings,
        total_transcribed=total_transcribed,
        total_summarized=total_summarized,
        recent_recordings=recent_recordings,
        categories=categories,
    )
