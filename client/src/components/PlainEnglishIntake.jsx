import { useState } from "react";
import {
  PROVIDER_LABELS,
  QUALITY_REQUIREMENT_LABELS,
  TASK_TYPE_LABELS,
  getModelsByProvider,
} from "../data/models.js";
import { apiUrl, parseApiJson } from "../utils/api.js";

const MAX_CHARS = 1500;
const EXAMPLE_TEXT =
  "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";

function InferredBadge({ show }) {
  if (!show) return null;
  return <span className="inferred-badge">Inferred</span>;
}

export default function PlainEnglishIntake({ onApplyLines }) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState(null);

  async function handleParse(e) {
    e.preventDefault();
    setError("");
    setDraft(null);

    const trimmed = text.trim();
    if (trimmed.length < 10) {
      setError("Write at least a short sentence describing your LLM workload.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(apiUrl("/api/intake"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: trimmed }),
      });

      const { data: payload, error: parseError } = await parseApiJson(
        res,
        "AI intake is unavailable right now. Please use the manual form below.",
      );
      if (parseError) {
        setError(parseError);
        return;
      }
      if (!res.ok || !payload?.ok) {
        setError(
          payload?.error ||
            "AI intake is unavailable right now. Please use the manual form below.",
        );
        return;
      }

      setDraft({
        lines: payload.data.lines.map((line, i) => ({
          ...line,
          id: `intake-${Date.now()}-${i}`,
          inferredFields: Array.isArray(line.inferredFields)
            ? line.inferredFields
            : [],
        })),
        assumptions: Array.isArray(payload.data.assumptions)
          ? payload.data.assumptions
          : [],
      });
    } catch {
      setError(
        "Could not reach the server for AI intake. The manual form below still works normally.",
      );
    } finally {
      setLoading(false);
    }
  }

  function updateDraftLine(idx, patch) {
    setDraft((prev) => {
      if (!prev) return prev;
      const next = prev.lines.map((item, i) => {
        if (i !== idx) return item;
        // Once the user edits a field directly, clear its "Inferred" badge.
        const touchedKeys = Object.keys(patch);
        return {
          ...item,
          ...patch,
          inferredFields: item.inferredFields.filter(
            (f) => !touchedKeys.includes(f),
          ),
        };
      });
      return { ...prev, lines: next };
    });
  }

  function handleApply() {
    if (!draft) return;
    const cleaned = draft.lines.map(
      ({ inferredFields: _inf, confidenceNote: _note, ...rest }) => rest,
    );
    onApplyLines(cleaned);
    setDraft(null);
    setError("");
  }

  return (
    <section className="intake-card" aria-labelledby="intake-heading">
      <div className="headline-row" style={{ marginBottom: 8 }}>
        <h2 id="intake-heading" style={{ margin: 0, fontSize: 14 }}>
          Describe your workload in plain English
        </h2>
        <span className="small muted">Optional · AI-assisted</span>
      </div>

      <form onSubmit={handleParse}>
        <label htmlFor="intake-textarea" className="sr-only">
          Describe your LLM workload
        </label>
        <textarea
          id="intake-textarea"
          className="intake-textarea"
          rows={3}
          maxLength={MAX_CHARS}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Example: 40k support chats a month on GPT-4-class models with a long system prompt, plus a nightly job tagging 200k tickets."
        />

        <div className="intake-footer">
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Extracting..." : "Extract fields"}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setText(EXAMPLE_TEXT);
                setError("");
              }}
            >
              Try example
            </button>
          </div>
          <span className="small mono muted">
            {text.length}/{MAX_CHARS}
          </span>
        </div>
      </form>

      {error ? (
        <div className="notice" role="alert" style={{ marginTop: 10 }}>
          {error}
        </div>
      ) : null}

      {draft ? (
        <div className="review-box" aria-live="polite">
          <div className="headline-row" style={{ marginBottom: 10 }}>
            <strong style={{ fontSize: 13 }}>
              Review extracted fields before applying
            </strong>
            <span className="inferred-badge">Inferred = estimated by AI</span>
          </div>

          {draft.lines.map((line, idx) => {
            const models = getModelsByProvider(line.provider);
            const has = (field) => line.inferredFields.includes(field);

            return (
              <div className="review-line" key={line.id}>
                <div className="review-line-title">
                  <strong>{line.label}</strong>
                  {line.confidenceNote ? (
                    <span className="small muted">{line.confidenceNote}</span>
                  ) : null}
                </div>

                <div className="review-grid">
                  <div className="field">
                    <label htmlFor={`rev-provider-${line.id}`}>
                      Provider <InferredBadge show={has("provider")} />
                    </label>
                    <select
                      id={`rev-provider-${line.id}`}
                      value={line.provider}
                      onChange={(e) => {
                        const nextProvider = e.target.value;
                        const first = getModelsByProvider(nextProvider)[0];
                        updateDraftLine(idx, {
                          provider: nextProvider,
                          modelId: first ? first.id : line.modelId,
                        });
                      }}
                    >
                      {Object.keys(PROVIDER_LABELS).map((p) => (
                        <option key={p} value={p}>
                          {PROVIDER_LABELS[p]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label htmlFor={`rev-model-${line.id}`}>
                      Model <InferredBadge show={has("modelId")} />
                    </label>
                    <select
                      id={`rev-model-${line.id}`}
                      value={line.modelId}
                      onChange={(e) =>
                        updateDraftLine(idx, { modelId: e.target.value })
                      }
                    >
                      {models.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label htmlFor={`rev-task-${line.id}`}>
                      Task <InferredBadge show={has("taskType")} />
                    </label>
                    <select
                      id={`rev-task-${line.id}`}
                      value={line.taskType}
                      onChange={(e) =>
                        updateDraftLine(idx, { taskType: e.target.value })
                      }
                    >
                      {Object.keys(TASK_TYPE_LABELS).map((t) => (
                        <option key={t} value={t}>
                          {TASK_TYPE_LABELS[t]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label htmlFor={`rev-req-${line.id}`}>
                      Req / mo <InferredBadge show={has("requestsPerMonth")} />
                    </label>
                    <input
                      id={`rev-req-${line.id}`}
                      type="number"
                      className="mono"
                      min={1}
                      value={line.requestsPerMonth}
                      onChange={(e) =>
                        updateDraftLine(idx, {
                          requestsPerMonth: Math.max(
                            1,
                            Number.parseInt(e.target.value, 10) || 1,
                          ),
                        })
                      }
                    />
                  </div>

                  <div className="field">
                    <label htmlFor={`rev-in-${line.id}`}>
                      Input tok <InferredBadge show={has("avgInputTokens")} />
                    </label>
                    <input
                      id={`rev-in-${line.id}`}
                      type="number"
                      className="mono"
                      min={1}
                      value={line.avgInputTokens}
                      onChange={(e) =>
                        updateDraftLine(idx, {
                          avgInputTokens: Math.max(
                            1,
                            Number.parseInt(e.target.value, 10) || 1,
                          ),
                        })
                      }
                    />
                  </div>

                  <div className="field">
                    <label htmlFor={`rev-out-${line.id}`}>
                      Output tok <InferredBadge show={has("avgOutputTokens")} />
                    </label>
                    <input
                      id={`rev-out-${line.id}`}
                      type="number"
                      className="mono"
                      min={1}
                      value={line.avgOutputTokens}
                      onChange={(e) =>
                        updateDraftLine(idx, {
                          avgOutputTokens: Math.max(
                            1,
                            Number.parseInt(e.target.value, 10) || 1,
                          ),
                        })
                      }
                    />
                  </div>

                  <div className="field">
                    <label htmlFor={`rev-quality-${line.id}`}>
                      Quality <InferredBadge show={has("qualityRequirement")} />
                    </label>
                    <select
                      id={`rev-quality-${line.id}`}
                      value={line.qualityRequirement}
                      onChange={(e) =>
                        updateDraftLine(idx, {
                          qualityRequirement: e.target.value,
                        })
                      }
                    >
                      {Object.keys(QUALITY_REQUIREMENT_LABELS).map((q) => (
                        <option key={q} value={q}>
                          {QUALITY_REQUIREMENT_LABELS[q]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label htmlFor={`rev-prefix-${line.id}`}>
                      Prefix % <InferredBadge show={has("repeatedPrefixShare")} />
                    </label>
                    <input
                      id={`rev-prefix-${line.id}`}
                      type="number"
                      className="mono"
                      min={0}
                      max={95}
                      value={Math.round(line.repeatedPrefixShare * 100)}
                      onChange={(e) =>
                        updateDraftLine(idx, {
                          repeatedPrefixShare: Math.min(
                            0.95,
                            Math.max(0, (Number(e.target.value) || 0) / 100),
                          ),
                        })
                      }
                    />
                  </div>

                  <div className="field">
                    <label htmlFor={`rev-batch-${line.id}`}>
                      Batch % <InferredBadge show={has("batchableShare")} />
                    </label>
                    <input
                      id={`rev-batch-${line.id}`}
                      type="number"
                      className="mono"
                      min={0}
                      max={100}
                      value={Math.round(line.batchableShare * 100)}
                      onChange={(e) =>
                        updateDraftLine(idx, {
                          batchableShare: Math.min(
                            1,
                            Math.max(0, (Number(e.target.value) || 0) / 100),
                          ),
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            );
          })}

          {draft.assumptions.length > 0 ? (
            <ul className="review-assumptions small muted">
              {draft.assumptions.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          ) : null}

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
            <button type="button" className="btn btn-emerald" onClick={handleApply}>
              Apply to calculator
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setDraft(null)}
            >
              Discard &amp; edit manually
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
