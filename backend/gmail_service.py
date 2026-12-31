import os
import base64
import re
from pathlib import Path

from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request
from google.auth.exceptions import RefreshError
from google_auth_oauthlib.flow import Flow
from googleapiclient.discovery import build


BASE_DIR = Path(__file__).resolve().parent

CREDENTIALS_FILE = BASE_DIR / "credentials.json"
TOKEN_FILE = BASE_DIR / "token.json"

SCOPES = [
    "https://www.googleapis.com/auth/gmail.readonly"
]

REDIRECT_URI = "http://localhost:8000/api/gmail/callback"

# Allow HTTP OAuth callback for local development only.
os.environ["OAUTHLIB_INSECURE_TRANSPORT"] = "1"


def create_oauth_flow(state=None):

    if not CREDENTIALS_FILE.exists():
        raise FileNotFoundError(
            "credentials.json not found"
        )

    flow = Flow.from_client_secrets_file(
        str(CREDENTIALS_FILE),
        scopes=SCOPES,
        state=state
    )

    flow.redirect_uri = REDIRECT_URI

    return flow


def save_credentials(credentials):

    TOKEN_FILE.write_text(
        credentials.to_json(),
        encoding="utf-8"
    )


def get_credentials():

    if not TOKEN_FILE.exists():
        return None

    try:
        credentials = Credentials.from_authorized_user_file(
            str(TOKEN_FILE),
            SCOPES
        )

        if credentials.expired and credentials.refresh_token:

            credentials.refresh(Request())

            save_credentials(credentials)

        if credentials.valid:
            return credentials

    except (RefreshError, ValueError):
        return None

    return None


def get_gmail_service():

    credentials = get_credentials()

    if credentials is None:
        return None

    return build(
        "gmail",
        "v1",
        credentials=credentials,
        cache_discovery=False
    )


def get_gmail_profile():

    service = get_gmail_service()

    if service is None:
        return None

    profile = service.users().getProfile(
        userId="me"
    ).execute()

    return profile


def disconnect_gmail():

    if TOKEN_FILE.exists():
        TOKEN_FILE.unlink()

def decode_email_data(data):

    if not data:
        return ""

    data += "=" * (-len(data) % 4)

    return base64.urlsafe_b64decode(data).decode(
        "utf-8",
        errors="replace"
    )


def extract_email_body(payload):

    plain_parts = []
    html_parts = []

    def collect_parts(part):

        mime_type = part.get("mimeType", "")
        filename = part.get("filename", "")

        if filename:
            return

        data = part.get("body", {}).get("data", "")

        if data:

            decoded = decode_email_data(data)

            if mime_type == "text/plain":
                plain_parts.append(decoded)

            elif mime_type == "text/html":
                html_parts.append(decoded)

        for child in part.get("parts", []):
            collect_parts(child)

    collect_parts(payload)

    if plain_parts:
        return "\n".join(plain_parts)

    if html_parts:
        return re.sub(
            r"<[^>]+>",
            " ",
            "\n".join(html_parts)
        )

    return ""


def fetch_recent_emails(limit=20):

    service = get_gmail_service()

    if service is None:
        raise ValueError("Gmail is not connected")

    response = service.users().messages().list(
        userId="me",
        labelIds=["INBOX"],
        maxResults=limit
    ).execute()

    messages = response.get("messages", [])

    emails = []

    for item in messages:

        message = service.users().messages().get(
            userId="me",
            id=item["id"],
            format="full"
        ).execute()

        payload = message.get("payload", {})

        headers = {
            header["name"].lower(): header["value"]
            for header in payload.get("headers", [])
        }

        body = extract_email_body(payload)

        if not body:
            body = message.get("snippet", "")

        emails.append({
            "id": item["id"],
            "subject": headers.get("subject", ""),
            "sender": headers.get("from", ""),
            "date": headers.get("date", ""),
            "message": body[:100000]
        })

    return emails