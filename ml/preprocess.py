import re
import html

def clean_text(text):
    text = str(text)
    text = html.unescape(text)
    text = text.lower()
    text = re.sub(
        r"https?://\S+|www\.\S+",
        " urltoken ",
        text
    )
    text = re.sub(
        r"\b[\w.+-]+@[\w.-]+\.\w+\b",
        " emailtoken ",
        text
    )
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"\d+", " numbertoken ", text)
    text = re.sub(r"[^a-z\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text
