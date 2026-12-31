
from pathlib import Path
import time
import joblib
import pandas as pd

from sklearn.model_selection import (
    train_test_split,
    StratifiedKFold,
    cross_val_score
)

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import Pipeline

from sklearn.naive_bayes import MultinomialNB
from sklearn.linear_model import LogisticRegression
from sklearn.svm import LinearSVC
from sklearn.ensemble import RandomForestClassifier
from xgboost import XGBClassifier

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    classification_report,
    confusion_matrix
)

from preprocess import clean_text


# Project paths
BASE_DIR = Path(__file__).resolve().parent.parent

DATA_PATH = BASE_DIR / "dataset/processed/emails.csv"
MODEL_DIR = BASE_DIR / "models"

MODEL_DIR.mkdir(parents=True, exist_ok=True)


# Load dataset
df = pd.read_csv(DATA_PATH)

df = df.dropna(subset=["text", "label"])

print("Dataset loaded:", df.shape)


# Convert labels into numbers
df["label"] = df["label"].map({
    "ham": 0,
    "spam": 1
})


# Clean email text
print("Preprocessing emails...")

df["text"] = df["text"].apply(clean_text)

df = df[df["text"].str.strip() != ""]

# Remove conflicts and duplicates after cleaning
conflicts = df.groupby("text")["label"].transform("nunique")

df = df[conflicts == 1]

df = df.drop_duplicates(subset=["text"])


# Input and target variables
X = df["text"]
y = df["label"]


# Split dataset
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

print("Training emails:", len(X_train))
print("Testing emails:", len(X_test))


# Define machine learning algorithms
models = {

    "Naive Bayes": MultinomialNB(
        alpha=0.5
    ),

    "Logistic Regression": LogisticRegression(
        max_iter=1000,
        random_state=42
    ),

    "Support Vector Machine": LinearSVC(
        random_state=42
    ),

    "Random Forest": RandomForestClassifier(
        n_estimators=100,
        random_state=42,
        n_jobs=4
    ),

    "XGBoost": XGBClassifier(
        n_estimators=100,
        max_depth=6,
        learning_rate=0.1,
        eval_metric="logloss",
        tree_method="hist",
        random_state=42,
        n_jobs=4
    )
}


# Cross-validation configuration
cv = StratifiedKFold(
    n_splits=3,
    shuffle=True,
    random_state=42
)

results = []

best_model = None
best_model_name = None
best_f1 = -1


# Train and compare models
for name, model in models.items():

    print("\n" + "=" * 50)
    print("Training:", name)

    start_time = time.time()

    pipeline = Pipeline([

        ("tfidf", TfidfVectorizer(
            max_features=10000,
            ngram_range=(1, 2),
            min_df=2,
            sublinear_tf=True
        )),

        ("classifier", model)
    ])

    # Cross-validation on training data only
    scores = cross_val_score(
        pipeline,
        X_train,
        y_train,
        cv=cv,
        scoring="f1",
        n_jobs=1
    )

    mean_f1 = scores.mean()

    training_time = time.time() - start_time

    print(f"CV F1 Score: {mean_f1:.4f}")
    print(f"Time: {training_time:.2f} seconds")

    results.append({
        "model": name,
        "cv_f1_score": mean_f1,
        "training_time": training_time
    })

    # Select model using cross-validation
    if mean_f1 > best_f1:

        best_f1 = mean_f1
        best_model = pipeline
        best_model_name = name


# Train selected model on full training set
print("\nTraining best model:", best_model_name)

best_model.fit(X_train, y_train)


# Evaluate on unseen test data
y_pred = best_model.predict(X_test)

accuracy = accuracy_score(y_test, y_pred)
precision = precision_score(y_test, y_pred)
recall = recall_score(y_test, y_pred)
f1 = f1_score(y_test, y_pred)


# Display final results
print("\n" + "=" * 50)
print("FINAL MODEL PERFORMANCE")
print("=" * 50)

print("Best model:", best_model_name)
print(f"Accuracy:  {accuracy:.4f}")
print(f"Precision: {precision:.4f}")
print(f"Recall:    {recall:.4f}")
print(f"F1 Score:  {f1:.4f}")

print("\nClassification Report:")

print(classification_report(
    y_test,
    y_pred,
    target_names=["Ham", "Spam"]
))

print("\nConfusion Matrix:")
print(confusion_matrix(y_test, y_pred))


# Save trained model
joblib.dump(
    best_model,
    MODEL_DIR / "spam_model.pkl"
)


# Save model comparison results
results_df = pd.DataFrame(results)

results_df = results_df.sort_values(
    by="cv_f1_score",
    ascending=False
)

results_df.to_csv(
    MODEL_DIR / "model_comparison.csv",
    index=False
)


# Save final model metrics
metrics = {
    "model": best_model_name,
    "accuracy": accuracy,
    "precision": precision,
    "recall": recall,
    "f1_score": f1
}

pd.DataFrame([metrics]).to_csv(
    MODEL_DIR / "model_metrics.csv",
    index=False
)


# Save confusion matrix
pd.DataFrame(
    confusion_matrix(y_test, y_pred),
    index=["Actual Ham", "Actual Spam"],
    columns=["Predicted Ham", "Predicted Spam"]
).to_csv(
    MODEL_DIR / "confusion_matrix.csv"
)


print("\nModel comparison:")
print(results_df.to_string(index=False))

print("\nModel saved successfully!")
print("Training completed!")
