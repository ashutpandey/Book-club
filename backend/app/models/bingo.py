from datetime import datetime, timezone
from bson import ObjectId
import random


BINGO_CHALLENGES = [
    "Read a book set in India",
    "Read a debut novel",
    "Read under a blanket with chai",
    "Finished a book in one sitting",
    "Read a book older than you",
    "Read a book recommended by a friend",
    "Read a thriller past midnight",
    "Read a non-fiction book",
    "Read a poetry collection",
    "Read a translated work",
    "Read a book with a one-word title",
    "Read in a café or park",
    "Read a book published this year",
    "Read a classic you've been avoiding",
    "Read a memoir or autobiography",
    "Read a book with a blue cover",
    "Read a fantasy/sci-fi novel",
    "Read a romance novel",
    "Read a philosophical work",
    "Discussed a book with someone",
    "Posted a doodle for a book",
    "Wrote a plot twist",
    "Attended a book club session",
    "Left a mind-blowing insight",
    "Completed a 7-day reading streak",
]


def create_bingo_card(user_id):
    """Create a new 5x5 bingo card for a user."""
    challenges = random.sample(BINGO_CHALLENGES, 25)
    cells = [{"challenge": c, "checked": False} for c in challenges]
    # Free space in center
    cells[12] = {"challenge": "FREE SPACE ☕", "checked": True}
    return {
        "_id": ObjectId(),
        "user_id": ObjectId(user_id),
        "cells": cells,
        "points": 0,
        "created_at": datetime.now(timezone.utc),
    }


def bingo_to_dict(bingo):
    """Serialize a bingo card document."""
    return {
        "id": str(bingo["_id"]),
        "user_id": str(bingo["user_id"]),
        "cells": bingo["cells"],
        "points": bingo.get("points", 0),
        "created_at": bingo["created_at"].isoformat() if bingo.get("created_at") else None,
    }
