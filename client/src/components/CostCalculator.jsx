import {
  PROVIDER_LABELS,
  QUALITY_REQUIREMENT_LABELS,
  TASK_TYPE_LABELS,
  getModelById,
  getModelsByProvider,
} from "../data/models.js";
import { calculateBaseMonthlyCost } from "../utils/costCalculator.js";
import { formatCurrency, formatRate } from "../utils/format.js";

const PROVIDERS = Object.keys(PROVIDER_LABELS);
const TASK_TYPES = Object.keys(TASK_TYPE_LABELS);
const QUALITY_OPTIONS = ["frontier", "good_enough", "cheapest"];

function toPositiveInt(raw, fallback, max) {
  const n = Number.parseInt(raw, 10);
  if (!Number.isFinite(n) || n < 1) return fallback;
  return Math.min(n, max);
}

export default function CostCalculator({
  lines,
  onUpdate,
  onDuplicate,
  onRemove,
  onAdd,
}) {
  return (
    <div>
      <div className="intake-box">
        <strong>Plain-English AI intake (coming next):</strong> Soon you can describe your workload in one sentence (e.g. &ldquo;40k support chats a month on GPT-4-class models&rdquo;) to prefill the form below. The calculator always works manually with AI turned off.
      </div>

      <div className="section-header">
        <h2>Your workloads ({lines.length})</h2>
        <span className="small muted">Saved in browser</span>
      </div>

      {lines.map((line, idx) => {
        const providerModels = getModelsByProvider(line.provider);
        const currentModel = getModelById(line.modelId);
        const liveCost = currentModel ? calculateBaseMonthlyCost(currentModel, line) : 0;
        const prefixPct = Math.round(line.repeatedPrefixShare * 100);
        const batchPct = Math.round(line.batchableShare * 100);

        return (
          <article className="card" key={line.id} aria-label={`Workload ${idx + 1}: ${line.label}`}>
            <div className="line-header">
              <div className="line-title-wrap">
                <span className="line-index">{idx + 1}</span>
                <input
                  type="text"
                  className="line-title-input"
                  aria-label="Workload name"
                  value={line.label}
                  maxLength={80}
                  onChange={(e) => onUpdate(line.id, { ...line, label: e.target.value })}
                />
              </div>

              <span className="cost-badge mono">{formatCurrency(liveCost)}/mo</span>

              <div className="line-actions">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => onDuplicate(line)}
                  aria-label={`Duplicate ${line.label}`}
                >
                  Copy
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-danger"
                  disabled={lines.length <= 1}
                  onClick={() => onRemove(line.id)}
                  aria-label={`Remove ${line.label}`}
                >
                  Remove
                </button>
              </div>
            </div>

            <div className="field-grid">
              <div className="field">
                <label htmlFor={`provider-${line.id}`}>Provider</label>
                <select
                  id={`provider-${line.id}`}
                  value={line.provider}
                  onChange={(e) => {
                    const nextProvider = e.target.value;
                    const first = getModelsByProvider(nextProvider)[0];
                    onUpdate(line.id, {
                      ...line,
                      provider: nextProvider,
                      modelId: first ? first.id : line.modelId,
                    });
                  }}
                >
                  {PROVIDERS.map((p) => (
                    <option key={p} value={p}>
                      {PROVIDER_LABELS[p]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor={`model-${line.id}`}>Current model</label>
                <select
                  id={`model-${line.id}`}
                  value={line.modelId}
                  onChange={(e) => onUpdate(line.id, { ...line, modelId: e.target.value })}
                >
                  {providerModels.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({formatRate(m.pricing.inputPer1M)} / {formatRate(m.pricing.outputPer1M)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor={`task-${line.id}`}>Task type</label>
                <select
                  id={`task-${line.id}`}
                  value={line.taskType}
                  onChange={(e) => onUpdate(line.id, { ...line, taskType: e.target.value })}
                >
                  {TASK_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {TASK_TYPE_LABELS[t]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field-grid">
              <div className="field">
                <label htmlFor={`req-${line.id}`}>Requests / month</label>
                <input
                  id={`req-${line.id}`}
                  type="number"
                  className="mono"
                  min={1}
                  max={1000000000}
                  step={1000}
                  value={line.requestsPerMonth}
                  onChange={(e) =>
                    onUpdate(line.id, {
                      ...line,
                      requestsPerMonth: toPositiveInt(
                        e.target.value,
                        line.requestsPerMonth,
                        1000000000,
                      ),
                    })
                  }
                />
              </div>

              <div className="field">
                <label htmlFor={`in-${line.id}`}>Avg input tokens</label>
                <input
                  id={`in-${line.id}`}
                  type="number"
                  className="mono"
                  min={1}
                  max={1000000}
                  step={100}
                  value={line.avgInputTokens}
                  onChange={(e) =>
                    onUpdate(line.id, {
                      ...line,
                      avgInputTokens: toPositiveInt(e.target.value, line.avgInputTokens, 1000000),
                    })
                  }
                />
              </div>

              <div className="field">
                <label htmlFor={`out-${line.id}`}>Avg output tokens</label>
                <input
                  id={`out-${line.id}`}
                  type="number"
                  className="mono"
                  min={1}
                  max={128000}
                  step={50}
                  value={line.avgOutputTokens}
                  onChange={(e) =>
                    onUpdate(line.id, {
                      ...line,
                      avgOutputTokens: toPositiveInt(e.target.value, line.avgOutputTokens, 128000),
                    })
                  }
                />
              </div>
            </div>

            <fieldset className="quality-fieldset">
              <legend>Quality requirement</legend>
              <div className="quality-grid">
                {QUALITY_OPTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    aria-pressed={line.qualityRequirement === q}
                    className={`quality-btn ${line.qualityRequirement === q ? "active" : ""}`}
                    onClick={() => onUpdate(line.id, { ...line, qualityRequirement: q })}
                  >
                    {QUALITY_REQUIREMENT_LABELS[q]}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="slider-box">
              <div>
                <div className="slider-head">
                  <label htmlFor={`prefix-${line.id}`}>Repeated prefix (caching)</label>
                  <span className="mono">{prefixPct}%</span>
                </div>
                <input
                  id={`prefix-${line.id}`}
                  type="range"
                  min={0}
                  max={95}
                  step={5}
                  value={prefixPct}
                  onChange={(e) =>
                    onUpdate(line.id, {
                      ...line,
                      repeatedPrefixShare: Number(e.target.value) / 100,
                    })
                  }
                />
                <div className="small muted">System prompt / shared context across calls.</div>
              </div>

              <div>
                <div className="slider-head">
                  <label htmlFor={`batch-${line.id}`}>Can wait up to 24h (batch)</label>
                  <span className="mono">{batchPct}%</span>
                </div>
                <input
                  id={`batch-${line.id}`}
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={batchPct}
                  onChange={(e) =>
                    onUpdate(line.id, {
                      ...line,
                      batchableShare: Number(e.target.value) / 100,
                    })
                  }
                />
                <div className="small muted">Nightly jobs, evals, and async backfills.</div>
              </div>
            </div>

            {currentModel?.pricingNote ? (
              <p className="pricing-note">
                <strong>Note:</strong> {currentModel.pricingNote}
              </p>
            ) : null}
          </article>
        );
      })}

      <button
        type="button"
        className="btn btn-secondary add-line-btn"
        disabled={lines.length >= 20}
        onClick={onAdd}
      >
        + Add another workload line
      </button>
    </div>
  );
}
