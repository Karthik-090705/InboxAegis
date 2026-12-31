
from pathlib import Path
import re
import joblib
import pandas as pd

from ml.preprocess import clean_text


BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_DIR = BASE_DIR / "models"

# Load trained model
model = joblib.load(
    MODEL_DIR / "spam_model.pkl"
)

# Load model information
metrics = pd.read_csv(
    MODEL_DIR / "model_metrics.csv"
)

MODEL_NAME = str(metrics.iloc[0]["model"])


SUSPICIOUS_KEYWORDS = [
    "free",
    "winner",
    "lottery",
    "congratulations",
    "claim",
    "prize",
    "urgent",
    "click here",
    "limited offer",
    "guaranteed",
    "password",
    "verify account",
    "cash reward",
    "act now",
    "exclusive offer",
    "account suspended"
]


def detect_keywords(text):

    text = text.lower()

    return [
        keyword
        for keyword in SUSPICIOUS_KEYWORDS
        if re.search(
            r"\b" + re.escape(keyword) + r"\b",
            text
        )
    ]


def extract_urls(text):

    return re.findall(
        r"https?://[^\s<>]+|www\.[^\s<>]+",
        text
    )


def analyze_email(subject, message):

    original_text = subject + " " + message

    cleaned_text = clean_text(original_text)

    if not cleaned_text:
        raise ValueError("Email content is empty.")

    prediction = int(
        model.predict([cleaned_text])[0]
    )

    confidence = None

    # Only return probability when supported
    if hasattr(model, "predict_proba"):

        probabilities = model.predict_proba(
            [cleaned_text]
        )[0]

        class_index = list(
            model.classes_
        ).index(prediction)

        confidence = round(
            float(probabilities[class_index]) * 100,
            2
        )

    return {
        "prediction": "SPAM" if prediction == 1 else "HAM",
        "is_spam": prediction == 1,
        "confidence": confidence,
        "suspicious_keywords": detect_keywords(
            original_text
        ),
        "urls": extract_urls(original_text),
        "model_name": MODEL_NAME
    }
