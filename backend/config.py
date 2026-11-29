import os


class Config:
    # Secret key for session management and token signing
    # Set SECRET_KEY in your .env file or environment variables
    SECRET_KEY = os.environ.get("SECRET_KEY")
    if not SECRET_KEY:
        raise RuntimeError(
            "SECRET_KEY environment variable is not set. See .env.example."
        )

    # MySQL connection string using PyMySQL driver
    # Format: mysql+pymysql://<user>:<password>@<host>:<port>/<database>
    # Set DATABASE_URL in your .env file or environment variables
    SQLALCHEMY_DATABASE_URI = os.environ.get("DATABASE_URL")
    if not SQLALCHEMY_DATABASE_URI:
        raise RuntimeError(
            "DATABASE_URL environment variable is not set. See .env.example."
        )

    # Disable tracking modifications to save memory
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # Key used by flask-jwt-extended to sign and verify JWT tokens
    # Set JWT_SECRET_KEY in your .env file or environment variables
    JWT_SECRET_KEY = os.environ.get("JWT_SECRET_KEY")
    if not JWT_SECRET_KEY:
        raise RuntimeError(
            "JWT_SECRET_KEY environment variable is not set. See .env.example."
        )
