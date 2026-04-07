from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId

from ..extensions import mongo

admin_bp = Blueprint("admin", __name__)


def require_admin():
    """Helper to check admin role. Returns user or (error, status)."""
    from flask_jwt_extended import get_jwt_identity
    user_id = get_jwt_identity()
    user = mongo.db.users.find_one({"_id": ObjectId(user_id)})
    if not user or user.get("role") != "admin":
        return None
    return user


@admin_bp.route("/quotes", methods=["GET"])
def get_active_quote():
    quote = mongo.db.quotes.find_one({"is_active": True})
    if not quote:
        return jsonify({"quote": None}), 200
    return jsonify({
        "quote": {
            "id": str(quote["_id"]),
            "content": quote["content"],
            "author": quote.get("author", ""),
        }
    }), 200


@admin_bp.route("/quotes", methods=["POST"])
@jwt_required()
def set_quote():
    if not require_admin():
        return jsonify({"error": "Admin access required"}), 403

    data = request.get_json()
    content = data.get("content", "").strip()
    author = data.get("author", "").strip()

    if not content:
        return jsonify({"error": "Quote content is required"}), 400

    # Deactivate existing quotes
    mongo.db.quotes.update_many({}, {"$set": {"is_active": False}})

    doc = {
        "_id": ObjectId(),
        "content": content,
        "author": author,
        "is_active": True,
        "created_at": datetime.now(timezone.utc),
    }
    mongo.db.quotes.insert_one(doc)

    return jsonify({"message": "Quote updated"}), 201


@admin_bp.route("/analytics", methods=["GET"])
@jwt_required()
def get_analytics():
    if not require_admin():
        return jsonify({"error": "Admin access required"}), 403

    total_users = mongo.db.users.count_documents({})
    total_books = mongo.db.books.count_documents({})
    total_comments = mongo.db.comments.count_documents({})
    total_doodles = mongo.db.doodles.count_documents({})
    total_checkins = mongo.db.checkins.count_documents({})

    # Top commenters
    pipeline = [
        {"$group": {"_id": "$user_id", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 5},
    ]
    top_commenters_raw = list(mongo.db.comments.aggregate(pipeline))
    top_commenters = []
    for tc in top_commenters_raw:
        user = mongo.db.users.find_one({"_id": tc["_id"]})
        top_commenters.append({
            "name": user["name"] if user else "Unknown",
            "count": tc["count"],
        })

    # Most active activities
    activity_pipeline = [
        {"$group": {"_id": "$type", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
    ]
    activity_stats = list(mongo.db.activities.aggregate(activity_pipeline))

    return jsonify({
        "analytics": {
            "total_users": total_users,
            "total_books": total_books,
            "total_comments": total_comments,
            "total_doodles": total_doodles,
            "total_checkins": total_checkins,
            "top_commenters": top_commenters,
            "activity_breakdown": [{"type": a["_id"], "count": a["count"]} for a in activity_stats],
        }
    }), 200


@admin_bp.route("/make-admin", methods=["POST"])
@jwt_required()
def make_admin():
    if not require_admin():
        return jsonify({"error": "Admin access required"}), 403

    data = request.get_json()
    email = data.get("email", "").lower().strip()

    user = mongo.db.users.find_one({"email": email})
    if not user:
        return jsonify({"error": "User not found"}), 404

    mongo.db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {"role": "admin"}}
    )

    return jsonify({"message": f"{email} is now an admin"}), 200
