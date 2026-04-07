from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId

from ..extensions import mongo
from ..models.comment import create_comment, comment_to_dict
from ..models.doodle import create_doodle, doodle_to_dict

community_bp = Blueprint("community", __name__)


# ─── Comments ────────────────────────────────────────────────────────────────

@community_bp.route("/comments", methods=["POST"])
@jwt_required()
def add_comment():
    user_id = get_jwt_identity()
    data = request.get_json()
    book_id = data.get("book_id")
    content = data.get("content", "").strip()
    insight_type = data.get("insight_type")

    if not book_id or not content:
        return jsonify({"error": "book_id and content are required"}), 400

    if len(content) > 2000:
        return jsonify({"error": "Comment must be under 2000 characters"}), 400

    comment_doc = create_comment(book_id, user_id, content, insight_type)
    mongo.db.comments.insert_one(comment_doc)

    user = mongo.db.users.find_one({"_id": ObjectId(user_id)})
    return jsonify({
        "message": "Comment added",
        "comment": comment_to_dict(comment_doc, user),
    }), 201


@community_bp.route("/comments/<book_id>", methods=["GET"])
def get_comments(book_id):
    page = int(request.args.get("page", 1))
    per_page = int(request.args.get("per_page", 20))

    try:
        bid = ObjectId(book_id)
    except Exception:
        return jsonify({"error": "Invalid book ID"}), 400

    total = mongo.db.comments.count_documents({"book_id": bid})
    comments = list(
        mongo.db.comments.find({"book_id": bid})
        .sort("created_at", -1)
        .skip((page - 1) * per_page)
        .limit(per_page)
    )

    # Attach user info
    user_ids = list({c["user_id"] for c in comments})
    users = {u["_id"]: u for u in mongo.db.users.find({"_id": {"$in": user_ids}})}

    result = []
    for c in comments:
        user = users.get(c["user_id"])
        result.append(comment_to_dict(c, user))

    return jsonify({
        "comments": result,
        "total": total,
        "page": page,
    }), 200


@community_bp.route("/comments/<comment_id>/upvote", methods=["POST"])
@jwt_required()
def upvote_comment(comment_id):
    user_id = get_jwt_identity()
    uid = ObjectId(user_id)

    comment = mongo.db.comments.find_one({"_id": ObjectId(comment_id)})
    if not comment:
        return jsonify({"error": "Comment not found"}), 404

    if uid in comment.get("upvotes", []):
        mongo.db.comments.update_one(
            {"_id": ObjectId(comment_id)},
            {"$pull": {"upvotes": uid}}
        )
        action = "removed"
    else:
        mongo.db.comments.update_one(
            {"_id": ObjectId(comment_id)},
            {"$addToSet": {"upvotes": uid}}
        )
        action = "added"

    return jsonify({"message": f"Upvote {action}"}), 200


# ─── Doodles ─────────────────────────────────────────────────────────────────

@community_bp.route("/doodles", methods=["POST"])
@jwt_required()
def add_doodle():
    user_id = get_jwt_identity()
    data = request.get_json()
    book_id = data.get("book_id")
    image_url = data.get("image_url", "")
    caption = data.get("caption", "")

    if not book_id or not image_url:
        return jsonify({"error": "book_id and image_url are required"}), 400

    doodle_doc = create_doodle(book_id, user_id, image_url, caption)
    mongo.db.doodles.insert_one(doodle_doc)

    user = mongo.db.users.find_one({"_id": ObjectId(user_id)})
    return jsonify({
        "message": "Doodle added",
        "doodle": doodle_to_dict(doodle_doc, user),
    }), 201


@community_bp.route("/doodles/<book_id>", methods=["GET"])
def get_doodles(book_id):
    try:
        bid = ObjectId(book_id)
    except Exception:
        return jsonify({"error": "Invalid book ID"}), 400

    doodles = list(
        mongo.db.doodles.find({"book_id": bid}).sort("created_at", -1).limit(50)
    )

    user_ids = list({d["user_id"] for d in doodles})
    users = {u["_id"]: u for u in mongo.db.users.find({"_id": {"$in": user_ids}})}

    result = [doodle_to_dict(d, users.get(d["user_id"])) for d in doodles]
    return jsonify({"doodles": result}), 200


# ─── Plot Twist Sandbox ─────────────────────────────────────────────────────

@community_bp.route("/plot-twists", methods=["POST"])
@jwt_required()
def add_plot_twist():
    user_id = get_jwt_identity()
    data = request.get_json()
    book_id = data.get("book_id")
    content = data.get("content", "").strip()

    if not book_id or not content:
        return jsonify({"error": "book_id and content are required"}), 400

    if len(content) > 2500:
        return jsonify({"error": "Plot twist must be under 2500 characters"}), 400

    doc = {
        "book_id": ObjectId(book_id),
        "user_id": ObjectId(user_id),
        "content": content,
        "upvotes": [],
        "created_at": __import__("datetime").datetime.now(__import__("datetime").timezone.utc),
    }
    from bson import ObjectId as OID
    doc["_id"] = OID()
    mongo.db.plot_twists.insert_one(doc)

    return jsonify({"message": "Plot twist submitted"}), 201


@community_bp.route("/plot-twists/<book_id>", methods=["GET"])
def get_plot_twists(book_id):
    try:
        bid = ObjectId(book_id)
    except Exception:
        return jsonify({"error": "Invalid book ID"}), 400

    twists = list(
        mongo.db.plot_twists.find({"book_id": bid}).sort("created_at", -1).limit(30)
    )

    user_ids = list({t["user_id"] for t in twists})
    users = {u["_id"]: u for u in mongo.db.users.find({"_id": {"$in": user_ids}})}

    result = []
    for t in twists:
        user = users.get(t["user_id"])
        result.append({
            "id": str(t["_id"]),
            "book_id": str(t["book_id"]),
            "user_id": str(t["user_id"]),
            "user_name": user.get("name", "Anonymous") if user else "Anonymous",
            "content": t["content"],
            "upvotes": len(t.get("upvotes", [])),
            "created_at": t["created_at"].isoformat() if t.get("created_at") else None,
        })

    return jsonify({"plot_twists": result}), 200
