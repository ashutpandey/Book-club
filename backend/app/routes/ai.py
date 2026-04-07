from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId

from ..extensions import mongo

ai_bp = Blueprint("ai", __name__)


@ai_bp.route("/recommendations", methods=["GET"])
@jwt_required()
def get_recommendations():
    """Rule-based book recommendations based on user genre preferences."""
    user_id = get_jwt_identity()
    user = mongo.db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        return jsonify({"error": "User not found"}), 404

    genres = user.get("genres", [])
    fav_authors = user.get("favorite_authors", [])

    if not genres and not fav_authors:
        # Recommend popular books
        books = list(mongo.db.books.find().sort("created_at", -1).limit(3))
        return jsonify({
            "recommendations": [_book_rec(b, "Popular in the club") for b in books],
            "strategy": "popular",
        }), 200

    # Find books matching user preferences
    query = {"$or": []}
    if genres:
        query["$or"].append({"genre": {"$in": genres}})
        query["$or"].append({"categories": {"$in": genres}})
    if fav_authors:
        query["$or"].append({"author": {"$in": fav_authors}})

    if not query["$or"]:
        query = {}

    books = list(mongo.db.books.find(query).limit(6))

    # Score and sort
    scored = []
    for b in books:
        score = 0
        reason_parts = []
        if b.get("genre") in genres:
            score += 3
            reason_parts.append(f"Matches your love for {b['genre']}")
        if any(cat in genres for cat in b.get("categories", [])):
            score += 2
            reason_parts.append("Fits your reading taste")
        if b.get("author") in fav_authors:
            score += 4
            reason_parts.append(f"By one of your favorite authors")
        if b.get("is_book_of_month"):
            score += 1
            reason_parts.append("Currently featured as Book of the Month")

        reason = ". ".join(reason_parts) if reason_parts else "You might enjoy this"
        scored.append((score, b, reason))

    scored.sort(key=lambda x: x[0], reverse=True)
    top_3 = scored[:3]

    return jsonify({
        "recommendations": [_book_rec(b, reason) for _, b, reason in top_3],
        "strategy": "preference_match",
    }), 200


def _book_rec(book, reason):
    return {
        "id": str(book["_id"]),
        "title": book["title"],
        "author": book["author"],
        "cover_url": book.get("cover_url", ""),
        "genre": book.get("genre", ""),
        "reason": reason,
    }
