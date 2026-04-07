from datetime import datetime, timezone
from bson import ObjectId


def create_doodle(book_id, user_id, image_url, caption=""):
    """Create a new doodle document."""
    return {
        "_id": ObjectId(),
        "book_id": ObjectId(book_id),
        "user_id": ObjectId(user_id),
        "image_url": image_url,
        "caption": caption,
        "reactions": {},  # {"😍": ["user_id1"], "🔥": ["user_id2"]}
        "created_at": datetime.now(timezone.utc),
    }


def doodle_to_dict(doodle, user=None):
    """Serialize a doodle document."""
    result = {
        "id": str(doodle["_id"]),
        "book_id": str(doodle["book_id"]),
        "user_id": str(doodle["user_id"]),
        "image_url": doodle["image_url"],
        "caption": doodle.get("caption", ""),
        "reactions": doodle.get("reactions", {}),
        "created_at": doodle["created_at"].isoformat() if doodle.get("created_at") else None,
    }
    if user:
        result["user_name"] = user.get("name", "Anonymous")
    return result
