from datetime import datetime, timezone
from bson import ObjectId


def create_badge(name, icon, description, criteria):
    """Create a badge definition document."""
    return {
        "_id": ObjectId(),
        "name": name,
        "icon": icon,
        "description": description,
        "criteria": criteria,  # e.g. {"type": "discussions", "count": 10}
        "created_at": datetime.now(timezone.utc),
    }


def badge_to_dict(badge):
    """Serialize a badge document."""
    return {
        "id": str(badge["_id"]),
        "name": badge["name"],
        "icon": badge.get("icon", ""),
        "description": badge.get("description", ""),
        "criteria": badge.get("criteria", {}),
    }
