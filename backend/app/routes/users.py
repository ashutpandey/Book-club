from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId

from ..extensions import mongo
from ..models.user import user_public_profile

users_bp = Blueprint("users", __name__)


@users_bp.route("/me", methods=["GET"])
@jwt_required()
def get_profile():
    user_id = get_jwt_identity()
    user = mongo.db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        return jsonify({"error": "User not found"}), 404
    return jsonify({"user": user_public_profile(user)}), 200


@users_bp.route("/me", methods=["PATCH"])
@jwt_required()
def update_profile():
    user_id = get_jwt_identity()
    data = request.get_json()

    update_fields = {}
    allowed = ["name", "avatar", "genres", "favorite_authors", "reading_goal", "onboarded"]
    for field in allowed:
        if field in data:
            update_fields[field] = data[field]

    if not update_fields:
        return jsonify({"error": "No fields to update"}), 400

    update_fields["updated_at"] = datetime.now(timezone.utc)

    mongo.db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": update_fields}
    )

    user = mongo.db.users.find_one({"_id": ObjectId(user_id)})
    return jsonify({"user": user_public_profile(user)}), 200


@users_bp.route("/leaderboard", methods=["GET"])
def leaderboard():
    """Get top users by streak and badge count."""
    users = list(
        mongo.db.users.find(
            {"role": "user"},
            {"name": 1, "avatar": 1, "streak": 1, "badges": 1}
        ).sort("streak", -1).limit(20)
    )

    result = []
    for i, u in enumerate(users):
        result.append({
            "rank": i + 1,
            "id": str(u["_id"]),
            "name": u["name"],
            "avatar": u.get("avatar", ""),
            "streak": u.get("streak", 0),
            "badge_count": len(u.get("badges", [])),
        })

    return jsonify({"leaderboard": result}), 200
