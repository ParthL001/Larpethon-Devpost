import io
import json
import os
import uuid
import pandas as pd
from flask import Flask, request, jsonify, Response
from flask_cors import CORS
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()
app = Flask(__name__)
CORS(app)

client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY"))

# In-memory session store for active datasets (keeps last 20 sessions)
SESSIONS = {}

def clean_dataframe(df: pd.DataFrame):
    """Step 1: Deterministic Profiler & Cleaner with audit log."""
    logs = []
    initial_rows = len(df)
    df.columns = [c.strip() for c in df.columns]

    dupes = int(df.duplicated().sum())
    if dupes > 0:
        df = df.drop_duplicates()
        logs.append(f"Removed {dupes} duplicate rows.")

    for col in df.select_dtypes(include=["object"]).columns:
        cleaned = df[col].astype(str).str.replace(r"[$,%]", "", regex=True).str.strip()
        converted = pd.to_numeric(cleaned, errors="coerce")
        if converted.notna().mean() > 0.7:
            df[col] = converted
            logs.append(f"Parsed currency/numeric strings in '{col}'.")

    for col in df.columns:
        nulls = int(df[col].isna().sum())
        if nulls > 0:
            if pd.api.types.is_numeric_dtype(df[col]):
                median_val = df[col].median()
                df[col] = df[col].fillna(median_val)
                logs.append(f"Imputed {nulls} missing values in '{col}' with median ({median_val:.2f}).")
            else:
                df[col] = df[col].fillna("Unknown")
                logs.append(f"Filled {nulls} missing values in '{col}' with 'Unknown'.")

    if not logs:
        logs.append("Dataset was already clean—no anomalies detected.")

    return df, logs, initial_rows

@app.route("/api/analyze", methods=["POST"])
def analyze_csv():
    if "file" not in request.files:
        return jsonify({"error": "No CSV file uploaded"}), 400

    file = request.files["file"]
    try:
        raw_df = pd.read_csv(io.StringIO(file.read().decode("utf-8", errors="ignore")))
    except Exception as e:
        return jsonify({"error": f"Failed to parse CSV: {str(e)}"}), 400

    df, cleaning_logs, initial_rows = clean_dataframe(raw_df)
    numeric_cols = df.select_dtypes(include="number").columns.tolist()
    cat_cols = df.select_dtypes(exclude="number").columns.tolist()

    session_id = str(uuid.uuid4())[:8]
    if len(SESSIONS) >= 20:
        SESSIONS.pop(next(iter(SESSIONS)))
    SESSIONS[session_id] = df

    profile = {
        "rows": len(df),
        "columns": list(df.columns),
        "numeric_columns": numeric_cols,
        "categorical_columns": cat_cols,
        "sample_rows": df.head(5).to_dict(orient="records"),
        "summary_stats": df.describe(include="all").fillna("").to_dict(),
    }

    prompt = f"""
    You are an autonomous BI Architect. Given this dataset profile, return a JSON object with:
    1. "executive_summary": 2 crisp sentences summarizing the dataset's key takeaway.
    2. "kpis": array of 3-4 objects: {{"label": str, "value": str, "delta": str}}
    3. "charts": array of 2-3 objects: {{
         "title": str,
         "type": "bar" | "line" | "area",
         "x_col": str (exact column name from {list(df.columns)}),
         "y_col": str (exact numeric column from {numeric_cols}),
         "agg": "sum" | "mean" | "count"
       }}
    4. "anomalies": array of 2-3 short bullet strings highlighting risks or opportunities.
    5. "suggested_questions": array of 3 short follow-up questions a CEO would ask about this data.

    Dataset Profile:
    {json.dumps(profile, default=str)[:6000]}
    """

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt,
        config=types.GenerateContentConfig(response_mime_type="application/json"),
    )
    blueprint = json.loads(response.text)

    rendered_charts = []
    for chart in blueprint.get("charts", []):
        x_col, y_col, agg = chart.get("x_col"), chart.get("y_col"), chart.get("agg", "sum")
        if x_col in df.columns and y_col in df.columns:
            grouped = df.groupby(x_col, as_index=False)[y_col].agg(agg).head(12)
            grouped[y_col] = grouped[y_col].round(2)
            rendered_charts.append({
                "title": chart["title"],
                "type": chart.get("type", "bar"),
                "xKey": x_col,
                "yKey": y_col,
                "data": grouped.to_dict(orient="records"),
            })

    return jsonify({
        "session_id": session_id,
        "trace": [
            {"step": "1. Profiler & Cleaner", "status": "done", "details": cleaning_logs},
            {"step": "2. BI Architect Agent", "status": "done", "details": [f"Designed {len(rendered_charts)} charts & {len(blueprint.get('kpis', []))} KPIs."]},
            {"step": "3. Pandas Execution Engine", "status": "done", "details": [f"Aggregated {len(df)} clean rows (from {initial_rows} raw)."]},
        ],
        "executive_summary": blueprint.get("executive_summary", ""),
        "kpis": blueprint.get("kpis", []),
        "anomalies": blueprint.get("anomalies", []),
        "suggested_questions": blueprint.get("suggested_questions", []),
        "charts": rendered_charts,
    })

@app.route("/api/ask", methods=["POST"])
def ask_data():
    body = request.get_json() or {}
    session_id = body.get("session_id")
    question = body.get("question", "").strip()

    if not session_id or session_id not in SESSIONS:
        return jsonify({"error": "Session expired. Please re-upload your CSV."}), 404
    if not question:
        return jsonify({"error": "Please enter a question."}), 400

    df = SESSIONS[session_id]
    context = {
        "columns": list(df.columns),
        "row_count": len(df),
        "summary_stats": df.describe(include="all").fillna("").to_dict(),
        "data_preview": df.head(100).to_dict(orient="records"),
    }

    prompt = f"""
    You are an executive data analyst. Answer the user's question accurately using ONLY the provided dataset.
    Return strict JSON:
    {{
      "answer": "Clear, concise 2-3 sentence answer with exact numbers.",
      "highlight_metric": "Short headline number or entity (e.g., '$24,500 — West Region')",
      "reasoning": "1 short sentence explaining which columns/aggregations were used."
    }}

    Question: {question}
    Dataset: {json.dumps(context, default=str)[:12000]}
    """

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt,
        config=types.GenerateContentConfig(response_mime_type="application/json"),
    )
    return jsonify(json.loads(response.text))

@app.route("/api/download/<session_id>", methods=["GET"])
def download_clean_csv(session_id):
    if session_id not in SESSIONS:
        return jsonify({"error": "Session not found"}), 404
    csv_data = SESSIONS[session_id].to_csv(index=False)
    return Response(
        csv_data,
        mimetype="text/csv",
        headers={"Content-Disposition": "attachment; filename=cleaned_data.csv"},
    )

if __name__ == "__main__":
    app.run(debug=True, port=5000)