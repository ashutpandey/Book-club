from datetime import datetime, timezone
from bson import ObjectId


def create_book(title, author, synopsis="", cover_url="", genre="",
                mood="", deep_dive_rating=0, categories=None):
    """Create a new book document."""
    return {
        "_id": ObjectId(),
        "title": title,
        "author": author,
        "synopsis": synopsis,
        "cover_url": cover_url,
        "genre": genre,
        "mood": mood,
        "deep_dive_rating": deep_dive_rating,
        "is_book_of_month": False,
        "categories": categories or [],
        "created_at": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc),
    }


def book_to_dict(book):
    """Serialize a book document."""
    return {
        "id": str(book["_id"]),
        "title": book["title"],
        "author": book["author"],
        "synopsis": book.get("synopsis", ""),
        "cover_url": book.get("cover_url", ""),
        "genre": book.get("genre", ""),
        "mood": book.get("mood", ""),
        "deep_dive_rating": book.get("deep_dive_rating", 0),
        "is_book_of_month": book.get("is_book_of_month", False),
        "categories": book.get("categories", []),
        "created_at": book["created_at"].isoformat() if book.get("created_at") else None,
    }
