from datetime import datetime, timezone
from bson import ObjectId


def create_comment(book_id, user_id, content, insight_type=None):
    """Create a new comment document."""
    return {
        "_id": ObjectId(),
        "book_id": ObjectId(book_id),
        "user_id": ObjectId(user_id),
        "content": content,
        "insight_type": insight_type,  # None or "mind_blowing"
        "upvotes": [],
        "golden_nominations": 0,
        "created_at": datetime.now(timezone.utc),
    }


def comment_to_dict(comment, user=None):
    """Serialize a comment document."""
    result = {
        "id": str(comment["_id"]),
        "book_id": str(comment["book_id"]),
        "user_id": str(comment["user_id"]),
        "content": comment["content"],
        "insight_type": comment.get("insight_type"),
        "upvotes": [str(u) for u in comment.get("upvotes", [])],
        "upvote_count": len(comment.get("upvotes", [])),
        "golden_nominations": comment.get("golden_nominations", 0),
        "created_at": comment["created_at"].isoformat() if comment.get("created_at") else None,
    }
    if user:
        result["user_name"] = user.get("name", "Anonymous")
        result["user_avatar"] = user.get("avatar", "")
    return result
