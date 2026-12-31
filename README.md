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

## How
