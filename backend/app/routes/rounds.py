from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import Round, Application
from datetime import date

rounds_bp = Blueprint("rounds", __name__)


@rounds_bp.route("/applications/<int:app_id>/rounds", methods=["POST"])
@jwt_required()
def add_round(app_id):
    """Add a new interview / assessment round to a specific application."""
    user_id = int(get_jwt_identity())

    # Ensure the user owns this application before adding rounds to it
    application = Application.query.filter_by(id=app_id, user_id=user_id).first()
    if not application:
        return jsonify({"error": "Application not found"}), 404

    data = request.get_json() or {}
    round_type = data.get("round_type", "").strip()

    if not round_type:
        return jsonify({"error": "Round type is required"}), 400

    round_date = None
    if data.get("date"):
        try:
            round_date = date.fromisoformat(data["date"])
        except ValueError:
            pass

    new_round = Round(
        application_id=app_id,
        round_type=round_type,
        date=round_date,
        result=data.get("result", "Pending"),
        notes=data.get("notes", "").strip(),
    )

    db.session.add(new_round)
    db.session.commit()
    return jsonify(new_round.to_dict()), 201


@rounds_bp.route("/rounds/<int:round_id>", methods=["DELETE"])
@jwt_required()
def delete_round(round_id):
    """Delete a round, verifying ownership via the parent application."""
    user_id = int(get_jwt_identity())

    round_obj = Round.query.get(round_id)
    if not round_obj:
        return jsonify({"error": "Round not found"}), 404

    # Verify that the parent application belongs to the logged-in user
    application = Application.query.filter_by(
        id=round_obj.application_id, user_id=user_id
    ).first()
    if not application:
        return jsonify({"error": "Access denied"}), 403

    db.session.delete(round_obj)
    db.session.commit()
    return jsonify({"message": "Round deleted successfully"}), 200
