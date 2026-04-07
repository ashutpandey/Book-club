from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId

from ..extensions import mongo

events_bp = Blueprint("events", __name__)


@events_bp.route("", methods=["GET"])
def get_events():
    events = list(mongo.db.events.find().sort("date", 1).limit(50))
    result = []
    for e in events:
        result.append({
            "id": str(e["_id"]),
            "title": e["title"],
            "date": e["date"].isoformat() if e.get("date") else None,
            "description": e.get("description", ""),
            "meet_link": e.get("meet_link", ""),
        })
    return jsonify({"events": result}), 200


@events_bp.route("", methods=["POST"])
@jwt_required()
def create_event():
    user_id = get_jwt_identity()
    user = mongo.db.users.find_one({"_id": ObjectId(user_id)})
    if not user or user.get("role") != "admin":
        return jsonify({"error": "Admin access required"}), 403

    data = request.get_json()
    title = data.get("title", "").strip()
    if not title:
        return jsonify({"error": "Event title is required"}), 400

    event_date = None
    if data.get("date"):
        from dateutil.parser import parse
        event_date = parse(data["date"])

    doc = {
        "_id": ObjectId(),
        "title": title,
        "date": event_date,
        "description": data.get("description", ""),
        "meet_link": data.get("meet_link", ""),
        "created_at": datetime.now(timezone.utc),
    }
    mongo.db.events.insert_one(doc)

    return jsonify({"message": "Event created"}), 201


@events_bp.route("/<event_id>/ical", methods=["GET"])
def get_ical(event_id):
    event = mongo.db.events.find_one({"_id": ObjectId(event_id)})
    if not event:
        return jsonify({"error": "Event not found"}), 404

    from datetime import timedelta

    start = event["date"] if event.get("date") else datetime.now(timezone.utc)
    end = start + timedelta(hours=1)

    ical = f"""BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Chai With Chapters//EN
BEGIN:VEVENT
DTSTART:{start.strftime('%Y%m%dT%H%M%SZ')}
DTEND:{end.strftime('%Y%m%dT%H%M%SZ')}
SUMMARY:{event['title']}
DESCRIPTION:{event.get('description', '')}
URL:{event.get('meet_link', '')}
END:VEVENT
END:VCALENDAR"""

    from flask import Response
    return Response(
        ical,
        mimetype="text/calendar",
        headers={"Content-Disposition": f"attachment; filename=event-{event_id}.ics"}
    )
