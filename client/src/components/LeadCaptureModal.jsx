import { useEffect, useRef, useState } from "react";
import { apiUrl, parseApiJson } from "../utils/api.js";

const SPEND_BANDS = [
  "",
  "<$500",
  "$500-$2k",
  "$2k-$10k",
  "$10k-$50k",
  "$50k+",
];

export default function LeadCaptureModal({ mode, lines, onClose }) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(null);
  const [copied, setCopied] = useState(false);
  const emailInputRef = useRef(null);

  useEffect(() => {
    emailInputRef.current?.focus();
    function onKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const isCall = mode === "call";
  const isAlert = mode === "alert";

  const heading = isCall
    ? "Book a Meterline savings call"
    : isAlert
      ? "Get price-drop alerts for this stack"
      : "Save & share your report";

  const subtitle = isCall
    ? "We'll email your shareable report link and follow up to review committed capacity & routing."
    : isAlert
      ? "We'll save your stack and ping you if providers cut rates for the models you run."
      : "Get a permanent public link for your team. Your email and company name are stripped from the shared URL.";

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch(apiUrl("/api/leads"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          company,
          role,
          spendBand,
          wantsCall: isCall,
          wantsPriceAlerts: isAlert,
          lines,
        }),
      });
      const { data: payload, error: parseError } = await parseApiJson(
        res,
        "Could not save report. Please try again.",
      );
      if (parseError) {
        setError(parseError);
        return;
      }
      if (!res.ok || !payload?.ok) {
        setError(payload?.error || "Could not save report. Please try again.");
        return;
      }
      setSaved(payload);
    } catch {
      setError(
        "Could not reach the API server. Start `npm run dev:server` locally or check VITE_API_URL.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopy() {
    if (!saved?.shareUrl) return;
    try {
      await navigator.clipboard.writeText(saved.shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="headline-row" style={{ marginBottom: 6 }}>
          <h3 id="lead-modal-title" style={{ margin: 0, fontSize: 18 }}>
            {heading}
          </h3>
          <button type="button" className="btn btn-ghost" onClick={onClose} aria-label="Close dialog">
            Close
          </button>
        </div>
        <p className="small muted" style={{ margin: "0 0 16px" }}>
          {subtitle}
        </p>

        {saved ? (
          <div className="saved-box">
            <strong style={{ color: "var(--emerald-ink)", fontSize: 14 }}>
              Report saved!
            </strong>
            <p className="small muted" style={{ margin: "6px 0 10px" }}>
              {saved.emailNote}
            </p>
            <div className="share-row">
              <input
                type="text"
                readOnly
                value={saved.shareUrl}
                aria-label="Shareable report URL"
                className="mono"
              />
              <button type="button" className="btn btn-secondary" onClick={handleCopy}>
                {copied ? "Copied!" : "Copy link"}
              </button>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap" }}>
              <a
                href={saved.shareUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary"
              >
                Open public report
              </a>
              <button type="button" className="btn btn-ghost" onClick={onClose}>
                Done
              </button>
            </div>
            <p className="small muted" style={{ margin: "12px 0 0" }}>
              Email and company name are stripped from the public report and OG preview card.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="modal-form">
            <div className="field">
              <label htmlFor="lead-email">Work email (required)</label>
              <input
                ref={emailInputRef}
                id="lead-email"
                type="email"
                required
                maxLength={160}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
              />
            </div>

            <div className="modal-grid">
              <div className="field">
                <label htmlFor="lead-company">Company (optional)</label>
                <input
                  id="lead-company"
                  type="text"
                  maxLength={100}
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Acme Inc."
                />
              </div>

              <div className="field">
                <label htmlFor="lead-role">Role (optional)</label>
                <input
                  id="lead-role"
                  type="text"
                  maxLength={80}
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="CTO / Staff Engineer"
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="lead-spend">Monthly LLM spend band (optional)</label>
              <select
                id="lead-spend"
                value={spendBand}
                onChange={(e) => setSpendBand(e.target.value)}
              >
                <option value="">Prefer not to say</option>
                {SPEND_BANDS.slice(1).map((band) => (
                  <option key={band} value={band}>
                    {band}/month
                  </option>
                ))}
              </select>
            </div>

            {error ? (
              <div className="notice" role="alert">
                {error}
              </div>
            ) : null}

            <div style={{ display: "flex", gap: 10, marginTop: 4, flexWrap: "wrap" }}>
              <button type="submit" className="btn btn-emerald" disabled={submitting}>
                {submitting
                  ? "Saving..."
                  : isCall
                    ? "Request call & save report"
                    : isAlert
                      ? "Enable price alerts"
                      : "Save & get share link"}
              </button>
              <button type="button" className="btn btn-ghost" onClick={onClose}>
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
