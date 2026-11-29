from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import Application
from datetime import date

applications_bp = Blueprint("applications", __name__)


@applications_bp.route("/applications", methods=["GET"])
@jwt_required()
def get_applications():
    """List applications for the logged-in user with optional status filter & company search."""
    user_id = int(get_jwt_identity())

    status_filter = request.args.get("status")
    search = request.args.get("search", "").strip()

    # Always scope queries to the current user (prevents IDOR vulnerabilities)
    query = Application.query.filter_by(user_id=user_id)

    if status_filter and status_filter != "All":
        query = query.filter_by(status=status_filter)

    if search:
        query = query.filter(Application.company.ilike(f"%{search}%"))

    applications = query.order_by(Application.created_at.desc()).all()
    return jsonify([a.to_dict() for a in applications]), 200


@applications_bp.route("/applications", methods=["POST"])
@jwt_required()
def add_application():
    """Create a new job application entry for the current user."""
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}

    company = data.get("company", "").strip()
    role = data.get("role", "").strip()
    date_applied_str = data.get("date_applied")

    if not company or not role or not date_applied_str:
        return jsonify({"error": "Company, role, and applied date are required"}), 400

    try:
        date_applied = date.fromisoformat(date_applied_str)
    except ValueError:
        return (
            jsonify({"error": "Invalid applied date format (expected YYYY-MM-DD)"}),
            400,
        )

    oa_deadline = None
    if data.get("oa_deadline"):
        try:
            oa_deadline = date.fromisoformat(data["oa_deadline"])
        except ValueError:
            pass

    app = Application(
        user_id=user_id,
        company=company,
        role=role,
        ctc=data.get("ctc", "").strip(),
        location=data.get("location", "").strip(),
        job_link=data.get("job_link", "").strip(),
        date_applied=date_applied,
        oa_deadline=oa_deadline,
        status=data.get("status", "Applied"),
        notes=data.get("notes", "").strip(),
    )

    db.session.add(app)
    db.session.commit()
    return jsonify(app.to_dict()), 201


@applications_bp.route("/applications/<int:app_id>", methods=["GET"])
@jwt_required()
def get_application(app_id):
    """Retrieve full details of a specific application including round history."""
    user_id = int(get_jwt_identity())
    app = Application.query.filter_by(id=app_id, user_id=user_id).first()

    if not app:
        return jsonify({"error": "Application not found"}), 404

    data = app.to_dict()
    data["rounds"] = [r.to_dict() for r in app.rounds]
    return jsonify(data), 200


@applications_bp.route("/applications/<int:app_id>", methods=["PUT"])
@jwt_required()
def update_application(app_id):
    """Update fields or stage status of an existing application."""
    user_id = int(get_jwt_identity())
    app = Application.query.filter_by(id=app_id, user_id=user_id).first()

    if not app:
        return jsonify({"error": "Application not found"}), 404

    data = request.get_json() or {}

    if "company" in data:
        app.company = data["company"].strip()
    if "role" in data:
        app.role = data["role"].strip()
    if "ctc" in data:
        app.ctc = data["ctc"].strip()
    if "location" in data:
        app.location = data["location"].strip()
    if "job_link" in data:
        app.job_link = data["job_link"].strip()
    if "status" in data:
        app.status = data["status"]
    if "notes" in data:
        app.notes = data["notes"].strip()
    if "date_applied" in data and data["date_applied"]:
        try:
            app.date_applied = date.fromisoformat(data["date_applied"])
        except ValueError:
            pass
    if "oa_deadline" in data:
        if data["oa_deadline"]:
            try:
                app.oa_deadline = date.fromisoformat(data["oa_deadline"])
            except ValueError:
                pass
        else:
            app.oa_deadline = None

    db.session.commit()
    return jsonify(app.to_dict()), 200


@applications_bp.route("/applications/<int:app_id>", methods=["DELETE"])
@jwt_required()
def delete_application(app_id):
    """Delete an application and its associated rounds."""
    user_id = int(get_jwt_identity())
    app = Application.query.filter_by(id=app_id, user_id=user_id).first()

    if not app:
        return jsonify({"error": "Application not found"}), 404

    db.session.delete(app)
    db.session.commit()
    return jsonify({"message": "Application deleted successfully"}), 200
