import { useEffect, useMemo, useRef, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  Upload,
  Download,
  FileSpreadsheet,
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Maximize2,
  X,
  Table2,
  BarChart3,
  Send,
  AlertCircle,
  Eye,
  RotateCcw,
} from "lucide-react";

const API_URL = "https://larpethon-devpost.onrender.com";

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

const CHART_COLORS = [
  { stroke: "#1b4332", fill: "#1b4332", soft: "#2d6a4f" },
  { stroke: "#b8502c", fill: "#b8502c", soft: "#d4724e" },
  { stroke: "#2b5b84", fill: "#2b5b84", soft: "#4a7da8" },
];

const PIPELINE_STEPS = [
  { label: "Profiling & cleaning", detail: "Deduplicating rows, parsing currency strings, and filling missing values" },
  { label: "Designing dashboard", detail: "Selecting relevant KPIs, chart views, and follow-up questions" },
  { label: "Aggregating dataset", detail: "Computing grouped metrics and preparing interactive visuals" },
];

function BrandMark() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 22 22"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="2" y="12" width="4.5" height="8" rx="1.5" fill="#1b4332" fillOpacity="0.45" />
      <rect x="8.75" y="7" width="4.5" height="13" rx="1.5" fill="#1b4332" fillOpacity="0.75" />
      <rect x="15.5" y="2" width="4.5" height="18" rx="1.5" fill="#1b4332" />
    </svg>
  );
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const entry = payload[0];
  const val = typeof entry.value === "number" ? entry.value.toLocaleString() : entry.value;
  return (
    <div
      className="rounded-lg px-3 py-2 text-xs"
      style={{
        backgroundColor: "#ffffff",
        border: "1px solid #e6e3dc",
        boxShadow: "0 10px 26px -8px rgba(22, 22, 20, 0.16)",
      }}
    >
      <div className="font-medium text-[#5e5c56] mb-0.5">{label}</div>
      <div className="flex items-center gap-2 font-mono-data font-semibold text-[#161614] text-sm">
        <span
          className="w-2 h-2 rounded-full"
          style={{ backgroundColor: entry.color || "#1b4332" }}
        />
        <span>{val}</span>
      </div>
    </div>
  );
}

function ChartFigure({ chart, type, colorIndex = 0, height = 250 }) {
  const palette = CHART_COLORS[colorIndex % CHART_COLORS.length];
  const gradId = `area-grad-${colorIndex}-${chart.xKey}-${chart.yKey}`.replace(/[^a-zA-Z0-9_-]/g, "");
  const commonProps = {
    data: chart.data,
    margin: { top: 10, right: 14, left: -8, bottom: 2 },
  };

  return (
    <ResponsiveContainer width="100%" height={height}>
      {type === "line" ? (
        <LineChart {...commonProps}>
          <CartesianGrid strokeDasharray="3 3" stroke="#ece9e2" vertical={false} />
          <XAxis
            dataKey={chart.xKey}
            stroke="#8c8980"
            fontSize={12}
            tickLine={false}
            axisLine={{ stroke: "#e6e3dc" }}
          />
          <YAxis
            stroke="#8c8980"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => (Math.abs(v) >= 1000 ? `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : v)}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: "#cfc9bd", strokeDasharray: "3 3" }} />
          <Line
            type="monotone"
            dataKey={chart.yKey}
            stroke={palette.stroke}
            strokeWidth={2.5}
            dot={{ r: 3.5, fill: "#ffffff", stroke: palette.stroke, strokeWidth: 2 }}
            activeDot={{ r: 5.5, fill: palette.stroke, stroke: "#ffffff", strokeWidth: 2 }}
          />
        </LineChart>
      ) : type === "area" ? (
        <AreaChart {...commonProps}>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={palette.fill} stopOpacity={0.22} />
              <stop offset="100%" stopColor={palette.fill} stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#ece9e2" vertical={false} />
          <XAxis
            dataKey={chart.xKey}
            stroke="#8c8980"
            fontSize={12}
            tickLine={false}
            axisLine={{ stroke: "#e6e3dc" }}
          />
          <YAxis
            stroke="#8c8980"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => (Math.abs(v) >= 1000 ? `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : v)}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: "#cfc9bd", strokeDasharray: "3 3" }} />
          <Area
            type="monotone"
            dataKey={chart.yKey}
            stroke={palette.stroke}
            strokeWidth={2.25}
            fill={`url(#${gradId})`}
            activeDot={{ r: 5, fill: palette.stroke, stroke: "#ffffff", strokeWidth: 2 }}
          />
        </AreaChart>
      ) : (
        <BarChart {...commonProps}>
          <CartesianGrid strokeDasharray="3 3" stroke="#ece9e2" vertical={false} />
          <XAxis
            dataKey={chart.xKey}
            stroke="#8c8980"
            fontSize={12}
            tickLine={false}
            axisLine={{ stroke: "#e6e3dc" }}
          />
          <YAxis
            stroke="#8c8980"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => (Math.abs(v) >= 1000 ? `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : v)}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(27, 67, 50, 0.045)" }} />
          <Bar dataKey={chart.yKey} fill={palette.fill} radius={[6, 6, 0, 0]} maxBarSize={56} />
        </BarChart>
      )}
    </ResponsiveContainer>
  );
}

function RevealSection({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === "undefined");

  useEffect(() => {
    if (visible) return;
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div
      ref={ref}
      className={`reveal ${visible ? "is-visible" : ""} ${className}`}
      style={{ "--reveal-delay": `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function parseSampleRows(csvText) {
  const lines = csvText.trim().split("\n");
  const headers = lines[0].split(",");
  const seen = new Set();
  const rows = lines.slice(1).map((line) => {
    const cells = line.split(",");
    const isDuplicate = seen.has(line);
    seen.add(line);
    return { cells, isDuplicate };
  });
  return { headers, rows };
}

async function parseResponse(res, fallbackError) {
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
}

export default function App() {
  const [data, setData] = useState(null);
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState(0);
  const [error, setError] = useState("");
  const [question, setQuestion] = useState("");
  const [qaLoading, setQaLoading] = useState(false);
  const [qaHistory, setQaHistory] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [chartTypes, setChartTypes] = useState({});
  const [openTrace, setOpenTrace] = useState({ 0: true });
  const [sampleModalOpen, setSampleModalOpen] = useState(false);
  const [expandedChart, setExpandedChart] = useState(null);
  const [expandedView, setExpandedView] = useState("chart");
  const [toast, setToast] = useState(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const fileInputRef = useRef(null);
  const toastTimerRef = useRef(null);

  const samplePreview = useMemo(() => parseSampleRows(SAMPLE_CSV), []);

  const showToast = (message) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  };

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 8);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(max > 0 ? Math.min(1, y / max) : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!loading) return;
    const t1 = setTimeout(() => setLoadingStage(1), 900);
    const t2 = setTimeout(() => setLoadingStage(2), 2100);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [loading]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setSampleModalOpen(false);
        setExpandedChart(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const copyText = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(label);
    } catch {
      showToast("Could not copy to clipboard");
    }
  };

  const uploadFile = async (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".csv") && file.type && !file.type.includes("csv")) {
      setError("Please upload a .csv file.");
      return;
    }
    setLoadingStage(0);
    setLoading(true);
    setError("");
    setQaHistory([]);
    setFileName(file.name);
    setSampleModalOpen(false);
    setExpandedChart(null);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`${API_URL}/api/analyze`, { method: "POST", body: formData });
      const json = await parseResponse(res, "Analysis failed");
      setData(json);
      const initialTypes = {};
      (json.charts || []).forEach((chart, idx) => {
        initialTypes[idx] = chart.type || "bar";
      });
      setChartTypes(initialTypes);
      setOpenTrace({ 0: true });
      window.scrollTo({ top: 0, behavior: "smooth" });
      showToast(`Dashboard ready for ${file.name}`);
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
    setError("");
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

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) uploadFile(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) uploadFile(file);
  };

  const handleReset = () => {
    setData(null);
    setError("");
    setQaHistory([]);
    setFileName("");
    setExpandedChart(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openChartModal = (chart, index) => {
    setExpandedChart({ chart, index });
    setExpandedView("chart");
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Scroll progress indicator */}
      <div
        className="scroll-progress w-full"
        style={{ transform: `scaleX(${scrollProgress})` }}
      />

      {/* Sticky Header */}
      <header className={`site-header sticky top-0 z-40 ${isScrolled ? "is-scrolled" : ""}`}>
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-2.5 cursor-pointer group focus:outline-none"
          >
            <BrandMark />
            <span className="text-[17px] font-semibold tracking-tight text-[#161614]">
              csv2ceo
            </span>
            <span className="hidden sm:inline-block text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#f3f1eb] text-[#5e5c56] border border-[#e6e3dc]">
              Beta
            </span>
          </button>

          {data && (
            <nav className="hidden md:flex items-center gap-1 text-sm text-[#5e5c56]">
              <a href="#brief" className="btn-ghost px-3 py-1.5 text-[13px] font-medium">
                Brief
              </a>
              <a href="#charts" className="btn-ghost px-3 py-1.5 text-[13px] font-medium">
                Charts
              </a>
              <a href="#ask" className="btn-ghost px-3 py-1.5 text-[13px] font-medium">
                Ask
              </a>
              <a href="#trace" className="btn-ghost px-3 py-1.5 text-[13px] font-medium">
                Trace
              </a>
            </nav>
          )}

          <div className="flex items-center gap-2.5">
            {data?.session_id && (
              <a
                href={`${API_URL}/api/download/${data.session_id}`}
                className="btn-secondary btn-icon-down px-3.5 py-2 text-[13px]"
              >
                <Download className="w-3.5 h-3.5 nudge-down text-[#1b4332]" />
                <span className="hidden sm:inline">Clean CSV</span>
              </a>
            )}

            {data && (
              <button
                type="button"
                onClick={handleReset}
                className="btn-ghost px-2.5 py-2 text-[13px] hidden sm:inline-flex"
                title="Start over"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={loading}
              className="btn-primary btn-icon-up px-4 py-2 text-[13px]"
            >
              <Upload className="w-3.5 h-3.5 nudge-up" />
              <span>{loading ? "Analyzing…" : "Upload CSV"}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 pt-8 pb-20">
        {/* Dismissible error alert */}
        {error && (
          <div
            role="alert"
            className="animate-enter mb-6 flex items-start justify-between gap-3 rounded-xl px-4 py-3.5 text-sm"
            style={{
              backgroundColor: "var(--danger-bg)",
              border: "1px solid var(--danger-border)",
              color: "var(--danger)",
            }}
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss error"
              className="p-0.5 rounded hover:bg-[#f7dfdf] cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* LANDING VIEW */}
        {!data && !loading && (
          <div className="space-y-16">
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center pt-4 sm:pt-10">
              <div className="lg:col-span-7 space-y-6 animate-enter">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-[#1b4332] bg-[#edf4f0] border border-[#cfe1d5] px-3 py-1 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1b4332]" />
                  Instant CSV profiling &amp; reporting
                </div>

                <h1 className="font-serif-display text-5xl sm:text-6xl leading-[1.03] text-[#161614]">
                  Turn messy spreadsheets into{" "}
                  <span className="italic text-[#1b4332]">clear answers</span>.
                </h1>

                <p className="text-[16px] leading-relaxed text-[#5e5c56] max-w-xl">
                  Upload any raw CSV. We remove duplicates, parse currency columns,
                  fill missing values, build interactive charts, and let you ask
                  follow-up questions in plain English.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="btn-primary btn-icon-right px-5 py-3 text-sm"
                  >
                    <span>Upload your CSV</span>
                    <ArrowRight className="w-4 h-4 nudge-right" />
                  </button>

                  <button
                    type="button"
                    onClick={handleSample}
                    className="btn-secondary px-5 py-3 text-sm"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-[#1b4332]" />
                    <span>Run sample dataset</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSampleModalOpen(true)}
                    className="btn-ghost px-3 py-2.5 text-sm font-medium"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Preview sample</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-[#8c8980]">
                  <span>Handles duplicates &amp; nulls</span>
                  <span className="hidden sm:inline text-[#cfc9bd]">•</span>
                  <span>Parses $ and % columns</span>
                  <span className="hidden sm:inline text-[#cfc9bd]">•</span>
                  <span>Exports cleaned CSV</span>
                </div>
              </div>

              {/* Interactive Drag & Drop Zone */}
              <div
                className="lg:col-span-5 animate-enter"
                style={{ "--enter-delay": "90ms" }}
              >
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className={`dropzone p-8 sm:p-10 text-center cursor-pointer ${
                    isDragging ? "is-dragging" : ""
                  }`}
                >
                  <div className="dropzone-icon w-12 h-12 rounded-xl bg-[#f3f1eb] text-[#1b4332] flex items-center justify-center mx-auto mb-5">
                    <Upload className="w-5 h-5" />
                  </div>
                  <p className="text-[15px] font-semibold text-[#161614]">
                    {isDragging ? "Release to analyze file" : "Drop your CSV here"}
                  </p>
                  <p className="text-xs text-[#5e5c56] mt-1.5 mb-5">
                    or click to browse from your computer
                  </p>
                  <div className="inline-flex items-center gap-2 text-[11px] font-mono-data text-[#8c8980] bg-[#f3f1eb] px-3 py-1.5 rounded-lg border border-[#e6e3dc]">
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>sales_q4.csv · UTF-8</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Clean editorial 3-step breakdown with scroll reveal */}
            <RevealSection>
              <section className="border-t border-[#e6e3dc] pt-12">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-[#8c8980]">
                      How it works
                    </p>
                    <h2 className="font-serif-display text-3xl text-[#161614] mt-1">
                      Three steps from raw rows to board-ready notes
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {[
                    {
                      num: "01",
                      title: "Clean & profile",
                      desc: "Strips duplicate entries, converts currency and percentage strings into numbers, and imputes missing values with an audit log.",
                    },
                    {
                      num: "02",
                      title: "Build visuals",
                      desc: "Selects meaningful KPIs and grouped comparisons, then renders switchable bar, line, and area charts with exact underlying tables.",
                    },
                    {
                      num: "03",
                      title: "Ask & export",
                      desc: "Query your cleaned dataset in natural language for headline figures and download the sanitized CSV whenever you are done.",
                    },
                  ].map((step, i) => (
                    <RevealSection key={step.num} delay={i * 75}>
                      <div className="card card-interactive p-6 h-full">
                        <div className="font-mono-data text-xs font-semibold text-[#1b4332] mb-4">
                          {step.num}
                        </div>
                        <h3 className="text-[15px] font-semibold text-[#161614] mb-2">
                          {step.title}
                        </h3>
                        <p className="text-[13.5px] leading-relaxed text-[#5e5c56]">
                          {step.desc}
                        </p>
                      </div>
                    </RevealSection>
                  ))}
                </div>
              </section>
            </RevealSection>

            {/* Interactive sample preview teaser */}
            <RevealSection delay={60}>
              <section className="card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-[#b8502c] mb-1">
                    No file handy?
                  </p>
                  <h3 className="text-lg font-semibold text-[#161614]">
                    Try a realistic messy sales sheet
                  </h3>
                  <p className="text-sm text-[#5e5c56] mt-1">
                    Includes a duplicate row, <span className="font-mono-data text-xs bg-[#f3f1eb] px-1.5 py-0.5 rounded">$</span> formatted revenue, and a missing cell so you can watch the cleanup live.
                  </p>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSampleModalOpen(true)}
                    className="btn-secondary px-4 py-2.5 text-sm"
                  >
                    Inspect rows
                  </button>
                  <button
                    type="button"
                    onClick={handleSample}
                    className="btn-primary btn-icon-right px-4 py-2.5 text-sm"
                  >
                    <span>Try sample</span>
                    <ArrowRight className="w-4 h-4 nudge-right" />
                  </button>
                </div>
              </section>
            </RevealSection>
          </div>
        )}

        {/* LOADING VIEW */}
        {loading && (
          <div className="max-w-lg mx-auto py-20 animate-enter">
            <div className="card p-8 space-y-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-[#1b4332] mb-2">
                  <span className="w-2 h-2 rounded-full bg-[#1b4332] status-dot" />
                  <span>Processing {fileName || "dataset"}</span>
                </div>
                <h2 className="font-serif-display text-3xl text-[#161614]">
                  Preparing your report
                </h2>
              </div>

              <div className="h-1.5 w-full rounded-full bg-[#f3f1eb] overflow-hidden">
                <div
                  className="h-full progress-shimmer rounded-full transition-all duration-700"
                  style={{ width: `${Math.min(92, (loadingStage + 1) * 30)}%` }}
                />
              </div>

              <div className="space-y-4">
                {PIPELINE_STEPS.map((step, idx) => {
                  const done = idx < loadingStage;
                  const active = idx === loadingStage;
                  return (
                    <div
                      key={step.label}
                      className={`flex items-start gap-3 transition-opacity duration-300 ${
                        idx > loadingStage ? "opacity-40" : "opacity-100"
                      }`}
                    >
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-xs font-mono-data transition-colors ${
                          done
                            ? "bg-[#1b4332] text-white"
                            : active
                            ? "bg-[#edf4f0] text-[#1b4332] border border-[#1b4332]"
                            : "bg-[#f3f1eb] text-[#8c8980]"
                        }`}
                      >
                        {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-[#161614]">{step.label}</div>
                        <div className="text-xs text-[#5e5c56] mt-0.5">{step.detail}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* DASHBOARD VIEW */}
        {data && !loading && (
          <div className="space-y-8">
            {/* Title bar */}
            <div className="animate-enter flex flex-wrap items-end justify-between gap-4 border-b border-[#e6e3dc] pb-5">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#5e5c56] mb-1">
                  <FileSpreadsheet className="w-3.5 h-3.5 text-[#1b4332]" />
                  <span className="font-mono-data">{fileName || "uploaded_dataset.csv"}</span>
                  <span className="text-[#cfc9bd]">·</span>
                  <span className="font-mono-data">Session {data.session_id}</span>
                </div>
                <h1 className="font-serif-display text-4xl text-[#161614]">
                  Executive overview
                </h1>
              </div>

              <button
                type="button"
                onClick={handleSample}
                className="btn-secondary px-3.5 py-2 text-xs"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#1b4332]" />
                <span>Load sample CSV</span>
              </button>
            </div>

            {/* Executive Brief */}
            <section
              id="brief"
              className="animate-enter card p-6 sm:p-7 scroll-mt-24"
              style={{
                borderLeft: "3px solid #1b4332",
                "--enter-delay": "60ms",
              }}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#1b4332] mb-2">
                    Executive brief
                  </div>
                  <p className="text-[15.5px] leading-relaxed text-[#161614] max-w-4xl">
                    {data.executive_summary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(data.executive_summary, "Executive brief copied")}
                  className="btn-ghost px-2.5 py-1.5 text-xs shrink-0"
                  title="Copy summary"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Copy</span>
                </button>
              </div>
            </section>

            {/* KPI Row */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {(data.kpis || []).map((kpi, i) => (
                <div
                  key={kpi.label + i}
                  className="card card-interactive kpi-card p-5 animate-enter"
                  style={{ "--enter-delay": `${90 + i * 55}ms` }}
                >
                  <div className="text-xs font-medium text-[#5e5c56]">{kpi.label}</div>
                  <div className="font-mono-data text-2xl sm:text-[26px] font-semibold text-[#161614] mt-2 tracking-tight">
                    {kpi.value}
                  </div>
                  {kpi.delta && (
                    <div className="inline-flex items-center mt-2.5 text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#edf4f0] text-[#1b4332]">
                      {kpi.delta}
                    </div>
                  )}
                </div>
              ))}
            </section>

            {/* Charts Section */}
            <section id="charts" className="scroll-mt-24 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8c8980]">
                  Key visuals
                </h2>
                <span className="text-xs text-[#8c8980]">
                  Switch views or expand to inspect raw numbers
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {(data.charts || []).map((chart, i) => {
                  const activeType = chartTypes[i] || chart.type || "bar";
                  const spanWide = data.charts.length % 2 === 1 && i === data.charts.length - 1;
                  return (
                    <RevealSection
                      key={chart.title + i}
                      delay={i * 70}
                      className={spanWide ? "lg:col-span-2" : ""}
                    >
                      <div className="card card-interactive p-5 sm:p-6 h-full">
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                          <div>
                            <h3 className="text-[15px] font-semibold text-[#161614]">
                              {chart.title}
                            </h3>
                            <p className="text-[11px] font-mono-data text-[#8c8980] mt-0.5">
                              {chart.yKey} by {chart.xKey}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <div className="seg-control" role="group" aria-label="Chart type">
                              {["bar", "line", "area"].map((t) => (
                                <button
                                  key={t}
                                  type="button"
                                  onClick={() =>
                                    setChartTypes((prev) => ({ ...prev, [i]: t }))
                                  }
                                  className={`seg-btn capitalize ${
                                    activeType === t ? "is-active" : ""
                                  }`}
                                >
                                  {t}
                                </button>
                              ))}
                            </div>

                            <button
                              type="button"
                              onClick={() => openChartModal(chart, i)}
                              className="btn-ghost p-1.5"
                              title="Expand chart & view data table"
                              aria-label={`Expand ${chart.title}`}
                            >
                              <Maximize2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <ChartFigure
                          chart={chart}
                          type={activeType}
                          colorIndex={i}
                          height={250}
                        />
                      </div>
                    </RevealSection>
                  );
                })}
              </div>
            </section>

            {/* Lower Two-Column Workspace: Ask the Data + Execution Trace & Findings */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Ask the Data */}
              <RevealSection className="lg:col-span-8">
                <section id="ask" className="card p-6 space-y-5 scroll-mt-24">
                  <div>
                    <h2 className="text-[16px] font-semibold text-[#161614]">
                      Ask the data
                    </h2>
                    <p className="text-xs text-[#5e5c56] mt-0.5">
                      Ask a follow-up question answered strictly from the cleaned dataset.
                    </p>
                  </div>

                  {data.suggested_questions?.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {data.suggested_questions.map((sq, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => handleAsk(sq)}
                          disabled={qaLoading}
                          className="chip-btn text-xs px-3 py-1.5 text-left"
                        >
                          {sq}
                        </button>
                      ))}
                    </div>
                  )}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleAsk();
                    }}
                    className="flex flex-col sm:flex-row gap-2.5"
                  >
                    <input
                      type="text"
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="e.g., Which region generated the highest revenue?"
                      className="flex-1 bg-[#faf9f6] border border-[#e6e3dc] rounded-xl px-4 py-2.5 text-sm text-[#161614] placeholder:text-[#8c8980] transition-colors focus:outline-none focus:border-[#1b4332] focus:bg-white"
                    />
                    <button
                      type="submit"
                      disabled={qaLoading || !question.trim()}
                      className="btn-primary btn-icon-right px-5 py-2.5 text-sm shrink-0"
                    >
                      <Send className="w-3.5 h-3.5 nudge-right" />
                      <span>{qaLoading ? "Thinking…" : "Ask"}</span>
                    </button>
                  </form>

                  {qaLoading && (
                    <div className="flex items-center gap-2 text-xs text-[#5e5c56] py-2">
                      <span className="w-2 h-2 rounded-full bg-[#1b4332] status-dot" />
                      <span>Checking numbers against your cleaned rows…</span>
                    </div>
                  )}

                  {qaHistory.length > 0 && (
                    <div className="space-y-3 pt-1">
                      {qaHistory.map((item, i) => (
                        <article
                          key={`${item.question}-${qaHistory.length - i}`}
                          className="animate-enter rounded-xl border border-[#e6e3dc] bg-[#faf9f6] p-4 sm:p-5 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <p className="text-xs font-medium text-[#5e5c56]">
                              {item.question}
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                copyText(
                                  `${item.highlight_metric ? `${item.highlight_metric}\n` : ""}${item.answer}`,
                                  "Answer copied"
                                )
                              }
                              className="btn-ghost p-1 shrink-0"
                              title="Copy answer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          {item.highlight_metric && (
                            <div className="font-mono-data text-lg font-semibold text-[#1b4332]">
                              {item.highlight_metric}
                            </div>
                          )}
                          <p className="text-sm leading-relaxed text-[#161614]">
                            {item.answer}
                          </p>
                          {item.reasoning && (
                            <p className="text-xs text-[#8c8980] pt-1 border-t border-[#e6e3dc]">
                              {item.reasoning}
                            </p>
                          )}
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              </RevealSection>

              {/* Sidebar: Findings & Execution Trace */}
              <div id="trace" className="lg:col-span-4 space-y-5 scroll-mt-24">
                <RevealSection delay={60}>
                  <section className="card p-5 space-y-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#b8502c]">
                      Key findings
                    </div>
                    <ul className="space-y-3">
                      {(data.anomalies || []).map((a, i) => (
                        <li
                          key={i}
                          className="text-[13px] leading-relaxed text-[#161614] pl-3.5 border-l-2 border-[#e6e3dc] hover:border-[#b8502c] transition-colors"
                        >
                          {a}
                        </li>
                      ))}
                    </ul>
                  </section>
                </RevealSection>

                <RevealSection delay={120}>
                  <section className="card p-5 space-y-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8c8980]">
                      Processing log
                    </div>

                    <div className="divide-y divide-[#ece9e2]">
                      {(data.trace || []).map((t, i) => {
                        const isOpen = !!openTrace[i];
                        return (
                          <div key={t.step + i} className="py-2.5 first:pt-0 last:pb-0">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenTrace((prev) => ({ ...prev, [i]: !prev[i] }))
                              }
                              className="w-full flex items-center justify-between gap-2 text-left cursor-pointer group"
                            >
                              <span className="flex items-center gap-2 text-[13px] font-medium text-[#161614] group-hover:text-[#1b4332] transition-colors">
                                <span className="w-4 h-4 rounded-full bg-[#edf4f0] text-[#1b4332] flex items-center justify-center shrink-0">
                                  <Check className="w-2.5 h-2.5" />
                                </span>
                                {t.step}
                              </span>
                              <ChevronDown
                                className={`w-4 h-4 text-[#8c8980] accordion-chevron ${
                                  isOpen ? "is-open" : ""
                                }`}
                              />
                            </button>

                            <div className={`accordion-panel ${isOpen ? "is-open" : ""}`}>
                              <div className="accordion-inner">
                                <ul className="pl-6 pt-2 pb-1 space-y-1 text-xs text-[#5e5c56]">
                                  {(t.details || []).map((d, j) => (
                                    <li key={j}>{d}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                </RevealSection>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Subtle footer */}
      <footer className="border-t border-[#e6e3dc] py-6">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-wrap items-center justify-between gap-2 text-xs text-[#8c8980]">
          <span className="flex items-center gap-2">
            <BrandMark />
            <span>csv2ceo — Automated CSV profiling &amp; reporting</span>
          </span>
          <span>Uploaded files are processed in memory and not persisted to disk.</span>
        </div>
      </footer>

      {/* SAMPLE CSV PREVIEW MODAL */}
      {sampleModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop"
          onClick={() => setSampleModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="sample-modal-title"
        >
          <div
            className="modal-surface w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#e6e3dc]">
              <div>
                <h2 id="sample-modal-title" className="text-base font-semibold text-[#161614]">
                  messy_sales.csv
                </h2>
                <p className="text-xs text-[#5e5c56] mt-0.5">
                  Highlighted cells show issues cleaned automatically: duplicate row, currency strings, and missing value.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSampleModalOpen(false)}
                className="btn-ghost p-1.5"
                aria-label="Close preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-auto px-6 py-4">
              <table className="data-table w-full text-left text-xs border-collapse font-mono-data">
                <thead>
                  <tr className="border-b border-[#e6e3dc] text-[#8c8980]">
                    {samplePreview.headers.map((h) => (
                      <th key={h} className="py-2 pr-4 font-medium">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {samplePreview.rows.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className={`border-b border-[#ece9e2] last:border-0 ${
                        row.isDuplicate ? "bg-[#fdf1ec]" : ""
                      }`}
                    >
                      {row.cells.map((cell, cIdx) => {
                        const isMissing = cell.trim() === "";
                        const isCurrency = cell.includes("$");
                        return (
                          <td
                            key={cIdx}
                            className={`py-2.5 pr-4 whitespace-nowrap ${
                              isMissing
                                ? "text-[#9b2c2c] font-semibold"
                                : isCurrency
                                ? "text-[#1b4332]"
                                : "text-[#161614]"
                            }`}
                          >
                            {isMissing ? "NULL" : cell}
                            {row.isDuplicate && cIdx === row.cells.length - 1 && (
                              <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-[#f7d8cb] text-[#8d381b] font-sans">
                                duplicate
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-6 py-4 bg-[#faf9f6] border-t border-[#e6e3dc] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSampleModalOpen(false)}
                className="btn-secondary px-4 py-2 text-xs"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleSample}
                className="btn-primary btn-icon-right px-4 py-2 text-xs"
              >
                <span>Analyze this file</span>
                <ArrowRight className="w-3.5 h-3.5 nudge-right" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EXPANDED CHART + DATA TABLE MODAL */}
      {expandedChart && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop"
          onClick={() => setExpandedChart(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="chart-modal-title"
        >
          <div
            className="modal-surface w-full max-w-4xl max-h-[88vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-5 border-b border-[#e6e3dc]">
              <div>
                <h2 id="chart-modal-title" className="text-base font-semibold text-[#161614]">
                  {expandedChart.chart.title}
                </h2>
                <p className="text-xs font-mono-data text-[#8c8980] mt-0.5">
                  {expandedChart.chart.yKey} by {expandedChart.chart.xKey}
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="seg-control">
                  <button
                    type="button"
                    onClick={() => setExpandedView("chart")}
                    className={`seg-btn inline-flex items-center gap-1.5 ${
                      expandedView === "chart" ? "is-active" : ""
                    }`}
                  >
                    <BarChart3 className="w-3.5 h-3.5" />
                    Chart
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpandedView("table")}
                    className={`seg-btn inline-flex items-center gap-1.5 ${
                      expandedView === "table" ? "is-active" : ""
                    }`}
                  >
                    <Table2 className="w-3.5 h-3.5" />
                    Table
                  </button>
                </div>

                {expandedView === "chart" && (
                  <div className="seg-control hidden sm:inline-flex">
                    {["bar", "line", "area"].map((t) => {
                      const active =
                        (chartTypes[expandedChart.index] || expandedChart.chart.type || "bar") === t;
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() =>
                            setChartTypes((prev) => ({ ...prev, [expandedChart.index]: t }))
                          }
                          className={`seg-btn capitalize ${active ? "is-active" : ""}`}
                        >
                          {t}
                        </button>
                      );
                    })}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setExpandedChart(null)}
                  className="btn-ghost p-1.5"
                  aria-label="Close modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-auto">
              {expandedView === "chart" ? (
                <ChartFigure
                  chart={expandedChart.chart}
                  type={chartTypes[expandedChart.index] || expandedChart.chart.type || "bar"}
                  colorIndex={expandedChart.index}
                  height={380}
                />
              ) : (
                <table className="data-table w-full text-left text-sm border-collapse font-mono-data">
                  <thead>
                    <tr className="border-b border-[#e6e3dc] text-xs text-[#8c8980]">
                      <th className="py-2.5 pr-4 font-medium">{expandedChart.chart.xKey}</th>
                      <th className="py-2.5 pr-4 font-medium text-right">
                        {expandedChart.chart.yKey}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {(expandedChart.chart.data || []).map((row, idx) => (
                      <tr key={idx} className="border-b border-[#ece9e2] last:border-0">
                        <td className="py-2.5 pr-4 text-[#161614]">
                          {String(row[expandedChart.chart.xKey] ?? "")}
                        </td>
                        <td className="py-2.5 pr-4 text-right text-[#161614]">
                          {typeof row[expandedChart.chart.yKey] === "number"
                            ? row[expandedChart.chart.yKey].toLocaleString()
                            : String(row[expandedChart.chart.yKey] ?? "")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TOAST POPUP */}
      {toast && (
        <div
          role="status"
          className="toast fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-[#161614] text-white text-xs font-medium px-4 py-2.5 shadow-lg"
        >
          <Check className="w-3.5 h-3.5 text-[#74c69d]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
