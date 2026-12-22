import { useEffect, useMemo, useState } from "react";
import CostCalculator from "./components/CostCalculator.jsx";
import Navbar from "./components/Navbar.jsx";
import Results from "./components/Results.jsx";
import { MODELS, MODEL_BY_ID } from "./data/models.js";
import { calculateWorkloadReport } from "./utils/costCalculator.js";
import { formatRate } from "./utils/format.js";

const STORAGE_KEY = "trimline:workloads:v1";

const DEFAULT_PRESET = [
  {
    id: "support-bot",
    label: "Support chatbot",
    provider: "openai",
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 40000,
    avgInputTokens: 3500,
    avgOutputTokens: 400,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.65,
    batchableShare: 0,
  },
  {
    id: "ticket-tagger",
    label: "Nightly ticket tagging",
    provider: "openai",
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 200000,
    avgInputTokens: 800,
    avgOutputTokens: 50,
    taskType: "classification",
    qualityRequirement: "cheapest",
    repeatedPrefixShare: 0.25,
    batchableShare: 1.0,
  },
];

const RAG_PRESET = [
  {
    id: "rag-copilot",
    label: "Docs RAG copilot",
    provider: "anthropic",
    modelId: "claude-fable-5.2",
    requestsPerMonth: 25000,
    avgInputTokens: 6000,
    avgOutputTokens: 500,
    taskType: "rag_qa",
    qualityRequirement: "frontier",
    repeatedPrefixShare: 0.5,
    batchableShare: 0,
  },
  {
    id: "eval-suite",
    label: "Nightly eval summariser",
    provider: "anthropic",
    modelId: "claude-opus-5.5",
    requestsPerMonth: 15000,
    avgInputTokens: 4000,
    avgOutputTokens: 600,
    taskType: "summarisation",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.3,
    batchableShare: 1.0,
  },
];

const LEAN_PRESET = [
  {
    id: "lean-classifier",
    label: "Lightweight email router",
    provider: "groq",
    modelId: "llama-3.1-8b-instant",
    requestsPerMonth: 60000,
    avgInputTokens: 400,
    avgOutputTokens: 80,
    taskType: "classification",
    qualityRequirement: "cheapest",
    repeatedPrefixShare: 0,
    batchableShare: 0,
  },
];

const MOCK_QUOTES = [
  {
    quote: "We moved our nightly classification job off our flagship model and saved $3,400/month the same afternoon.",
    author: "Ananya R., Staff Engineer, SupportOps",
  },
  {
    quote: "Finally a cost calculator that shows caching after downgrade instead of inventing fake 90% savings.",
    author: "Marcus T., CTO, Seed-stage SaaS",
  },
  {
    quote: "Shared the report link with our CFO and got approval to optimize our routing gateway in one Slack thread.",
    author: "Priya K., Engineering Lead, FinTech",
  },
];

const FAQS = [
  {
    q: "Is my data stored?",
    a: "No login is required. Inputs stay in your browser (localStorage) across reloads. Reports are only stored on our server if you explicitly save one with your email — and public shared URLs strip email and company name.",
  },
  {
    q: "How accurate is this?",
    a: "Every rate comes from official provider pricing pages (checked Dec 19, 2026) listed in PRICING_SOURCES.md. Levers run sequentially so savings are never double-counted. Real bills can still differ with reasoning tokens or lower cache hit rates.",
  },
  {
    q: "Why should I trust your model quality tiers?",
    a: "Models are grouped into frontier, strong, and fast tiers per task type using Artificial Analysis v5.1, LiveBench, and provider docs (see MODEL_TIERS.md). Always run a quick eval on your own prompts before switching production traffic.",
  },
  {
    q: "Does this tool use AI to calculate my savings?",
    a: "No. All cost math and model recommendations are deterministic JavaScript backed by automated tests. AI is only used optionally to turn plain-English descriptions into editable form fields.",
  },
  {
    q: "What if my setup is already cheap?",
    a: "We tell you plainly. If modeled savings are under $50/month, we say your stack is already lean instead of inventing savings, and offer a price-drop alert instead.",
  },
];

function makeId() {
  return `line-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function isValidSavedLine(line) {
  return (
    line &&
    typeof line === "object" &&
    typeof line.id === "string" &&
    typeof line.label === "string" &&
    MODEL_BY_ID.has(line.modelId) &&
    Number.isFinite(line.requestsPerMonth) &&
    line.requestsPerMonth > 0 &&
    Number.isFinite(line.avgInputTokens) &&
    line.avgInputTokens > 0 &&
    Number.isFinite(line.avgOutputTokens) &&
    line.avgOutputTokens > 0 &&
    Number.isFinite(line.repeatedPrefixShare) &&
    line.repeatedPrefixShare >= 0 &&
    line.repeatedPrefixShare <= 1 &&
    Number.isFinite(line.batchableShare) &&
    line.batchableShare >= 0 &&
    line.batchableShare <= 1
  );
}

function loadSavedLines() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PRESET;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0 && parsed.every(isValidSavedLine)) {
      return parsed;
    }
  } catch {
    // Ignore invalid storage and fall back to default preset
  }
  return DEFAULT_PRESET;
}

export default function App() {
  const [lines, setLines] = useState(loadSavedLines);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Ignore storage quota errors
    }
  }, [lines]);

  const report = useMemo(() => calculateWorkloadReport(lines), [lines]);

  function handleUpdate(id, updated) {
    setLines((prev) => prev.map((line) => (line.id === id ? updated : line)));
  }

  function handleDuplicate(line) {
    setLines((prev) => [...prev, { ...line, id: makeId(), label: `${line.label} (copy)` }]);
  }

  function handleRemove(id) {
    setLines((prev) => (prev.length > 1 ? prev.filter((l) => l.id !== id) : prev));
  }

  function handleAdd() {
    setLines((prev) => [
      ...prev,
      {
        id: makeId(),
        label: `Workload ${prev.length + 1}`,
        provider: "anthropic",
        modelId: "claude-sonnet-5.5",
        requestsPerMonth: 20000,
        avgInputTokens: 1500,
        avgOutputTokens: 300,
        taskType: "rag_qa",
        qualityRequirement: "good_enough",
        repeatedPrefixShare: 0.3,
        batchableShare: 0.2,
      },
    ]);
  }

  return (
    <div id="top">
      <Navbar />

      <main id="main-content" className="container">
        <section className="hero">
          <span className="pill">Free · No login · 6 providers verified Dec 2026</span>
          <h1>Cut your LLM bill before your next invoice.</h1>
          <p>
            Describe your workloads and get an instant, source-backed savings breakdown across six providers — no login, no black-box math, no double-counted levers.
          </p>
          <div className="hero-actions">
            <a href="#calculator" className="btn btn-primary">Calculate my savings</a>
            <a href="#methodology" className="btn btn-secondary">Inspect pricing &amp; math</a>
          </div>
        </section>

        <div id="calculator" className="preset-bar">
          <div className="preset-group">
            <span className="preset-label">Try preset:</span>
            <button type="button" className="chip" onClick={() => setLines(DEFAULT_PRESET)}>
              Support bot + tagger
            </button>
            <button type="button" className="chip" onClick={() => setLines(RAG_PRESET)}>
              RAG copilot
            </button>
            <button type="button" className="chip" onClick={() => setLines(LEAN_PRESET)}>
              Already-lean stack
            </button>
          </div>
          <button type="button" className="btn btn-ghost" onClick={() => setLines(DEFAULT_PRESET)}>
            Reset
          </button>
        </div>

        <div className="workspace">
          <CostCalculator
            lines={lines}
            onUpdate={handleUpdate}
            onDuplicate={handleDuplicate}
            onRemove={handleRemove}
            onAdd={handleAdd}
            onReplaceAll={(nextLines) => setLines(nextLines)}
          />
          <div className="results-sticky">
            <Results report={report} lines={lines} />
          </div>
        </div>

        {/* Social proof (labeled mocked) */}
        <section className="card quotes-section" aria-labelledby="proof-heading">
          <div className="headline-row">
            <h2 id="proof-heading" style={{ margin: 0, fontSize: 18 }}>
              Built for teams tired of guessing LLM costs
            </h2>
            <span className="badge-warn">Mocked quotes for prototype preview</span>
          </div>
          <div className="quotes-grid">
            {MOCK_QUOTES.map((q) => (
              <figure className="quote-card" key={q.author}>
                <blockquote>&ldquo;{q.quote}&rdquo;</blockquote>
                <figcaption>{q.author}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* Pricing table */}
        <section id="methodology" className="card methodology-section" aria-labelledby="pricing-heading">
          <h2 id="pricing-heading" style={{ margin: 0, fontSize: 18 }}>
            Verified pricing catalog ({MODELS.length} models, 6 providers)
          </h2>
          <p className="small muted" style={{ margin: "4px 0 0" }}>
            USD per 1M tokens, checked December 19, 2026. Full URLs and notes are in <code>PRICING_SOURCES.md</code> and <code>MODEL_TIERS.md</code>.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Model</th>
                  <th>Provider</th>
                  <th style={{ textAlign: "right" }}>Input</th>
                  <th style={{ textAlign: "right" }}>Output</th>
                  <th style={{ textAlign: "right" }}>Cache read</th>
                  <th style={{ textAlign: "right" }}>Batch</th>
                </tr>
              </thead>
              <tbody>
                {MODELS.map((m) => (
                  <tr key={m.id}>
                    <td><strong>{m.name}</strong></td>
                    <td className="muted">{m.providerName}</td>
                    <td className="mono" style={{ textAlign: "right" }}>{formatRate(m.pricing.inputPer1M)}</td>
                    <td className="mono" style={{ textAlign: "right" }}>{formatRate(m.pricing.outputPer1M)}</td>
                    <td className="mono muted" style={{ textAlign: "right" }}>
                      {m.pricing.cacheReadPer1M !== null ? formatRate(m.pricing.cacheReadPer1M) : "—"}
                    </td>
                    <td className="mono muted" style={{ textAlign: "right" }}>
                      {m.pricing.batchDiscount > 0 ? `-${Math.round(m.pricing.batchDiscount * 100)}%` : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="faq-section" aria-labelledby="faq-heading">
          <h2 id="faq-heading" style={{ textAlign: "center", marginBottom: 16 }}>
            Frequently asked questions
          </h2>
          <div className="card faq-list">
            {FAQS.map((item) => (
              <details key={item.q}>
                <summary>
                  <span>{item.q}</span>
                  <span className="mono muted" aria-hidden="true">+</span>
                </summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <span>TrimLine · built for Meterline (fictional company)</span>
          <span>Pricing verified December 19, 2026 · Deterministic math</span>
        </div>
      </footer>
    </div>
  );
}
