from datetime import datetime, timezone, timedelta
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import (
    create_access_token, create_refresh_token,
    jwt_required, get_jwt_identity
)
import bcrypt
from bson import ObjectId

from ..extensions import mongo
from ..models.user import create_user, user_public_profile

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json()
    name = data.get("name", "").strip()
    email = data.get("email", "").lower().strip()
    password = data.get("password", "")

    if not name or not email or not password:
        return jsonify({"error": "Name, email, and password are required"}), 400

    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400

    # Check if user exists
    existing = mongo.db.users.find_one({"email": email})
    if existing:
        return jsonify({"error": "An account with this email already exists"}), 409

    # Hash password
    password_hash = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    user_doc = create_user(name, email, password_hash)
    mongo.db.users.insert_one(user_doc)

    # Create tokens
    user_id = str(user_doc["_id"])
    access_token = create_access_token(identity=user_id)
    refresh_token = create_refresh_token(identity=user_id)

    return jsonify({
        "message": "Registration successful",
        "access_token": access_token,
        "refresh_token": refresh_token,
        "user": user_public_profile(user_doc),
    }), 201


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    email = data.get("email", "").lower().strip()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    user = mongo.db.users.find_one({"email": email})
    if not user:
        return jsonify({"error": "Invalid email or password"}), 401

    if not bcrypt.checkpw(password.encode("utf-8"), user["password_hash"].encode("utf-8")):
        return jsonify({"error": "Invalid email or password"}), 401

    user_id = str(user["_id"])
    access_token = create_access_token(identity=user_id)
    refresh_token = create_refresh_token(identity=user_id)

    return jsonify({
        "message": "Login successful",
        "access_token": access_token,
        "refresh_token": refresh_token,
        "user": user_public_profile(user),
    }), 200


@auth_bp.route("/refresh", methods=["POST"])
@jwt_required(refresh=True)
def refresh():
    user_id = get_jwt_identity()
    access_token = create_access_token(identity=user_id)
    return jsonify({"access_token": access_token}), 200


@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def get_me():
    user_id = get_jwt_identity()
    user = mongo.db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        return jsonify({"error": "User not found"}), 404
    return jsonify({"user": user_public_profile(user)}), 200


@auth_bp.route("/forgot-password", methods=["POST"])
def forgot_password():
    data = request.get_json()
    email = data.get("email", "").lower().strip()

    if not email:
        return jsonify({"error": "Email is required"}), 400

    user = mongo.db.users.find_one({"email": email})
    if not user:
        # Don't reveal if email exists
        return jsonify({"message": "If an account exists, a reset email has been sent"}), 200

    # Generate reset token (JWT with short expiry)
    reset_token = create_access_token(
        identity=str(user["_id"]),
        expires_delta=timedelta(minutes=30),
        additional_claims={"type": "password_reset"}
    )

    # Store the reset token
    mongo.db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {"reset_token": reset_token, "reset_token_at": datetime.now(timezone.utc)}}
    )

    # In production, send email via Resend
    # For now, log the token
    current_app.logger.info(f"Password reset token for {email}: {reset_token}")

    return jsonify({"message": "If an account exists, a reset email has been sent"}), 200


@auth_bp.route("/reset-password", methods=["POST"])
def reset_password():
    data = request.get_json()
    token = data.get("token", "")
    new_password = data.get("password", "")

    if not token or not new_password:
        return jsonify({"error": "Token and new password are required"}), 400

    if len(new_password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400

    # Find user with this reset token
    user = mongo.db.users.find_one({"reset_token": token})
    if not user:
        return jsonify({"error": "Invalid or expired reset token"}), 400

    # Hash new password and clear token
    password_hash = bcrypt.hashpw(new_password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    mongo.db.users.update_one(
        {"_id": user["_id"]},
        {
            "$set": {"password_hash": password_hash, "updated_at": datetime.now(timezone.utc)},
            "$unset": {"reset_token": "", "reset_token_at": ""}
        }
    )

    return jsonify({"message": "Password reset successful"}), 200
