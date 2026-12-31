
from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    DateTime
)

from backend.database import Base


class DetectionHistory(Base):

    __tablename__ = "detection_history"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    subject = Column(String, default="")

    prediction = Column(
        String,
        nullable=False
    )

    confidence = Column(
        Float,
        nullable=True
    )

    model_name = Column(String)

    source = Column(
        String,
        default="manual"
    )

    feedback = Column(
        String,
        nullable=True
    )

    created_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc)
    )
