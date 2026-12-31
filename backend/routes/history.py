
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from pydantic import BaseModel

from backend.database import get_db
from backend.models import DetectionHistory


router = APIRouter(
    prefix="/api",
    tags=["Detection History"]
)


class FeedbackRequest(BaseModel):

    feedback: Literal["SPAM", "HAM"]


def serialize_record(record):

    return {
        "id": record.id,
        "subject": record.subject,
        "prediction": record.prediction,
        "confidence": record.confidence,
        "model_name": record.model_name,
        "source": record.source,
        "feedback": record.feedback,
        "created_at": record.created_at.isoformat() + "Z"
    }


@router.get("/history")
def get_history(db: Session = Depends(get_db)):

    records = (
        db.query(DetectionHistory)
        .order_by(DetectionHistory.id.desc())
        .limit(500)
        .all()
    )

    return [
        serialize_record(record)
        for record in records
    ]


@router.get("/statistics")
def get_statistics(db: Session = Depends(get_db)):

    total = db.query(DetectionHistory).count()

    spam = db.query(DetectionHistory).filter(
        DetectionHistory.prediction == "SPAM"
    ).count()

    ham = db.query(DetectionHistory).filter(
        DetectionHistory.prediction == "HAM"
    ).count()

    daily_records = (
        db.query(
            func.date(
                DetectionHistory.created_at
            ).label("date"),
            func.count(
                DetectionHistory.id
            ).label("count")
        )
        .group_by(
            func.date(DetectionHistory.created_at)
        )
        .order_by(
            func.date(DetectionHistory.created_at).desc()
        )
        .limit(30)
        .all()
    )

    return {
        "total_emails": total,
        "spam_count": spam,
        "ham_count": ham,
        "spam_percentage": round(
            spam / total * 100, 2
        ) if total else 0,
        "daily_trends": [
            {
                "date": row.date,
                "count": row.count
            }
            for row in reversed(daily_records)
        ]
    }


@router.delete("/history/{record_id}")
def delete_record(
    record_id: int,
    db: Session = Depends(get_db)
):

    record = db.get(
        DetectionHistory,
        record_id
    )

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Record not found."
        )

    db.delete(record)
    db.commit()

    return {"message": "Record deleted."}


@router.delete("/history")
def clear_history(db: Session = Depends(get_db)):

    db.query(DetectionHistory).delete()

    db.commit()

    return {"message": "History cleared."}


@router.patch("/history/{record_id}/feedback")
def update_feedback(
    record_id: int,
    data: FeedbackRequest,
    db: Session = Depends(get_db)
):

    record = db.get(
        DetectionHistory,
        record_id
    )

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Record not found."
        )

    record.feedback = data.feedback

    db.commit()

    return {"message": "Feedback saved."}

