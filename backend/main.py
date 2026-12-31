from pathlib import Path
import io

import pandas as pd

from fastapi import (
    FastAPI,
    HTTPException,
    UploadFile,
    File,
    Depends
)

from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from backend.config import (
    IS_PRODUCTION,
    ALLOWED_ORIGINS
)

from backend.database import Base, engine, get_db
from backend.models import DetectionHistory

from backend.schemas import (
    EmailRequest,
    PredictionResponse
)

from backend.ml_service import (
    analyze_email,
    MODEL_NAME
)


BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_DIR = BASE_DIR / "models"


# Initialize FastAPI application
app = FastAPI(
    title="InboxAegis",
    description="AI-Powered Email Spam Detection and Security API",
    version="1.0.0"
)


# Enable database and private routes only in local development
if not IS_PRODUCTION:

    from backend.routes.history import router as history_router
    from backend.routes.gmail import router as gmail_router

    Base.metadata.create_all(bind=engine)

    app.include_router(history_router)
    app.include_router(gmail_router)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=not IS_PRODUCTION,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Database dependency
# Production demo does not require a database session
def get_prediction_db():

    if IS_PRODUCTION:
        yield None
    else:
        yield from get_db()


# Home endpoint
@app.get("/")
def home():

    return {
        "application": "InboxAegis",
        "status": "Running",
        "model": MODEL_NAME,
        "version": "1.0.0",
        "demo_mode": IS_PRODUCTION
    }


# Health check
@app.get("/api/health")
def health():

    return {
        "status": "healthy",
        "model_loaded": True,
        "demo_mode": IS_PRODUCTION
    }


# Save prediction history
def save_prediction(
    db,
    subject,
    result,
    source="manual"
):

    # Do not store private email history in production
    if IS_PRODUCTION or db is None:
        return

    record = DetectionHistory(
        subject=subject,
        prediction=result["prediction"],
        confidence=result["confidence"],
        model_name=result["model_name"],
        source=source
    )

    db.add(record)


# Single email prediction
@app.post(
    "/api/predict",
    response_model=PredictionResponse
)
def predict_email(
    email: EmailRequest,
    db: Session | None = Depends(get_prediction_db)
):

    try:

        result = analyze_email(
            email.subject,
            email.message
        )

        if not IS_PRODUCTION and db is not None:

            save_prediction(
                db,
                email.subject,
                result,
                source="manual"
            )

            db.commit()

        return result

    except ValueError as e:

        if db is not None:
            db.rollback()

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )


# Model performance
@app.get("/api/model/metrics")
def model_metrics():

    file_path = MODEL_DIR / "model_metrics.csv"

    if not file_path.exists():

        raise HTTPException(
            status_code=503,
            detail="Model metrics file is unavailable."
        )

    df = pd.read_csv(file_path)

    if df.empty:

        raise HTTPException(
            status_code=503,
            detail="Model metrics file is empty."
        )

    return df.to_dict(orient="records")[0]


# Model comparison
@app.get("/api/model/comparison")
def model_comparison():

    file_path = MODEL_DIR / "model_comparison.csv"

    if not file_path.exists():

        raise HTTPException(
            status_code=503,
            detail="Model comparison file is unavailable."
        )

    df = pd.read_csv(file_path)

    return df.to_dict(orient="records")


# Confusion matrix
@app.get("/api/model/confusion-matrix")
def get_confusion_matrix():

    file_path = MODEL_DIR / "confusion_matrix.csv"

    if not file_path.exists():

        raise HTTPException(
            status_code=503,
            detail="Confusion matrix file is unavailable."
        )

    df = pd.read_csv(
        file_path,
        index_col=0
    )

    return {
        "labels": ["HAM", "SPAM"],
        "matrix": df.values.tolist()
    }


# Bulk email prediction
@app.post("/api/predict/bulk")
def bulk_prediction(
    file: UploadFile = File(...),
    db: Session | None = Depends(get_prediction_db)
):

    # Validate file extension
    if not file.filename or not file.filename.lower().endswith(".csv"):

        raise HTTPException(
            status_code=400,
            detail="Only CSV files are supported."
        )

    # Limit uploaded file size to 5 MB
    content = file.file.read(
        5 * 1024 * 1024 + 1
    )

    if len(content) > 5 * 1024 * 1024:

        raise HTTPException(
            status_code=413,
            detail="Maximum file size is 5 MB."
        )

    # Read CSV file
    try:

        df = pd.read_csv(
            io.BytesIO(content)
        )

    except Exception:

        raise HTTPException(
            status_code=400,
            detail="Unable to read CSV file."
        )

    # Normalize column names
    df.columns = df.columns.str.strip().str.lower()

    # Validate required column
    if "message" not in df.columns:

        raise HTTPException(
            status_code=400,
            detail="CSV must contain a message column."
        )

    # Limit number of emails
    if len(df) > 1000:

        raise HTTPException(
            status_code=400,
            detail="Maximum 1000 emails per upload."
        )

    # Subject is optional
    if "subject" not in df.columns:
        df["subject"] = ""

    df = df.fillna("")

    results = []
    skipped = 0

    # Analyze each email
    for _, row in df.iterrows():

        subject = str(row["subject"])
        message = str(row["message"])

        try:

            result = analyze_email(
                subject,
                message
            )

        except ValueError:

            skipped += 1
            continue

        # Save history only in local development
        if not IS_PRODUCTION and db is not None:

            save_prediction(
                db,
                subject,
                result,
                source="bulk"
            )

        results.append({
            "subject": subject,
            "message": message,
            **result
        })

    # Calculate statistics
    spam_count = sum(
        item["is_spam"] for item in results
    )

    ham_count = len(results) - spam_count

    # Commit history only in local development
    if not IS_PRODUCTION and db is not None:
        db.commit()

    return {
        "total_emails": len(results),
        "spam_count": spam_count,
        "ham_count": ham_count,
        "skipped_count": skipped,
        "results": results
    }