from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from config import Config

# Initialize extensions without binding to a specific app instance yet
db = SQLAlchemy()
jwt = JWTManager()


def create_app():
    """Application factory: sets up Flask configuration, extensions, and route blueprints."""
    app = Flask(__name__)
    app.config.from_object(Config)

    # Attach extensions to our Flask app instance
    db.init_app(app)
    jwt.init_app(app)

    # Allow frontend clients running on Vite dev server ports to call our API
    CORS(
        app,
        origins=[
            "http://localhost:5173",
            "http://localhost:5174",
            "http://127.0.0.1:5173",
            "http://127.0.0.1:5174",
        ],
        supports_credentials=True,
    )

    # Register blueprints (modular route groups)
    from app.routes.auth import auth_bp
    from app.routes.applications import applications_bp
    from app.routes.rounds import rounds_bp
    from app.routes.dashboard import dashboard_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(applications_bp, url_prefix="/api")
    app.register_blueprint(rounds_bp, url_prefix="/api")
    app.register_blueprint(dashboard_bp, url_prefix="/api")

    # Automatically create database tables if they don't exist yet
    with app.app_context():
        db.create_all()

    return app
