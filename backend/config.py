import os
from datetime import timedelta
from dotenv import load_dotenv

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"))


def _require_env(name: str) -> str:
    value = os.getenv(name)
    if not value or not value.strip():
        raise RuntimeError(
            f"Missing required environment variable '{name}'. "
            "Configure it in backend/.env (see backend/.env.example)."
        )
    return value.strip()


def _env_int(name: str) -> int:
    return int(_require_env(name))


def _env_bool(name: str) -> bool:
    return _require_env(name).lower() in ("1", "true", "yes", "on")


def _env_list(name: str) -> list[str]:
    return [item.strip() for item in _require_env(name).split(",") if item.strip()]


class Config:
    FLASK_ENV = _require_env("FLASK_ENV")
    FLASK_DEBUG = _env_bool("FLASK_DEBUG")
    FLASK_HOST = _require_env("FLASK_HOST")
    FLASK_PORT = _env_int("FLASK_PORT")

    SECRET_KEY = _require_env("SECRET_KEY")
    SQLALCHEMY_DATABASE_URI = _require_env("DATABASE_URL")
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    CORS_ORIGINS = _env_list("CORS_ORIGINS")

    # HTTP-only session cookie settings
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = _require_env("SESSION_COOKIE_SAMESITE")
    SESSION_COOKIE_SECURE = FLASK_ENV == "production"
    PERMANENT_SESSION_LIFETIME = timedelta(hours=_env_int("SESSION_LIFETIME_HOURS"))

    # Lockout & reset token settings
    MAX_LOGIN_ATTEMPTS = _env_int("MAX_LOGIN_ATTEMPTS")
    LOCKOUT_MINUTES = _env_int("LOCKOUT_MINUTES")
    RESET_TOKEN_MINUTES = _env_int("RESET_TOKEN_MINUTES")

    # Cloudflare Turnstile bot protection
    TURNSTILE_ENABLED = os.getenv("TURNSTILE_ENABLED", "false").strip().lower() in (
        "1",
        "true",
        "yes",
        "on",
    )
    TURNSTILE_SECRET_KEY = (
        _require_env("TURNSTILE_SECRET_KEY")
        if TURNSTILE_ENABLED
        else os.getenv("TURNSTILE_SECRET_KEY", "").strip()
    )
    TURNSTILE_VERIFY_URL = (
        _require_env("TURNSTILE_VERIFY_URL")
        if TURNSTILE_ENABLED
        else os.getenv("TURNSTILE_VERIFY_URL", "").strip()
    )
