from datetime import datetime, timezone
from bson import ObjectId


def create_activity(name, activity_type, description="", scheduled_date=None, linked_book_id=None):
    """Create a new activity document."""
    return {
        "_id": ObjectId(),
        "name": name,
        "type": activity_type,  # "genre_swap", "debate", "quiz", "discussion", "other"
        "description": description,
        "scheduled_date": scheduled_date,
        "linked_book_id": ObjectId(linked_book_id) if linked_book_id else None,
        "created_at": datetime.now(timezone.utc),
    }


def activity_to_dict(activity):
    """Serialize an activity document."""
    return {
        "id": str(activity["_id"]),
        "name": activity["name"],
        "type": activity.get("type", ""),
        "description": activity.get("description", ""),
        "scheduled_date": activity["scheduled_date"].isoformat() if activity.get("scheduled_date") else None,
        "linked_book_id": str(activity["linked_book_id"]) if activity.get("linked_book_id") else None,
        "created_at": activity["created_at"].isoformat() if activity.get("created_at") else None,
    }
