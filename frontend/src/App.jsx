import { useState } from "react";
import {
  ResponsiveContainer, BarChart, Bar, LineChart, Line, AreaChart, Area,
  XAxis, YAxis, Tooltip, CartesianGrid
} from "recharts";
import {
  Upload, Sparkles, CheckCircle2, AlertTriangle, Database,
  Send, Download, MessageSquare
} from "lucide-react";

const SAMPLE_CSV = `Region,Category,Revenue,Units,Month
North,SaaS,$12400,40,Jan
North,SaaS,$12400,40,Jan
South,Hardware,$8200,15,Jan
East,SaaS,,28,Feb
West,Services,$15900,12,Feb
North,Hardware,$9400,18,Mar
South,SaaS,$18700,62,Mar
East,Services,$11200,9,Apr
West,SaaS,$24500,81,Apr`;

export default function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [question, setQuestion] = useState("");
  const [qaLoading, setQaLoading] = useState(false);
  const [qaHistory, setQaHistory] = useState([]);

  const API_URL = "https://larpethon-devpost.onrender.com";

  const parseResponse = async (res, fallbackError) => {
    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      // Non-JSON response (e.g., HTML error page from cold start or proxy)
    }
    if (!res.ok) {
      throw new Error(json?.error || `${fallbackError} (HTTP ${res.status}). Please try again.`);
    }
    if (!json) {
      throw new Error("Server returned an unexpected non-JSON response. Please try again.");
    }
    return json;
  };

  const uploadFile = async (file) => {
    setLoading(true);
    setError("");
    setQaHistory([]);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`${API_URL}/api/analyze`, { method: "POST", body: formData });
      const json = await parseResponse(res, "Analysis failed");
      setData(json);
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Could not reach the backend API (it may be restarting or temporarily unavailable). Please try again in a few seconds."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSample = () => {
    const blob = new Blob([SAMPLE_CSV], { type: "text/csv" });
    uploadFile(new File([blob], "messy_sales.csv", { type: "text/csv" }));
  };

  const handleAsk = async (qText) => {
    const q = (qText || question).trim();
    if (!q || !data?.session_id) return;
    setQaLoading(true);
    setQuestion("");

    try {
      const res = await fetch(`${API_URL}/api/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: data.session_id, question: q }),
      });
      const json = await parseResponse(res, "Query failed");
      setQaHistory((prev) => [{ question: q, ...json }, ...prev]);
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Could not reach the backend API (it may be restarting or temporarily unavailable). Please try again in a few seconds."
          : err.message
      );
    } finally {
      setQaLoading(false);
    }
  };

  const renderChart = (chart) => {
    const common = { data: chart.data, margin: { top: 10, right: 16, left: 0, bottom: 0 } };
    const ChartComp = chart.type === "line" ? LineChart : chart.type === "area" ? AreaChart : BarChart;

    return (
      <ResponsiveContainer width="100%" height={240}>
        <ChartComp {...common}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey={chart.xKey} stroke="#94a3b8" fontSize={12} />
          <YAxis stroke="#94a3b8" fontSize={12} />
          <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #334155", borderRadius: 8 }} />
          {chart.type === "line" && <Line type="monotone" dataKey={chart.yKey} stroke="#38bdf8" strokeWidth={2.5} />}
          {chart.type === "area" && <Area type="monotone" dataKey={chart.yKey} stroke="#818cf8" fill="#818cf8" fillOpacity={0.25} />}
          {chart.type === "bar" && <Bar dataKey={chart.yKey} fill="#22d3ee" radius={[6, 6, 0, 0]} />}
        </ChartComp>
      </ResponsiveContainer>
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 font-sans">
      <header className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4 mb-6">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-6 h-6 text-cyan-400" />
          <h1 className="text-xl font-bold tracking-tight">csv2ceo<span className="text-cyan-400">.app</span></h1>
          <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full">Autonomous BI Agent</span>
        </div>

        <div className="flex items-center gap-3">
          {data?.session_id && (
            <a
              href={`${API_URL}/api/download/${data.session_id}`}
              className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium bg-emerald-950/70 hover:bg-emerald-900/70 text-emerald-300 rounded-lg border border-emerald-800"
            >
              <Download className="w-4 h-4" />
              Clean CSV
            </a>
          )}

          <button
            onClick={handleSample}
            disabled={loading}
            className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 cursor-pointer"
          >
            <Database className="w-4 h-4 text-cyan-400" />
            Try Messy Sample CSV
          </button>

          <label className="flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-lg cursor-pointer">
            <Upload className="w-4 h-4" />
            {loading ? "Agent Running..." : "Upload CSV"}
            <input type="file" accept=".csv" className="hidden" onChange={(e) => e.target.files[0] && uploadFile(e.target.files[0])} />
          </label>
        </div>
      </header>

      <main className="max-w-7xl mx-auto">
        {error && <div className="p-4 mb-6 bg-red-950/60 border border-red-800 text-red-200 rounded-xl text-sm">{error}</div>}

        {!data && !loading && (
          <div className="border-2 border-dashed border-slate-800 rounded-2xl p-16 text-center bg-slate-900/40">
            <p className="text-lg font-medium text-slate-200 mb-2">Drop any messy CSV to generate an executive dashboard</p>
            <p className="text-sm text-slate-400">Auto-cleans duplicates, currency strings, and nulls → designs KPIs & charts → lets you query the data live.</p>
          </div>
        )}

        {loading && (
          <div className="p-16 text-center text-cyan-400 animate-pulse font-medium">
            Running 3-step Agentic Pipeline (Profile → Architect → Aggregate)...
          </div>
        )}

        {data && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
            <aside className="lg:col-span-1 space-y-4">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Agent Execution Trace</h2>
                <div className="space-y-3">
                  {data.trace.map((t, i) => (
                    <div key={i} className="text-xs border-l-2 border-cyan-500 pl-3">
                      <div className="flex items-center gap-1.5 font-semibold text-slate-200">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> {t.step}
                      </div>
                      <ul className="mt-1 space-y-1 text-slate-400">
                        {t.details.map((d, j) => <li key={j}>• {d}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-amber-400 mb-2 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" /> Key Findings
                </h2>
                <ul className="space-y-2 text-xs text-slate-300">
                  {data.anomalies.map((a, i) => <li key={i}>• {a}</li>)}
                </ul>
              </div>
            </aside>

            <section className="lg:col-span-3 space-y-5">
              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 text-sm text-slate-200">
                <span className="text-cyan-400 font-semibold mr-2">Executive Brief:</span>
                {data.executive_summary}
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {data.kpis.map((kpi, i) => (
                  <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                    <div className="text-xs text-slate-400">{kpi.label}</div>
                    <div className="text-2xl font-bold text-white mt-1">{kpi.value}</div>
                    <div className="text-xs text-emerald-400 mt-1">{kpi.delta}</div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {data.charts.map((chart, i) => (
                  <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                    <h3 className="text-sm font-semibold text-slate-200 mb-3">{chart.title}</h3>
                    {renderChart(chart)}
                  </div>
                ))}
              </div>

              {/* Live Ask the Data Bar */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
                <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-cyan-400" /> Ask the Data
                </h3>

                {data.suggested_questions?.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {data.suggested_questions.map((sq, i) => (
                      <button
                        key={i}
                        onClick={() => handleAsk(sq)}
                        disabled={qaLoading}
                        className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 cursor-pointer"
                      >
                        {sq}
                      </button>
                    ))}
                  </div>
                )}

                <form onSubmit={(e) => { e.preventDefault(); handleAsk(); }} className="flex gap-2">
                  <input
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Ask anything about your cleaned dataset (e.g., Which region has the highest average revenue?)"
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
                  />
                  <button
                    type="submit"
                    disabled={qaLoading}
                    className="flex items-center gap-1.5 px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm rounded-lg cursor-pointer"
                  >
                    <Send className="w-4 h-4" /> {qaLoading ? "..." : "Ask"}
                  </button>
                </form>

                {qaHistory.length > 0 && (
                  <div className="space-y-3 pt-2">
                    {qaHistory.map((item, i) => (
                      <div key={i} className="bg-slate-950 border border-slate-800 rounded-lg p-3.5 text-sm space-y-1">
                        <div className="text-xs text-slate-400 font-medium">Q: {item.question}</div>
                        {item.highlight_metric && (
                          <div className="text-base font-bold text-cyan-400">{item.highlight_metric}</div>
                        )}
                        <div className="text-slate-200">{item.answer}</div>
                        <div className="text-xs text-slate-500 italic">{item.reasoning}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}