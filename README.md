# csv2ceo.app — Autonomous BI Agent

Turn any messy CSV export into an interactive executive dashboard in seconds.

**Live Demo:** [larpethon-devpost.vercel.app](https://larpethon-devpost.vercel.app/) &nbsp;|&nbsp; **Backend API:** `https://larpethon-devpost.onrender.com` &nbsp;|&nbsp; **Hackathon:** Larpethon

---

## Overview

Raw CSV exports are rarely ready for a meeting—duplicate rows, currency symbols stuck inside numeric strings, and missing values usually mean hours of manual cleanup before anyone gets an answer.

**csv2ceo.app** compresses that workflow into a single upload (or one click on **Try Messy Sample CSV**). Its core architectural rule is simple: **let the LLM decide *what* to analyze, and let Python compute *the numbers*.**

---

## Key Features

- **Automated CSV Cleaning & Live Audit Trace** — Deduplicates rows, parses currency strings into numeric values, and imputes missing entries with Pandas while logging every step in a visible **Agent Execution Trace**.
- **AI-Designed Executive Dashboard** — Sends a compact cleaned schema profile (rather than raw rows) to Gemini (`gemini-3.5-flash-lite`) to design KPIs, flag anomalies, draft an executive brief, and return structured chart blueprints.
- **Deterministic Visualizations** — Pandas runs every chart aggregation directly over the cleaned dataset, rendered interactively with Recharts so metrics stay grounded in real rows.
- **Ask the Data (Live Q&A)** — Query the cleaned dataset in plain English, with clickable suggested executive prompts.
- **One-Click Clean Export** — Download the sanitized dataset as `cleaned_data.csv`.
- **Zero-Friction Demo Mode** — Includes a **Try Messy Sample CSV** button so visitors can test the full pipeline without preparing a file.

---

## How It Works

```mermaid
flowchart LR
    A["Messy CSV Upload / Sample"] --> B["1. Pandas Cleaner<br/>Deduplicate, parse currency,<br/>impute nulls + audit trace"]
    B --> C["2. Gemini Architect<br/>Schema profile → KPIs,<br/>brief & chart blueprints"]
    C --> D["3. Deterministic Engine<br/>Pandas aggregations →<br/>Recharts, Q&A & CSV export"]
```

1. **Clean & Profile:** The Flask backend ingests the CSV, normalizes types, deduplicates rows, handles missing values, and records an execution audit trace.
2. **Plan & Narrate:** A compact profile of the cleaned schema is sent to **Gemini (`gemini-3.5-flash-lite`)** via the `google-genai` SDK to generate KPI definitions, anomaly callouts, chart specifications, and an executive brief.
3. **Aggregate & Serve:** **Pandas** executes the aggregations deterministically over the cleaned table and returns structured JSON for Recharts visualizations, live Q&A follow-ups, and clean CSV downloads.

---

## Tech Stack

| Layer | Technologies | Hosting |
| --- | --- | --- |
| **Frontend** | React, Vite, Tailwind CSS (v4), Recharts, Lucide React | Vercel |
| **Backend** | Python (deployed on 3.14), Flask, `flask-cors`, Pandas, Gunicorn | Render |
| **AI / LLM** | Google GenAI SDK (`google-genai`), `gemini-3.5-flash-lite` | Google Gemini API |

---

## Project Structure

```text
Larpethon-Devpost/
├── backend/
│   ├── app.py              # Flask API (/api/analyze, /api/ask), Pandas pipeline & Gemini integration
│   ├── requirements.txt    # Python dependencies
│   └── .env                # Local environment variables (do not commit)
├── frontend/
│   ├── public/             # Static public assets
│   ├── src/
│   │   ├── assets/
│   │   ├── App.css
│   │   ├── App.jsx         # Upload UI, Audit Trace, KPIs, Recharts, Ask the Data & CSV export
│   │   ├── index.css       # Tailwind CSS v4 entry (`@import "tailwindcss";`)
│   │   └── main.jsx
│   ├── .gitignore
│   ├── .oxlintrc.json
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Getting Started (Local Development)

### Prerequisites

- **Python** 3.10+ (production runs on Python 3.14)
- **Node.js** 18+ and **npm**
- A **Google Gemini API key**

### 1. Clone the repository

```bash
git clone [https://github.com/ParthL001/Larpethon-Devpost.git](https://github.com/ParthL001/Larpethon-Devpost.git)
cd Larpethon-Devpost
```

### 2. Run the backend (Flask)

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:

- **Windows (PowerShell):**
  ```powershell
  .\venv\Scripts\Activate.ps1
  ```
- **macOS / Linux:**
  ```bash
  source venv/bin/activate
  ```

Install dependencies and configure your API key:

```bash
pip install -r requirements.txt
```

Create `backend/.env`:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Start the server:

```bash
python app.py
```

By default, local development expects Flask on `http://localhost:5000` (verify the port configured in `backend/app.py`).

### 3. Run the frontend (React + Vite)

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

> **Local API note:** In production, `frontend/src/App.jsx` points `API_URL` directly to `https://larpethon-devpost.onrender.com` so Vercel build-time caching cannot misroute requests. To test against your local Flask backend, temporarily update `API_URL` in `frontend/src/App.jsx` to:
>
> ```javascript
> const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
> ```
>
> Optionally set `VITE_API_URL=http://localhost:5000` in `frontend/.env`.

---

## API Endpoints

| Endpoint | Method | Description |
| --- | --- | --- |
| `/api/analyze` | `POST` | Cleans the uploaded (or sample) CSV with Pandas, calls Gemini for KPIs/brief/chart specs, runs deterministic aggregations, and returns the dashboard payload plus audit trace. |
| `/api/ask` | `POST` | Answers natural-language executive questions about the cleaned dataset using Gemini (`gemini-3.5-flash-lite`). |

---

## Deployment Notes

### Backend — Render
- **Environment Variable:** Set `GEMINI_API_KEY` (no quotes or trailing spaces) under the service's **Environment** tab.
- **Cold Starts:** Render's free tier spins down when idle, so the very first click on **Try Messy Sample CSV** may take ~30–50 seconds while the instance wakes up.
- **Debugging:** Check **Application Logs** (not Request Logs) in Render to view Python tracebacks.

### Frontend — Vercel
- **Styling:** Uses Tailwind CSS v4 via `@import "tailwindcss";` in `frontend/src/index.css`.
- **Environment Variable Type:** If configuring `VITE_API_URL` in Vercel (Project Settings → Environment Variables), add it as **Config** (not **Secret**) without a trailing slash, then trigger a **Redeploy** so Vite bakes the value into the build.

### Gemini Model Note
- Both `/api/analyze` and `/api/ask` use `gemini-3.5-flash-lite` after `gemini-2.5-flash` returned a `404 NOT_FOUND` deprecation error for new users on the Google GenAI API.

---

## Roadmap

- Attach custom `csv2ceo.app` domain and refine cold-start loading feedback
- Return structured JSON errors on backend exceptions instead of default Flask HTML error pages
- Explore the Google GenAI **Interactions API**
- Support Excel (`.xlsx`) uploads, downloadable PDF executive briefs, and multi-file joins
