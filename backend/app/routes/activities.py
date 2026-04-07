from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId

from ..extensions import mongo
from ..models.activity import create_activity, activity_to_dict

activities_bp = Blueprint("activities", __name__)


@activities_bp.route("", methods=["GET"])
def get_activities():
    activities = list(mongo.db.activities.find().sort("scheduled_date", -1).limit(50))
    return jsonify({"activities": [activity_to_dict(a) for a in activities]}), 200


@activities_bp.route("", methods=["POST"])
@jwt_required()
def add_activity():
    user_id = get_jwt_identity()
    user = mongo.db.users.find_one({"_id": ObjectId(user_id)})
    if not user or user.get("role") != "admin":
        return jsonify({"error": "Admin access required"}), 403

    data = request.get_json()
    name = data.get("name", "").strip()
    if not name:
        return jsonify({"error": "Activity name is required"}), 400

    scheduled = None
    if data.get("scheduled_date"):
        from dateutil.parser import parse
        scheduled = parse(data["scheduled_date"])

    doc = create_activity(
        name=name,
        activity_type=data.get("type", "other"),
        description=data.get("description", ""),
        scheduled_date=scheduled,
        linked_book_id=data.get("linked_book_id"),
    )
    mongo.db.activities.insert_one(doc)
    return jsonify({"message": "Activity created", "activity": activity_to_dict(doc)}), 201


@activities_bp.route("/<activity_id>", methods=["DELETE"])
@jwt_required()
def delete_activity(activity_id):
    user_id = get_jwt_identity()
    user = mongo.db.users.find_one({"_id": ObjectId(user_id)})
    if not user or user.get("role") != "admin":
        return jsonify({"error": "Admin access required"}), 403

    result = mongo.db.activities.delete_one({"_id": ObjectId(activity_id)})
    if result.deleted_count == 0:
        return jsonify({"error": "Activity not found"}), 404
    return jsonify({"message": "Activity deleted"}), 200
