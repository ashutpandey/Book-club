"""
Badge engine — checks and awards badges based on user activity.
"""
from bson import ObjectId
from ..extensions import mongo


# Badge definitions (seeded on first run)
BADGE_DEFINITIONS = [
    {
        "name": "Philosopher",
        "icon": "🧠",
        "description": "Posted 10 discussion comments",
        "criteria": {"type": "comments", "count": 10},
    },
    {
        "name": "Speed Reader",
        "icon": "⚡",
        "description": "Maintained a 7-day reading streak",
        "criteria": {"type": "streak", "count": 7},
    },
    {
        "name": "Bookworm",
        "icon": "🐛",
        "description": "Maintained a 30-day reading streak",
        "criteria": {"type": "streak", "count": 30},
    },
    {
        "name": "Doodle Artist",
        "icon": "🎨",
        "description": "Uploaded 5 book doodles",
        "criteria": {"type": "doodles", "count": 5},
    },
    {
        "name": "Plot Twister",
        "icon": "🌀",
        "description": "Submitted 3 plot twists",
        "criteria": {"type": "plot_twists", "count": 3},
    },
    {
        "name": "Bingo Champion",
        "icon": "🎯",
        "description": "Completed a bingo line",
        "criteria": {"type": "bingo_line", "count": 1},
    },
    {
        "name": "Social Butterfly",
        "icon": "🦋",
        "description": "Received 20 upvotes on comments",
        "criteria": {"type": "upvotes_received", "count": 20},
    },
    {
        "name": "First Chapter",
        "icon": "📖",
        "description": "Completed your first check-in",
        "criteria": {"type": "streak", "count": 1},
    },
    {
        "name": "Golden Nominator",
        "icon": "🏅",
        "description": "Nominated 5 comments for Golden Bookmark",
        "criteria": {"type": "nominations", "count": 5},
    },
    {
        "name": "Devoted Reader",
        "icon": "💎",
        "description": "Attended 75% of club sessions",
        "criteria": {"type": "attendance", "count": 75},
    },
]


def seed_badges():
    """Seed badge definitions into the database if they don't exist."""
    for badge_def in BADGE_DEFINITIONS:
        existing = mongo.db.badges.find_one({"name": badge_def["name"]})
        if not existing:
            mongo.db.badges.insert_one({
                "_id": ObjectId(),
                **badge_def,
            })


def check_streak_badges(user_id, streak):
    """Check and award streak-based badges."""
    streak_badges = mongo.db.badges.find({
        "criteria.type": "streak",
        "criteria.count": {"$lte": streak},
    })

    for badge in streak_badges:
        badge_id = str(badge["_id"])
        # Add badge if not already earned
        mongo.db.users.update_one(
            {"_id": ObjectId(user_id), "badges": {"$ne": badge_id}},
            {"$addToSet": {"badges": badge_id}}
        )


def check_comment_badges(user_id):
    """Check and award comment-based badges."""
    count = mongo.db.comments.count_documents({"user_id": ObjectId(user_id)})
    comment_badges = mongo.db.badges.find({
        "criteria.type": "comments",
        "criteria.count": {"$lte": count},
    })

    for badge in comment_badges:
        badge_id = str(badge["_id"])
        mongo.db.users.update_one(
            {"_id": ObjectId(user_id), "badges": {"$ne": badge_id}},
            {"$addToSet": {"badges": badge_id}}
        )


def check_doodle_badges(user_id):
    """Check and award doodle-based badges."""
    count = mongo.db.doodles.count_documents({"user_id": ObjectId(user_id)})
    doodle_badges = mongo.db.badges.find({
        "criteria.type": "doodles",
        "criteria.count": {"$lte": count},
    })

    for badge in doodle_badges:
        badge_id = str(badge["_id"])
        mongo.db.users.update_one(
            {"_id": ObjectId(user_id), "badges": {"$ne": badge_id}},
            {"$addToSet": {"badges": badge_id}}
        )
