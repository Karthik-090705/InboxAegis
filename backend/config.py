import os

APP_ENV = os.getenv(
    "APP_ENV",
    "development"
).strip().lower()
IS_PRODUCTION = APP_ENV == "production"
FRONTEND_URL = os.getenv(
    "FRONTEND_URL",
    "http://localhost:5173"
).strip().rstrip("/")
ALLOWED_ORIGINS = [FRONTEND_URL]
if not IS_PRODUCTION:
    ALLOWED_ORIGINS.extend([
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000"
    ])
