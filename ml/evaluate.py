
from pathlib import Path
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_DIR = BASE_DIR / "models"

sns.set_theme(style="whitegrid")


# Load model comparison
df = pd.read_csv(
    MODEL_DIR / "model_comparison.csv"
)

print(df)


# Model comparison chart
plt.figure(figsize=(10, 6))

sns.barplot(
    data=df,
    x="cv_f1_score",
    y="model",
    color="royalblue"
)

plt.title("Machine Learning Model Comparison")
plt.xlabel("Cross-Validation F1 Score")
plt.ylabel("Algorithm")
plt.xlim(0, 1.05)

plt.tight_layout()

plt.savefig(
    MODEL_DIR / "model_comparison.png",
    dpi=150
)

plt.show()


# Load confusion matrix
cm = pd.read_csv(
    MODEL_DIR / "confusion_matrix.csv",
    index_col=0
)

plt.figure(figsize=(7, 5))

sns.heatmap(
    cm,
    annot=True,
    fmt="d",
    cmap="Blues"
)

plt.title("Spam Detection Confusion Matrix")
plt.xlabel("Predicted Label")
plt.ylabel("Actual Label")

plt.tight_layout()

plt.savefig(
    MODEL_DIR / "confusion_matrix.png",
    dpi=150
)

plt.show()
