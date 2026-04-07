from datetime import datetime, timezone
from bson import ObjectId


def create_user(name, email, password_hash, genres=None, authors=None):
    """Create a new user document."""
    return {
        "_id": ObjectId(),
        "name": name,
        "email": email.lower().strip(),
        "password_hash": password_hash,
        "avatar": "",
        "genres": genres or [],
        "favorite_authors": authors or [],
        "reading_goal": 0,
        "streak": 0,
        "last_checkin": None,
        "badges": [],
        "bingo_state": None,
        "role": "user",  # "user" or "admin"
        "onboarded": False,
        "created_at": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc),
    }


def user_public_profile(user):
    """Return a safe public view of a user."""
    return {
        "id": str(user["_id"]),
        "name": user["name"],
        "email": user["email"],
        "avatar": user.get("avatar", ""),
        "genres": user.get("genres", []),
        "favorite_authors": user.get("favorite_authors", []),
        "reading_goal": user.get("reading_goal", 0),
        "streak": user.get("streak", 0),
        "badges": user.get("badges", []),
        "role": user.get("role", "user"),
        "onboarded": user.get("onboarded", False),
        "created_at": user["created_at"].isoformat() if user.get("created_at") else None,
    }
