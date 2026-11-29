from app import db
from datetime import datetime, timezone
from werkzeug.security import generate_password_hash, check_password_hash


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    # Cascade delete: if a user account is deleted, delete all their applications too
    applications = db.relationship(
        "Application", backref="user", lazy=True, cascade="all, delete-orphan"
    )

    def set_password(self, password):
        """Hash plain text password with pbkdf2/scrypt before saving to DB."""
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        """Verify input password against stored hash."""
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        """Helper to convert model instance to JSON-serializable dictionary."""
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Application(db.Model):
    __tablename__ = "applications"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    company = db.Column(db.String(100), nullable=False)
    role = db.Column(db.String(100), nullable=False)
    ctc = db.Column(db.String(50))
    location = db.Column(db.String(100))
    job_link = db.Column(db.String(500))
    date_applied = db.Column(db.Date, nullable=False)
    oa_deadline = db.Column(db.Date)

    # Current stage: 'Applied' | 'OA' | 'Interview' | 'HR' | 'Offer' | 'Rejected'
    status = db.Column(db.String(50), default="Applied")
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    # Cascade delete: deleting an application cleans up all associated interview rounds
    rounds = db.relationship(
        "Round", backref="application", lazy=True, cascade="all, delete-orphan"
    )

    def to_dict(self):
        return {
            "id": self.id,
            "company": self.company,
            "role": self.role,
            "ctc": self.ctc,
            "location": self.location,
            "job_link": self.job_link,
            "date_applied": (
                self.date_applied.isoformat() if self.date_applied else None
            ),
            "oa_deadline": self.oa_deadline.isoformat() if self.oa_deadline else None,
            "status": self.status,
            "notes": self.notes,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "rounds_count": len(self.rounds),
        }


class Round(db.Model):
    __tablename__ = "rounds"

    id = db.Column(db.Integer, primary_key=True)
    application_id = db.Column(
        db.Integer, db.ForeignKey("applications.id"), nullable=False
    )

    # Category: 'DSA' | 'System Design' | 'LLD' | 'OA' | 'HR' | 'Machine Coding' | 'Other'
    round_type = db.Column(db.String(100), nullable=False)
    date = db.Column(db.Date)

    # Outcome: 'Pending' | 'Cleared' | 'Rejected'
    result = db.Column(db.String(50), default="Pending")
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            "id": self.id,
            "application_id": self.application_id,
            "round_type": self.round_type,
            "date": self.date.isoformat() if self.date else None,
            "result": self.result,
            "notes": self.notes,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
