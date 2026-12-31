from pathlib import Path
import pandas as pd

BASE_DIR = Path(__file__).resolve().parent.parent

INPUT_FILE = BASE_DIR / "dataset/raw/enron_spam_data.csv"
OUTPUT_FILE = BASE_DIR / "dataset/processed/emails.csv"

df = pd.read_csv(INPUT_FILE, encoding="latin-1")

print("Original dataset shape:", df.shape)

df["Subject"] = df["Subject"].fillna("")
df["Message"] = df["Message"].fillna("")


df["text"] = df["Subject"] + " " + df["Message"]

df = df.rename(columns={"Spam/Ham": "label"})

df = df[["text", "label"]]

df["label"] = df["label"].str.strip().str.lower()

df = df[df["label"].isin(["spam", "ham"])]

df = df[df["text"].str.strip() != ""]

conflicts = df.groupby("text")["label"].transform("nunique")
df = df[conflicts == 1]

df = df.drop_duplicates(subset=["text"])

df = df.sample(frac=1, random_state=42).reset_index(drop=True)

OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)
df.to_csv(OUTPUT_FILE, index=False)

print("\nDataset preparation successful!")
print("Final dataset shape:", df.shape)
print("\nLabel distribution:")
print(df["label"].value_counts())
print("\nMissing values:")
print(df.isnull().sum())
print("\nDataset saved to:", OUTPUT_FILE)
