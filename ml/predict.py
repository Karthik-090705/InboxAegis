
from pathlib import Path
import joblib

from preprocess import clean_text

BASE_DIR = Path(__file__).resolve().parent.parent

MODEL_PATH = BASE_DIR / "models/spam_model.pkl"

model = joblib.load(MODEL_PATH)


def predict_email(subject, message):

    text = subject + " " + message

    cleaned_text = clean_text(text)

    prediction = model.predict([cleaned_text])[0]

    return "SPAM" if prediction == 1 else "HAM"


if __name__ == "__main__":

    print("=" * 45)
    print("InboxAegis - AI-Powered Email Security")
    print("=" * 45)

    while True:

        subject = input("\nEnter email subject: ")

        message = input("Enter email message: ")

        result = predict_email(subject, message)

        print("\nPrediction:", result)

        choice = input("\nTest another email? (y/n): ")

        if choice.lower() != "y":
            break
