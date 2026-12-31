import secrets
import time
from fastapi import Depends, Query
from sqlalchemy.orm import Session
from backend.gmail_service import fetch_recent_emails
from backend.ml_service import analyze_email
from backend.database import get_db
from backend.models import DetectionHistory
from fastapi import APIRouter, Request, HTTPException
from fastapi.responses import RedirectResponse
from googleapiclient.errors import HttpError

from backend.gmail_service import (
    create_oauth_flow,
    save_credentials,
    get_gmail_profile,
    disconnect_gmail
)


router = APIRouter(
    prefix="/api/gmail",
    tags=["Gmail Integration"]
)

FRONTEND_URL = "http://localhost:5173"

oauth_states = {}

STATE_EXPIRY = 600


@router.get("/connect")
def connect_gmail():

    try:
        flow = create_oauth_flow()

        authorization_url, state = flow.authorization_url(
            access_type="offline",
            prompt="consent"
        )

        now = time.time()

        for key in list(oauth_states):
            if oauth_states[key]["expires"] < now:
                oauth_states.pop(key, None)

        browser_token = secrets.token_urlsafe(32)

        oauth_states[state] = {
            "expires": now + STATE_EXPIRY,
            "browser_token": browser_token,
            "code_verifier": flow.code_verifier
        }

        response = RedirectResponse(
            url=authorization_url
        )

        response.set_cookie(
            key="gmail_oauth_session",
            value=browser_token,
            httponly=True,
            samesite="lax",
            max_age=STATE_EXPIRY,
            secure=False
        )

        return response

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to initialize Gmail authentication"
        )


@router.get("/callback")
def gmail_callback(request: Request):

    state = request.query_params.get("state")

    browser_token = request.cookies.get(
        "gmail_oauth_session"
    )

    saved_state = oauth_states.pop(state, None)

    if (
        not saved_state
        or saved_state["expires"] < time.time()
        or not browser_token
        or not secrets.compare_digest(
            browser_token,
            saved_state["browser_token"]
        )
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired OAuth session"
        )

    try:
        flow = create_oauth_flow(state=state)
        flow.code_verifier = saved_state["code_verifier"]
        flow.fetch_token(
            authorization_response=str(request.url)
        )
        save_credentials(flow.credentials)
        response = RedirectResponse(
            url=f"{FRONTEND_URL}/gmail?connected=true"
        )
    except Exception as error:
        print("Gmail OAuth error type:", type(error).__name__)

        response = RedirectResponse(
            url=f"{FRONTEND_URL}/gmail?error=oauth_failed"
    )
    response.delete_cookie("gmail_oauth_session")
    return response

@router.get("/status")
def gmail_status():
    try:
        profile = get_gmail_profile()
        if profile is None:
            return {
                "connected": False,
                "email": None
            }
        return {
            "connected": True,
            "email": profile.get("emailAddress"),
            "total_messages": profile.get("messagesTotal")
        }
    except HttpError as error:
        if error.resp.status == 401:
            return {
                "connected": False,
                "email": None
            }
        raise HTTPException(
            status_code=502,
            detail="Unable to retrieve Gmail profile"
        )

@router.post("/disconnect")
def disconnect(request: Request):
    if request.headers.get("origin") != FRONTEND_URL:
        raise HTTPException(
            status_code=403,
            detail="Invalid request origin"
        )
    disconnect_gmail()
    return {
        "connected": False,
        "message": "Gmail disconnected successfully"
    }

@router.post("/scan")
def scan_gmail(
    request: Request,
    limit: int = Query(default=20, ge=1, le=50),
    db: Session = Depends(get_db)
):

    if request.headers.get("origin") != FRONTEND_URL:
        raise HTTPException(
            status_code=403,
            detail="Invalid request origin"
        )

    try:

        emails = fetch_recent_emails(limit)

        results = []
        skipped_count = 0

        for email in emails:

            try:

                prediction = analyze_email(
                    email["subject"],
                    email["message"]
                )

            except ValueError:

                skipped_count += 1
                continue

            record = DetectionHistory(
                subject=email["subject"],
                prediction=prediction["prediction"],
                confidence=prediction["confidence"],
                model_name=prediction["model_name"],
                source="gmail"
            )

            db.add(record)

            results.append({
                "id": email["id"],
                "subject": email["subject"],
                "sender": email["sender"],
                "date": email["date"],
                **prediction
            })

        db.commit()

        spam_count = sum(
            1 for item in results
            if item["prediction"] == "SPAM"
        )

        ham_count = len(results) - spam_count

        return {
            "total_emails": len(results),
            "spam_count": spam_count,
            "ham_count": ham_count,
            "skipped_count": skipped_count,
            "results": results
        }

    except ValueError:

        db.rollback()

        raise HTTPException(
            status_code=400,
            detail="Gmail is not connected"
        )

    except HttpError:

        db.rollback()

        raise HTTPException(
            status_code=502,
            detail="Unable to retrieve Gmail messages"
        )

    except Exception:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Gmail scanning failed"
        )