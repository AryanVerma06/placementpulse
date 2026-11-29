from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import Application
from datetime import date, timedelta

dashboard_bp = Blueprint("dashboard", __name__)


@dashboard_bp.route("/dashboard/stats", methods=["GET"])
@jwt_required()
def get_stats():
    """Calculate summary metrics and find upcoming active deadlines within the next 7 days."""
    user_id = int(get_jwt_identity())

    all_apps = Application.query.filter_by(user_id=user_id).all()

    total = len(all_apps)
    offers = sum(1 for a in all_apps if a.status == "Offer")
    rejected = sum(1 for a in all_apps if a.status == "Rejected")
    active = sum(1 for a in all_apps if a.status not in ["Offer", "Rejected"])
    reject_rate = round((rejected / total * 100) if total > 0 else 0)

    # Filter for active applications having an OA deadline falling within the next 7 days
    today = date.today()
    week_later = today + timedelta(days=7)
    upcoming = []

    for a in all_apps:
        if (
            a.status not in ["Rejected", "Offer"]
            and a.oa_deadline
            and today <= a.oa_deadline <= week_later
        ):
            upcoming.append(
                {
                    "id": a.id,
                    "company": a.company,
                    "role": a.role,
                    "deadline": a.oa_deadline.isoformat(),
                    "days_left": (a.oa_deadline - today).days,
                }
            )

    upcoming.sort(key=lambda x: x["deadline"])

    return (
        jsonify(
            {
                "total": total,
                "offers": offers,
                "rejected": rejected,
                "active": active,
                "reject_rate": reject_rate,
                "upcoming_deadlines": upcoming,
            }
        ),
        200,
    )
