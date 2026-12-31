
from pydantic import BaseModel, Field


class EmailRequest(BaseModel):

    subject: str = Field(
        default="",
        max_length=1000
    )

    message: str = Field(
        default="",
        max_length=100000
    )


class PredictionResponse(BaseModel):

    prediction: str
    is_spam: bool
    confidence: float | None = None
    suspicious_keywords: list[str]
    urls: list[str]
    model_name: str
