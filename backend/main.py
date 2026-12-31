from pathlib import Path
import io
from fastapi import Depends
from sqlalchemy.orm import Session
from backend.database import Base, engine, get_db
from backend.models import DetectionHistory
from backend.routes.history import router as history_router
from backend.routes.gmail import router as gmail_router
from backend.config import IS_PRODUCTION, ALLOWED_ORIGINS
import pandas as pd

from fastapi import (
    FastAPI,
    HTTPException,
    UploadFile,
    File
)

from fastapi.middleware.cors import CORSMiddleware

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


app = FastAPI(
    title="InboxAegis",
    description="AI-Powered Email Spam Detection and Security API",
    version="1.0.0"
)

Base.metadata.create_all(bind=engine)

if not IS_PRODUCTION:
    app.include_router(history_router)

if not IS_PRODUCTION:
    app.include_router(gmail_router)

# Allow local React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=not IS_PRODUCTION,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Home endpoint
@app.get("/")
def home():

    return {
        "application": "InboxAegis",
        "status": "Running",
        "model": MODEL_NAME,
        "version": "1.0.0"
    }


# Health check
@app.get("/api/health")
def health():

    return {
        "status": "healthy",
        "model_loaded": True
    }


def save_prediction(
    db,
    subject,
    result,
    source="manual"
):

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
    db: Session = Depends(get_db)
):

    try:

        result = analyze_email(
            email.subject,
            email.message
        )

        save_prediction(
            db,
            email.subject,
            result,
            source="manual"
        )

        db.commit()

        return result

    except ValueError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )


# Model performance
@app.get("/api/model/metrics")
def model_metrics():

    df = pd.read_csv(
        MODEL_DIR / "model_metrics.csv"
    )

    return df.to_dict(orient="records")[0]


# Model comparison
@app.get("/api/model/comparison")
def model_comparison():

    df = pd.read_csv(
        MODEL_DIR / "model_comparison.csv"
    )

    return df.to_dict(orient="records")


# Confusion matrix
@app.get("/api/model/confusion-matrix")
def get_confusion_matrix():

    df = pd.read_csv(
        MODEL_DIR / "confusion_matrix.csv",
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
    db: Session = Depends(get_db)
):
    if not file.filename or not file.filename.lower().endswith(".csv"):

        raise HTTPException(
            status_code=400,
            detail="Only CSV files are supported."
        )

    # Limit uploaded file size to 5 MB
    content = file.file.read(5 * 1024 * 1024 + 1)

    if len(content) > 5 * 1024 * 1024:

        raise HTTPException(
            status_code=413,
            detail="Maximum file size is 5 MB."
        )

    try:

        df = pd.read_csv(io.BytesIO(content))

    except Exception:

        raise HTTPException(
            status_code=400,
            detail="Unable to read CSV file."
        )

    df.columns = df.columns.str.strip().str.lower()

    if "message" not in df.columns:

        raise HTTPException(
            status_code=400,
            detail="CSV must contain a message column."
        )

    if len(df) > 1000:

        raise HTTPException(
            status_code=400,
            detail="Maximum 1000 emails per upload."
        )

    if "subject" not in df.columns:
        df["subject"] = ""

    df = df.fillna("")

    results = []
    skipped = 0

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

    spam_count = sum(
        item["is_spam"] for item in results
    )

    db.commit()

    return {
        "total_emails": len(results),
        "spam_count": spam_count,
        "ham_count": len(results) - spam_count,
        "skipped_count": skipped,
        "results": results
    }
