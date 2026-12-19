"use client";

import { Copy, Trash2 } from "lucide-react";
import {
  PROVIDER_LABELS,
  QUALITY_REQUIREMENT_LABELS,
  TASK_TYPE_LABELS,
  getModelById,
  getModelsByProvider,
  type ProviderId,
  type QualityRequirement,
  type TaskType,
} from "@/lib/models";
import { calculateBaseMonthlyCost } from "@/lib/cost-engine";
import { formatCurrency, formatRate } from "@/lib/format";
import type { WorkloadLine } from "@/lib/schema";

interface WorkloadLineEditorProps {
  line: WorkloadLine;
  index: number;
  canRemove: boolean;
  onChange: (updated: WorkloadLine) => void;
  onDuplicate: () => void;
  onRemove: () => void;
}

const PROVIDERS = Object.keys(PROVIDER_LABELS) as ProviderId[];
const TASK_TYPES = Object.keys(TASK_TYPE_LABELS) as TaskType[];
const QUALITY_OPTIONS: QualityRequirement[] = [
  "frontier",
  "good_enough",
  "cheapest",
];

function parsePositiveInt(raw: string, fallback: number, max: number): number {
  const num = Number.parseInt(raw, 10);
  if (!Number.isFinite(num) || num < 1) return fallback;
  return Math.min(num, max);
}

export function WorkloadLineEditor({
  line,
  index,
  canRemove,
  onChange,
  onDuplicate,
  onRemove,
}: WorkloadLineEditorProps) {
  const providerModels = getModelsByProvider(line.provider);
  const currentModel = getModelById(line.modelId);
  const liveMonthlyCost = currentModel
    ? calculateBaseMonthlyCost(currentModel, line)
    : 0;

  const prefixPct = Math.round(line.repeatedPrefixShare * 100);
  const batchPct = Math.round(line.batchableShare * 100);

  const labelId = `line-label-${line.id}`;
  const providerId = `line-provider-${line.id}`;
  const modelId = `line-model-${line.id}`;
  const taskId = `line-task-${line.id}`;
  const reqId = `line-req-${line.id}`;
  const inTokId = `line-intok-${line.id}`;
  const outTokId = `line-outtok-${line.id}`;
  const prefixId = `line-prefix-${line.id}`;
  const batchId = `line-batch-${line.id}`;

  function handleProviderChange(nextProvider: ProviderId) {
    const models = getModelsByProvider(nextProvider);
    const firstModel = models[0];
    onChange({
      ...line,
      provider: nextProvider,
      modelId: firstModel ? firstModel.id : line.modelId,
    });
  }

  return (
    <article
      aria-label={`Workload line ${index + 1}: ${line.label}`}
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_1px_2px_rgba(17,19,24,0.04)] transition-colors hover:border-[var(--border-strong)] sm:p-6"
    >
      {/* Card header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--surface-muted)] font-mono text-xs font-semibold text-[#111318]">
            {index + 1}
          </span>
          <div className="min-w-0 flex-1">
            <label htmlFor={labelId} className="sr-only">
              Workload name
            </label>
            <input
              id={labelId}
              type="text"
              value={line.label}
              maxLength={80}
              onChange={(e) => onChange({ ...line, label: e.target.value })}
              placeholder="e.g. Support chatbot"
              className="w-full rounded-md border border-transparent bg-transparent px-1 py-0.5 text-base font-semibold text-[#111318] transition-colors hover:bg-[var(--surface-muted)] focus:border-[var(--border-strong)] focus:bg-[var(--surface)] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1 font-mono text-xs font-semibold text-[#111318]">
            {formatCurrency(liveMonthlyCost)}/mo
          </div>
          <button
            type="button"
            onClick={onDuplicate}
            title="Duplicate workload"
            aria-label={`Duplicate ${line.label}`}
            className="rounded-lg p-2 text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[#111318] focus-visible:outline-2 focus-visible:outline-emerald-600"
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onRemove}
            disabled={!canRemove}
            title={canRemove ? "Remove workload" : "At least one workload is required"}
            aria-label={`Remove ${line.label}`}
            className="rounded-lg p-2 text-[var(--ink-muted)] transition-colors hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-red-600"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Model & Task grid */}
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor={providerId}
            className="mb-1.5 block text-xs font-semibold tracking-wide text-[var(--ink-muted)] uppercase"
          >
            Provider
          </label>
          <select
            id={providerId}
            value={line.provider}
            onChange={(e) => handleProviderChange(e.target.value as ProviderId)}
            className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-sm text-[#111318] focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
          >
            {PROVIDERS.map((p) => (
              <option key={p} value={p}>
                {PROVIDER_LABELS[p]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={modelId}
            className="mb-1.5 block text-xs font-semibold tracking-wide text-[var(--ink-muted)] uppercase"
          >
            Current model
          </label>
          <select
            id={modelId}
            value={line.modelId}
            onChange={(e) => onChange({ ...line, modelId: e.target.value })}
            className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-sm text-[#111318] focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
          >
            {providerModels.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({formatRate(m.pricing.inputPer1M)} / {formatRate(m.pricing.outputPer1M)})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={taskId}
            className="mb-1.5 block text-xs font-semibold tracking-wide text-[var(--ink-muted)] uppercase"
          >
            Task type
          </label>
          <select
            id={taskId}
            value={line.taskType}
            onChange={(e) =>
              onChange({ ...line, taskType: e.target.value as TaskType })
            }
            className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-sm text-[#111318] focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
          >
            {TASK_TYPES.map((t) => (
              <option key={t} value={t}>
                {TASK_TYPE_LABELS[t]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Volume & tokens */}
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor={reqId}
            className="mb-1.5 block text-xs font-semibold tracking-wide text-[var(--ink-muted)] uppercase"
          >
            Requests / month
          </label>
          <input
            id={reqId}
            type="number"
            min={1}
            max={1_000_000_000}
            step={1000}
            value={line.requestsPerMonth}
            onChange={(e) =>
              onChange({
                ...line,
                requestsPerMonth: parsePositiveInt(
                  e.target.value,
                  line.requestsPerMonth,
                  1_000_000_000,
                ),
              })
            }
            className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 font-mono text-sm text-[#111318] focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={inTokId}
            className="mb-1.5 block text-xs font-semibold tracking-wide text-[var(--ink-muted)] uppercase"
          >
            Avg input tokens
          </label>
          <input
            id={inTokId}
            type="number"
            min={1}
            max={1_000_000}
            step={100}
            value={line.avgInputTokens}
            onChange={(e) =>
              onChange({
                ...line,
                avgInputTokens: parsePositiveInt(
                  e.target.value,
                  line.avgInputTokens,
                  1_000_000,
                ),
              })
            }
            className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 font-mono text-sm text-[#111318] focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={outTokId}
            className="mb-1.5 block text-xs font-semibold tracking-wide text-[var(--ink-muted)] uppercase"
          >
            Avg output tokens
          </label>
          <input
            id={outTokId}
            type="number"
            min={1}
            max={128_000}
            step={50}
            value={line.avgOutputTokens}
            onChange={(e) =>
              onChange({
                ...line,
                avgOutputTokens: parsePositiveInt(
                  e.target.value,
                  line.avgOutputTokens,
                  128_000,
                ),
              })
            }
            className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 font-mono text-sm text-[#111318] focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
          />
        </div>
      </div>

      {/* Quality requirement */}
      <fieldset className="mt-5">
        <legend className="mb-2 block text-xs font-semibold tracking-wide text-[var(--ink-muted)] uppercase">
          Quality requirement
        </legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {QUALITY_OPTIONS.map((q) => {
            const active = line.qualityRequirement === q;
            return (
              <button
                key={q}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...line, qualityRequirement: q })}
                className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 sm:text-center sm:text-sm ${
                  active
                    ? "border-[#111318] bg-[#111318] text-white shadow-sm"
                    : "border-[var(--border-strong)] bg-[var(--surface)] text-[#111318] hover:bg-[var(--surface-muted)]"
                }`}
              >
                {QUALITY_REQUIREMENT_LABELS[q]}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Sliders for caching & batching */}
      <div className="mt-5 grid gap-5 rounded-xl bg-[var(--surface-muted)] p-4 sm:grid-cols-2">
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <label
              htmlFor={prefixId}
              className="text-xs font-semibold text-[#111318]"
            >
              Repeated prefix (caching)
            </label>
            <span className="font-mono text-xs font-semibold text-[#111318]">
              {prefixPct}%
            </span>
          </div>
          <input
            id={prefixId}
            type="range"
            min={0}
            max={95}
            step={5}
            value={prefixPct}
            onChange={(e) =>
              onChange({
                ...line,
                repeatedPrefixShare: Number(e.target.value) / 100,
              })
            }
            className="trim-slider w-full"
          />
          <p className="mt-1.5 text-[11px] text-[var(--ink-muted)]">
            Share of input tokens that stay identical across requests (system prompt, few-shot context).
          </p>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <label
              htmlFor={batchId}
              className="text-xs font-semibold text-[#111318]"
            >
              Can wait up to 24h (batch)
            </label>
            <span className="font-mono text-xs font-semibold text-[#111318]">
              {batchPct}%
            </span>
          </div>
          <input
            id={batchId}
            type="range"
            min={0}
            max={100}
            step={5}
            value={batchPct}
            onChange={(e) =>
              onChange({
                ...line,
                batchableShare: Number(e.target.value) / 100,
              })
            }
            className="trim-slider w-full"
          />
          <p className="mt-1.5 text-[11px] text-[var(--ink-muted)]">
            Async traffic eligible for 24-hour batch APIs (nightly jobs, evals, backfills).
          </p>
        </div>
      </div>

      {currentModel?.pricingNote ? (
        <p className="mt-3 text-xs text-[var(--ink-muted)]">
          <span className="font-semibold text-[#111318]">Pricing note:</span>{" "}
          {currentModel.pricingNote}
        </p>
      ) : null}
    </article>
  );
}
