from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId

from ..extensions import mongo
from ..models.book import create_book, book_to_dict

books_bp = Blueprint("books", __name__)


@books_bp.route("", methods=["GET"])
def get_books():
    """List books with optional filters, search, and pagination."""
    page = int(request.args.get("page", 1))
    per_page = int(request.args.get("per_page", 12))
    genre = request.args.get("genre")
    category = request.args.get("category")
    mood = request.args.get("mood")
    search = request.args.get("search")
    book_of_month = request.args.get("book_of_month")

    query = {}
    if genre:
        query["genre"] = {"$regex": genre, "$options": "i"}
    if category:
        query["categories"] = {"$in": [category]}
    if mood:
        query["mood"] = {"$regex": mood, "$options": "i"}
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"author": {"$regex": search, "$options": "i"}},
        ]
    if book_of_month == "true":
        query["is_book_of_month"] = True

    total = mongo.db.books.count_documents(query)
    books = list(
        mongo.db.books.find(query)
        .sort("created_at", -1)
        .skip((page - 1) * per_page)
        .limit(per_page)
    )

    return jsonify({
        "books": [book_to_dict(b) for b in books],
        "total": total,
        "page": page,
        "per_page": per_page,
        "total_pages": (total + per_page - 1) // per_page,
    }), 200


@books_bp.route("/<book_id>", methods=["GET"])
def get_book(book_id):
    """Get a single book by ID."""
    try:
        book = mongo.db.books.find_one({"_id": ObjectId(book_id)})
    except Exception:
        return jsonify({"error": "Invalid book ID"}), 400

    if not book:
        return jsonify({"error": "Book not found"}), 404

    return jsonify({"book": book_to_dict(book)}), 200


@books_bp.route("", methods=["POST"])
@jwt_required()
def add_book():
    """Add a new book (admin only)."""
    user_id = get_jwt_identity()
    user = mongo.db.users.find_one({"_id": ObjectId(user_id)})
    if not user or user.get("role") != "admin":
        return jsonify({"error": "Admin access required"}), 403

    data = request.get_json()
    title = data.get("title", "").strip()
    author = data.get("author", "").strip()

    if not title or not author:
        return jsonify({"error": "Title and author are required"}), 400

    book_doc = create_book(
        title=title,
        author=author,
        synopsis=data.get("synopsis", ""),
        cover_url=data.get("cover_url", ""),
        genre=data.get("genre", ""),
        mood=data.get("mood", ""),
        deep_dive_rating=data.get("deep_dive_rating", 0),
        categories=data.get("categories", []),
    )
    mongo.db.books.insert_one(book_doc)

    return jsonify({"message": "Book added", "book": book_to_dict(book_doc)}), 201


@books_bp.route("/<book_id>", methods=["PUT"])
@jwt_required()
def update_book(book_id):
    """Update a book (admin only)."""
    user_id = get_jwt_identity()
    user = mongo.db.users.find_one({"_id": ObjectId(user_id)})
    if not user or user.get("role") != "admin":
        return jsonify({"error": "Admin access required"}), 403

    data = request.get_json()
    update_fields = {}
    for field in ["title", "author", "synopsis", "cover_url", "genre",
                  "mood", "deep_dive_rating", "categories", "is_book_of_month"]:
        if field in data:
            update_fields[field] = data[field]

    if not update_fields:
        return jsonify({"error": "No fields to update"}), 400

    from datetime import datetime, timezone
    update_fields["updated_at"] = datetime.now(timezone.utc)

    result = mongo.db.books.update_one(
        {"_id": ObjectId(book_id)},
        {"$set": update_fields}
    )

    if result.matched_count == 0:
        return jsonify({"error": "Book not found"}), 404

    book = mongo.db.books.find_one({"_id": ObjectId(book_id)})
    return jsonify({"message": "Book updated", "book": book_to_dict(book)}), 200


@books_bp.route("/<book_id>", methods=["DELETE"])
@jwt_required()
def delete_book(book_id):
    """Delete a book (admin only)."""
    user_id = get_jwt_identity()
    user = mongo.db.users.find_one({"_id": ObjectId(user_id)})
    if not user or user.get("role") != "admin":
        return jsonify({"error": "Admin access required"}), 403

    result = mongo.db.books.delete_one({"_id": ObjectId(book_id)})
    if result.deleted_count == 0:
        return jsonify({"error": "Book not found"}), 404

    return jsonify({"message": "Book deleted"}), 200


@books_bp.route("/<book_id>/spotlight", methods=["PATCH"])
@jwt_required()
def toggle_spotlight(book_id):
    """Toggle book of the month status (admin only)."""
    user_id = get_jwt_identity()
    user = mongo.db.users.find_one({"_id": ObjectId(user_id)})
    if not user or user.get("role") != "admin":
        return jsonify({"error": "Admin access required"}), 403

    book = mongo.db.books.find_one({"_id": ObjectId(book_id)})
    if not book:
        return jsonify({"error": "Book not found"}), 404

    new_status = not book.get("is_book_of_month", False)

    # If setting to true, unset any current book of the month
    if new_status:
        mongo.db.books.update_many(
            {"is_book_of_month": True},
            {"$set": {"is_book_of_month": False}}
        )

    mongo.db.books.update_one(
        {"_id": ObjectId(book_id)},
        {"$set": {"is_book_of_month": new_status}}
    )

    return jsonify({
        "message": f"Book {'set as' if new_status else 'removed from'} Book of the Month",
        "is_book_of_month": new_status,
    }), 200


@books_bp.route("/categories", methods=["GET"])
def get_categories():
    """Get all distinct book categories."""
    categories = mongo.db.books.distinct("categories")
    return jsonify({"categories": sorted(categories)}), 200
