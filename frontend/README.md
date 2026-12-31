# 🛡️ InboxAegis

### AI-Powered Email Spam Detection and Security System

## 🚀 Live Demo

[![Live Demo](https://img.shields.io/badge/Live%20Demo-InboxAegis-10B981?style=for-the-badge&logo=render&logoColor=white)](https://inboxaegis-web.onrender.com)

- **Frontend:** https://inboxaegis-web.onrender.com
- **Backend API:** https://inboxaegis.onrender.com
- **API Documentation:** https://inboxaegis.onrender.com/docs

> Gmail integration and private detection history are available in the local version only.

**Smart Detection. Stronger Protection.**

InboxAegis is an intelligent email security platform that uses Machine Learning and Natural Language Processing (NLP) to classify emails as spam or legitimate, identify suspicious content, and provide email security analytics.

## Features

- AI-powered email spam detection
- Manual email scanning
- Bulk CSV email classification
- Suspicious keyword detection
- URL extraction
- Gmail integration using Google OAuth 2.0
- Detection history and user feedback
- Interactive analytics dashboard
- Machine learning model comparison
- Confusion matrix visualization
- Responsive dark-themed interface

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS |
| Backend | Python, FastAPI |
| Machine Learning | Scikit-learn, XGBoost |
| NLP | NLTK, TF-IDF |
| Database | SQLite, SQLAlchemy |
| Visualization | Recharts, Matplotlib, Seaborn |
| Authentication | Google OAuth 2.0 |
| Integration | Gmail API |

## Machine Learning Algorithms

- Multinomial Naive Bayes
- Logistic Regression
- Linear Support Vector Machine
- Random Forest
- XGBoost

The currently selected classifier is LinearSVC with TF-IDF feature extraction.

## System Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[FastAPI Backend]
    C[Gmail API] --> B
    B --> D[NLP Preprocessing]
    D --> E[TF-IDF Vectorization]
    E --> F[ML Classification]
    F --> G[Spam or Ham]
    G --> H[SQLite Database]
    G --> A
```

## Installation

Clone the repository:

```bash
git clone https://github.com/YOUR_USERNAME/InboxAegis.git
cd InboxAegis
```

Create a Python virtual environment on Windows:

```cmd
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

Start the backend:

```bash
python -m uvicorn backend.main:app --reload --port 8000
```

Start the frontend in a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

## Application URLs

- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- API Documentation: http://localhost:8000/docs

## Gmail Integration

InboxAegis supports Gmail integration through Google OAuth 2.0 with read-only permissions.

To configure Gmail locally:

1. Create a Google Cloud project.
2. Enable the Gmail API.
3. Configure the OAuth consent screen.
4. Create Web Application OAuth credentials.
5. Configure the localhost callback URI.
6. Place credentials.json inside the backend directory.

OAuth credentials and tokens must never be committed to GitHub.

The current Gmail integration is intended for local, single-user development and is not suitable for public multi-user deployment.

## Dataset

The machine learning model was trained using the Enron Spam Dataset.

Dataset source: https://github.com/MWiechmann/enron_spam_data

## Current Limitations

- Predictions may contain false positives and false negatives.
- LinearSVC does not currently provide probability-based confidence scores.
- Repeated Gmail scans may generate duplicate history records.
- Public deployment requires additional authentication and security controls.

## Future Enhancements

- Calibrated prediction confidence
- Modern email dataset integration
- Improved phishing detection
- Real-time spam monitoring
- Multi-user authentication
- Secure cloud database integration
- Duplicate email detection

---

**InboxAegis — Smart Detection. Stronger Protection.**