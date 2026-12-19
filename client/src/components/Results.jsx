import { useState } from "react";
import { formatCurrency, formatPercent } from "../utils/format.js";
import CostChart from "./CostChart.jsx";

export default function Results({ report }) {
  const [notice, setNotice] = useState("");
  const { totals, savingsBand, lines } = report;

  return (
    <div className="results-stack">
      {/* Headline numbers */}
      <section className="card headline-card" aria-label="Savings summary">
        <div className="headline-top">
          <div className="headline-row">
            <span className="headline-kicker">Your instant savings report</span>
            <span className="cut-badge mono">{formatPercent(totals.savingsPercent)} cut</span>
          </div>
          <p className="annual-figure mono">
            {formatCurrency(totals.annualSavings)}
            <span className="annual-sub">estimated annual savings</span>
          </p>
        </div>

        <div className="headline-stats">
          <div className="stat">
            <div className="stat-label">Current / mo</div>
            <div className="stat-value mono">{formatCurrency(totals.currentMonthlyCost)}</div>
            <div className="small muted">List pricing</div>
          </div>
          <div className="stat">
            <div className="stat-label">Optimized / mo</div>
            <div className="stat-value mono green">{formatCurrency(totals.optimizedMonthlyCost)}</div>
            <div className="small muted">
              {formatCurrency(totals.optimizedWithoutMeterline)} before Meterline
            </div>
          </div>
          <div className="stat">
            <div className="stat-label">Monthly savings</div>
            <div className="stat-value mono green">{formatCurrency(totals.monthlySavings)}</div>
            <div className="small muted">
              {formatCurrency(totals.levers.committedCapacity)} via committed
            </div>
          </div>
        </div>
      </section>

      {/* Honest dynamic CTA based on savings band */}
      {savingsBand === "high" ? (
        <section className="card cta-high" aria-label="High savings Meterline callout">
          <span className="headline-kicker">Over $1,000/month in savings identified</span>
          <h3>Capture this faster with Meterline&apos;s routing gateway &amp; committed capacity</h3>
          <p>
            Switching models, tuning caches, and maintaining routers takes weeks in-house. Meterline routes easy traffic automatically and locks in a flat 20% discount off list rates.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn btn-emerald"
              onClick={() =>
                setNotice("Lead capture & Meterline call booking connect in the persistence step.")
              }
            >
              Book a savings call
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ background: "transparent", color: "#fff", borderColor: "rgba(255,255,255,0.3)" }}
              onClick={() =>
                setNotice("Email saving & shareable report links connect in the persistence step.")
              }
            >
              Email me this report
            </button>
          </div>
        </section>
      ) : null}

      {savingsBand === "minimal" ? (
        <section className="card cta-minimal" aria-label="Already efficient stack notice">
          <h3>Your stack is already lean — under $50/mo left on the table</h3>
          <p>
            We won&apos;t invent fake savings. You&apos;re already using cost-effective models at your current volume. Want a ping when prices drop for this stack?
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() =>
              setNotice("Price-drop alert signup connects in the persistence step.")
            }
          >
            Tell me when prices drop for my stack
          </button>
        </section>
      ) : null}

      {savingsBand === "moderate" ? (
        <section className="card cta-moderate">
          <div>
            <strong>Save this report to share with your team</strong>
            <div className="small muted">Public links strip your email and company name.</div>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() =>
              setNotice("Email saving & shareable report links connect in the persistence step.")
            }
          >
            Save report
          </button>
        </section>
      ) : null}

      {notice ? (
        <div className="notice" role="status">
          {notice}
        </div>
      ) : null}

      {/* Lever contribution chart */}
      <CostChart
        currentMonthlyCost={totals.currentMonthlyCost}
        optimizedMonthlyCost={totals.optimizedMonthlyCost}
        levers={totals.levers}
      />

      {/* Per-line breakdown */}
      <section aria-label="Per-workload breakdown">
        <h3 style={{ margin: "4px 0 12px", fontSize: 16 }}>
          Per-workload breakdown &amp; top 3 alternatives
        </h3>
        {lines.map((line) => (
          <article className="card" key={line.lineId}>
            <div className="headline-row">
              <div>
                <h4 style={{ margin: 0, fontSize: 15 }}>{line.label}</h4>
                <p className="small muted" style={{ margin: "4px 0 0" }}>
                  <strong style={{ color: "var(--ink)" }}>{line.currentModelName}</strong>{" "}
                  ({formatCurrency(line.currentMonthlyCost)}) &rarr;{" "}
                  <strong style={{ color: "var(--emerald-ink)" }}>{line.recommendedModelName}</strong>{" "}
                  ({formatCurrency(line.optimizedMonthlyCost)} final)
                </p>
              </div>
              <span className="pill mono">Save {formatCurrency(line.totalMonthlySavings)}/mo</span>
            </div>

            <p style={{ fontSize: 13, margin: "10px 0 4px" }}>{line.oneSentenceReason}</p>
            {line.routingTargetModelName ? (
              <p className="small muted" style={{ margin: "0 0 8px" }}>
                <strong>Routing split:</strong> {Math.round(line.routingEasyShareUsed * 100)}% of real-time requests to {line.routingTargetModelName}. {line.routingReason}
              </p>
            ) : null}

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Model option</th>
                    <th>Tier</th>
                    <th style={{ textAlign: "right" }}>Est. / mo</th>
                    <th>Trade-off</th>
                  </tr>
                </thead>
                <tbody>
                  {line.topOptions.map((opt) => (
                    <tr key={opt.modelId} className={opt.isRecommended ? "recommended" : ""}>
                      <td>
                        <strong>{opt.modelName}</strong>
                        <div className="small muted">
                          {opt.providerName}
                          {opt.isRecommended ? " · Recommended" : ""}
                          {opt.isCurrent ? " · Current" : ""}
                        </div>
                      </td>
                      <td>
                        <span className={`tier-pill tier-${opt.qualityTier}`}>
                          {opt.qualityTier}
                        </span>
                      </td>
                      <td className="mono" style={{ textAlign: "right" }}>
                        <strong>{formatCurrency(opt.monthlyCost)}</strong>
                        <div
                          className="small"
                          style={{
                            color:
                              opt.deltaFromCurrent < -0.5
                                ? "var(--emerald-ink)"
                                : opt.deltaFromCurrent > 0.5
                                  ? "#b91c1c"
                                  : "var(--ink-muted)",
                          }}
                        >
                          {opt.deltaFromCurrent < -0.5
                            ? formatCurrency(opt.deltaFromCurrent)
                            : opt.deltaFromCurrent > 0.5
                              ? `+${formatCurrency(opt.deltaFromCurrent)}`
                              : "Current"}
                        </div>
                      </td>
                      <td className="muted">{opt.tradeOff}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        ))}
      </section>

      {/* Lever ordering disclosure */}
      <details className="card" style={{ background: "var(--surface-muted)" }}>
        <summary style={{ cursor: "pointer", fontWeight: 700, fontSize: 13 }}>
          How we avoid double-counting (lever order &amp; assumptions)
        </summary>
        <div className="small muted" style={{ marginTop: 10 }}>
          <ul style={{ paddingLeft: 18, margin: "0 0 10px" }}>
            {report.leverOrderExplanation.map((step) => (
              <li key={step} style={{ marginBottom: 4 }}>{step}</li>
            ))}
          </ul>
          <strong style={{ color: "var(--ink)" }}>Assumptions</strong>
          <ul style={{ paddingLeft: 18, margin: "4px 0 0" }}>
            {report.assumptions.map((a) => (
              <li key={a} style={{ marginBottom: 4 }}>{a}</li>
            ))}
          </ul>
        </div>
      </details>
    </div>
  );
}
