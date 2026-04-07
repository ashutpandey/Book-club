from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId

from ..extensions import mongo
from ..models.bingo import create_bingo_card, bingo_to_dict

gamification_bp = Blueprint("gamification", __name__)


# ─── Bingo ───────────────────────────────────────────────────────────────────

@gamification_bp.route("/bingo", methods=["GET"])
@jwt_required()
def get_bingo():
    user_id = get_jwt_identity()
    card = mongo.db.bingo_cards.find_one({"user_id": ObjectId(user_id)})
    if not card:
        card = create_bingo_card(user_id)
        mongo.db.bingo_cards.insert_one(card)
    return jsonify({"bingo": bingo_to_dict(card)}), 200


@gamification_bp.route("/bingo/check", methods=["POST"])
@jwt_required()
def check_bingo():
    user_id = get_jwt_identity()
    data = request.get_json()
    cell_index = data.get("cell_index")

    if cell_index is None or not (0 <= cell_index < 25):
        return jsonify({"error": "Invalid cell index (0-24)"}), 400

    card = mongo.db.bingo_cards.find_one({"user_id": ObjectId(user_id)})
    if not card:
        return jsonify({"error": "No bingo card found"}), 404

    cells = card["cells"]
    if cell_index == 12:
        return jsonify({"error": "Cannot toggle free space"}), 400

    cells[cell_index]["checked"] = not cells[cell_index]["checked"]

    # Calculate points
    points = sum(1 for c in cells if c["checked"])

    # Check for bingo lines (rows, cols, diags)
    bingo_lines = 0
    for row in range(5):
        if all(cells[row * 5 + col]["checked"] for col in range(5)):
            bingo_lines += 1
    for col in range(5):
        if all(cells[row * 5 + col]["checked"] for row in range(5)):
            bingo_lines += 1
    if all(cells[i * 5 + i]["checked"] for i in range(5)):
        bingo_lines += 1
    if all(cells[i * 5 + (4 - i)]["checked"] for i in range(5)):
        bingo_lines += 1

    points += bingo_lines * 10  # Bonus for lines

    mongo.db.bingo_cards.update_one(
        {"_id": card["_id"]},
        {"$set": {"cells": cells, "points": points}}
    )

    return jsonify({
        "message": "Cell toggled",
        "cell_index": cell_index,
        "checked": cells[cell_index]["checked"],
        "points": points,
        "bingo_lines": bingo_lines,
    }), 200


# ─── Badges ──────────────────────────────────────────────────────────────────

@gamification_bp.route("/badges", methods=["GET"])
@jwt_required()
def get_badges():
    user_id = get_jwt_identity()
    user = mongo.db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        return jsonify({"error": "User not found"}), 404

    all_badges = list(mongo.db.badges.find())
    user_badges = user.get("badges", [])

    result = []
    for b in all_badges:
        result.append({
            "id": str(b["_id"]),
            "name": b["name"],
            "icon": b.get("icon", ""),
            "description": b.get("description", ""),
            "earned": str(b["_id"]) in user_badges,
        })

    return jsonify({"badges": result}), 200


# ─── Check-in & Streak ──────────────────────────────────────────────────────

@gamification_bp.route("/checkin", methods=["POST"])
@jwt_required()
def checkin():
    user_id = get_jwt_identity()
    now = datetime.now(timezone.utc)

    user = mongo.db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        return jsonify({"error": "User not found"}), 404

    last = user.get("last_checkin")
    streak = user.get("streak", 0)

    if last:
        diff = (now - last).days
        if diff == 0:
            return jsonify({"message": "Already checked in today", "streak": streak}), 200
        elif diff == 1:
            streak += 1
        else:
            streak = 1
    else:
        streak = 1

    # Record check-in
    mongo.db.checkins.insert_one({
        "user_id": ObjectId(user_id),
        "timestamp": now,
    })

    mongo.db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"streak": streak, "last_checkin": now}}
    )

    # Check for streak badges
    from ..services.badge_engine import check_streak_badges
    check_streak_badges(user_id, streak)

    return jsonify({"message": "Checked in!", "streak": streak}), 200


@gamification_bp.route("/checkin/progress", methods=["GET"])
@jwt_required()
def checkin_progress():
    user_id = get_jwt_identity()
    total_sessions = mongo.db.events.count_documents({})
    attended = mongo.db.checkins.count_documents({"user_id": ObjectId(user_id)})

    progress = (attended / total_sessions * 100) if total_sessions > 0 else 0

    return jsonify({
        "attended": attended,
        "total_sessions": total_sessions,
        "progress_percent": round(progress, 1),
        "gala_eligible": progress >= 75,
    }), 200


# ─── Golden Bookmark ────────────────────────────────────────────────────────

@gamification_bp.route("/nominations", methods=["POST"])
@jwt_required()
def nominate_golden_bookmark():
    user_id = get_jwt_identity()
    data = request.get_json()
    comment_id = data.get("comment_id")

    if not comment_id:
        return jsonify({"error": "comment_id is required"}), 400

    comment = mongo.db.comments.find_one({"_id": ObjectId(comment_id)})
    if not comment:
        return jsonify({"error": "Comment not found"}), 404

    # Check if already nominated
    existing = mongo.db.nominations.find_one({
        "nominator_id": ObjectId(user_id),
        "comment_id": ObjectId(comment_id),
    })
    if existing:
        return jsonify({"error": "Already nominated this comment"}), 409

    mongo.db.nominations.insert_one({
        "nominator_id": ObjectId(user_id),
        "comment_id": ObjectId(comment_id),
        "award_type": "golden_bookmark",
        "created_at": datetime.now(timezone.utc),
    })

    mongo.db.comments.update_one(
        {"_id": ObjectId(comment_id)},
        {"$inc": {"golden_nominations": 1}}
    )

    return jsonify({"message": "Nomination submitted"}), 201


# ─── Book Voting ─────────────────────────────────────────────────────────────

@gamification_bp.route("/votes", methods=["GET"])
def get_votes():
    votes = list(mongo.db.book_votes.find().sort("created_at", -1).limit(20))
    result = []
    for v in votes:
        result.append({
            "id": str(v["_id"]),
            "book_title": v["book_title"],
            "book_author": v.get("book_author", ""),
            "suggested_by": str(v["suggested_by"]),
            "vote_count": len(v.get("votes", [])),
            "created_at": v["created_at"].isoformat() if v.get("created_at") else None,
        })
    return jsonify({"votes": result}), 200


@gamification_bp.route("/votes", methods=["POST"])
@jwt_required()
def submit_vote():
    user_id = get_jwt_identity()
    data = request.get_json()
    vote_id = data.get("vote_id")

    if not vote_id:
        return jsonify({"error": "vote_id is required"}), 400

    vote = mongo.db.book_votes.find_one({"_id": ObjectId(vote_id)})
    if not vote:
        return jsonify({"error": "Vote not found"}), 404

    uid = ObjectId(user_id)
    if uid in vote.get("votes", []):
        mongo.db.book_votes.update_one(
            {"_id": ObjectId(vote_id)},
            {"$pull": {"votes": uid}}
        )
        action = "removed"
    else:
        mongo.db.book_votes.update_one(
            {"_id": ObjectId(vote_id)},
            {"$addToSet": {"votes": uid}}
        )
        action = "added"

    return jsonify({"message": f"Vote {action}"}), 200


@gamification_bp.route("/votes/suggest", methods=["POST"])
@jwt_required()
def suggest_book():
    user_id = get_jwt_identity()
    data = request.get_json()
    title = data.get("book_title", "").strip()
    author = data.get("book_author", "").strip()

    if not title:
        return jsonify({"error": "Book title is required"}), 400

    doc = {
        "_id": ObjectId(),
        "suggested_by": ObjectId(user_id),
        "book_title": title,
        "book_author": author,
        "votes": [ObjectId(user_id)],
        "created_at": datetime.now(timezone.utc),
    }
    mongo.db.book_votes.insert_one(doc)

    return jsonify({"message": "Book suggestion submitted"}), 201
