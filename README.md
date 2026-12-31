# InboxAegis

**InboxAegis – AI-Powered Email Spam Detection and Security System**  
*Smart Detection. Stronger Protection.*

---

## Overview

InboxAegis is a full-stack email security application powered by FastAPI, React, Tailwind CSS, SQLite, and scikit-learn. It detects spam and legitimate (ham) emails using an NLP + TF-IDF machine learning pipeline trained on the Enron email spam dataset.

## Key Features

- **Email Scanner** — Analyze individual emails with Spam/Ham classification, prediction confidence, suspicious keyword detection, and URL extraction.
- **Bulk CSV Email Scanner** — Upload CSV files (up to 5 MB / 1,000 emails) for batch classification.
- **Dashboard & Analytics** — Track total scanned emails, spam/ham counts, spam distribution pie chart, daily detection trends, and active model metrics.
- **Detection History & Feedback** — Search, filter, review, delete, and submit user feedback (`SPAM` / `HAM`) on past detections stored in SQLite.
- **Model Performance** — View active model metrics, algorithm comparison chart, confusion matrix, and training results.
- **Gmail Integration (Prepared)** — Placeholder page ready for future Google OAuth 2.0 connectivity.

## Project Structure

```text
InboxAegis/
├── backend/              # FastAPI backend API & SQLAlchemy models
│   ├── database.py       # SQLite database configuration (inboxaegis.db)
│   ├── main.py           # FastAPI app, routes, and prediction endpoints
│   ├── ml_service.py     # Model loader, keyword detection, URL extraction
│   ├── models.py         # SQLAlchemy ORM models
│   ├── schemas.py        # Pydantic request/response schemas
│   └── routes/history.py # History, statistics, and feedback endpoints
├── dataset/              # Raw and processed email datasets
├── frontend/             # React + Vite + Tailwind CSS dashboard
├── ml/                   # Preprocessing, training, evaluation, and CLI scripts
├── models/               # Trained model artifact and evaluation CSVs/plots
├── notebooks/            # Exploratory data analysis notebook
├── tests/                # Sample CSV for bulk scanning tests
├── inboxaegis.db         # SQLite database (excluded from Git)
└── requirements.txt      # Python dependencies
```

## Setup & Running Locally

### 1. Backend (FastAPI — Port 8000)

```powershell
# From the project root
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

- API Root: `http://127.0.0.1:8000/`
- Health Check: `http://127.0.0.1:8000/api/health`
- Interactive Docs: `http://127.0.0.1:8000/docs`

### 2. Frontend (React + Vite — Port 5173)

```powershell
cd frontend
npm install
npm run dev
```

- Dashboard UI: `http://localhost:5173`

## Gmail Integration (Future)

The **Gmail Integration** route (`/gmail`) is preserved as a placeholder prepared for future Google OAuth 2.0 integration. Do **not** commit OAuth client secrets, credentials, or access tokens to Git—all sensitive files are excluded in `.gitignore`.

## Renaming the Root Folder from `SpamGuard-AI` to `InboxAegis`

After closing the project in your IDE/workspace, run the following commands in Windows Command Prompt (`cmd.exe`) to rename the folder and recreate the Python virtual environment cleanly:

```cmd
cd /d C:\Users\MANJU\Downloads
ren SpamGuard-AI InboxAegis
cd InboxAegis
rmdir /s /q venv
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```
