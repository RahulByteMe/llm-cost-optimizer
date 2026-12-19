import { formatCurrency, formatPercent } from "../utils/format.js";

const LEVER_META = [
  { key: "downgrade", label: "Model downgrade", color: "#059669" },
  { key: "caching", label: "Prompt caching", color: "#14b8a6" },
  { key: "batch", label: "Batch pricing (24h)", color: "#0284c7" },
  { key: "routing", label: "Smart routing", color: "#f59e0b" },
  { key: "committedCapacity", label: "Meterline committed (20%)", color: "#111318" },
];

export default function CostChart({ currentMonthlyCost, optimizedMonthlyCost, levers }) {
  const totalSavings = LEVER_META.reduce((sum, item) => sum + levers[item.key], 0);
  const maxVal = Math.max(...LEVER_META.map((item) => levers[item.key]), 1);
  const safeCurrent = Math.max(currentMonthlyCost, 0.01);

  return (
    <section className="card" aria-labelledby="chart-heading">
      <div className="headline-row">
        <div>
          <h3 id="chart-heading" style={{ margin: 0, fontSize: 16 }}>
            Savings by lever (no double-counting)
          </h3>
          <p className="small muted" style={{ margin: "2px 0 0" }}>
            Each dollar is attributed strictly to the first lever that captures it.
          </p>
        </div>
        <span className="mono small" style={{ color: "var(--emerald-ink)", fontWeight: 700 }}>
          {formatCurrency(totalSavings)}/mo cut
        </span>
      </div>

      <div
        className="waterfall"
        role="img"
        aria-label={`Monthly spend reduced from ${formatCurrency(currentMonthlyCost)} to ${formatCurrency(optimizedMonthlyCost)}`}
      >
        <div
          style={{
            width: `${(optimizedMonthlyCost / safeCurrent) * 100}%`,
            background: "#cbd5e1",
          }}
          title={`Remaining bill: ${formatCurrency(optimizedMonthlyCost)}/mo`}
        />
        {LEVER_META.map((item) =>
          levers[item.key] > 0 ? (
            <div
              key={item.key}
              style={{
                width: `${(levers[item.key] / safeCurrent) * 100}%`,
                background: item.color,
              }}
              title={`${item.label}: ${formatCurrency(levers[item.key])}/mo`}
            />
          ) : null,
        )}
      </div>
      <div className="waterfall-legend mono">
        <span>Final: {formatCurrency(optimizedMonthlyCost)}</span>
        <span>Current: {formatCurrency(currentMonthlyCost)}</span>
      </div>

      <ul className="lever-list">
        {LEVER_META.map((item) => {
          const val = levers[item.key];
          const barPct = totalSavings > 0 ? (val / maxVal) * 100 : 0;
          const sharePct = totalSavings > 0 ? (val / totalSavings) * 100 : 0;

          return (
            <li key={item.key}>
              <div className="lever-row-head">
                <span className="lever-label">
                  <span className="dot" style={{ background: item.color }} aria-hidden="true" />
                  {item.label}
                </span>
                <span className="mono small">
                  <strong>{formatCurrency(val)}/mo</strong>{" "}
                  <span className="muted">({formatPercent(sharePct)})</span>
                </span>
              </div>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{
                    width: `${val > 0 ? Math.max(barPct, 2) : 0}%`,
                    background: item.color,
                  }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
