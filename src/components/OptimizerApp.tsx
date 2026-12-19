"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, RotateCcw, Wand2 } from "lucide-react";
import { calculateWorkloadReport } from "@/lib/cost-engine";
import {
  WorkloadInputSchema,
  createDefaultWorkloadLine,
  type WorkloadLine,
} from "@/lib/schema";
import { ResultsPanel } from "./ResultsPanel";
import { WorkloadLineEditor } from "./WorkloadLineEditor";

const STORAGE_KEY = "trimline:workloads:v1";

const DEFAULT_PRESET: WorkloadLine[] = [
  createDefaultWorkloadLine("support-bot", {
    label: "Support chatbot",
    provider: "openai",
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 40_000,
    avgInputTokens: 3_500,
    avgOutputTokens: 400,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.65,
    batchableShare: 0,
  }),
  createDefaultWorkloadLine("ticket-tagger", {
    label: "Nightly ticket tagging",
    provider: "openai",
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 200_000,
    avgInputTokens: 800,
    avgOutputTokens: 50,
    taskType: "classification",
    qualityRequirement: "cheapest",
    repeatedPrefixShare: 0.25,
    batchableShare: 1.0,
  }),
];

const RAG_PRESET: WorkloadLine[] = [
  createDefaultWorkloadLine("rag-copilot", {
    label: "Docs RAG copilot",
    provider: "anthropic",
    modelId: "claude-fable-5.2",
    requestsPerMonth: 25_000,
    avgInputTokens: 6_000,
    avgOutputTokens: 500,
    taskType: "rag_qa",
    qualityRequirement: "frontier",
    repeatedPrefixShare: 0.5,
    batchableShare: 0,
  }),
  createDefaultWorkloadLine("eval-suite", {
    label: "Nightly eval summariser",
    provider: "anthropic",
    modelId: "claude-opus-5.5",
    requestsPerMonth: 15_000,
    avgInputTokens: 4_000,
    avgOutputTokens: 600,
    taskType: "summarisation",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.3,
    batchableShare: 1.0,
  }),
];

const LEAN_PRESET: WorkloadLine[] = [
  createDefaultWorkloadLine("lean-classifier", {
    label: "Lightweight email router",
    provider: "groq",
    modelId: "llama-3.1-8b-instant",
    requestsPerMonth: 60_000,
    avgInputTokens: 400,
    avgOutputTokens: 80,
    taskType: "classification",
    qualityRequirement: "cheapest",
    repeatedPrefixShare: 0,
    batchableShare: 0,
  }),
];

function nextLineId(): string {
  return `line-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function OptimizerApp() {
  const [lines, setLines] = useState<WorkloadLine[]>(DEFAULT_PRESET);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate persisted workload lines after mount to prevent SSR mismatches.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = WorkloadInputSchema.safeParse(JSON.parse(saved));
        if (parsed.success) {
          setLines(parsed.data.lines);
        }
      }
    } catch {
      // Ignore corrupt storage and keep default sample workload.
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist every edit to localStorage so state survives reloads.
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ lines }));
    } catch {
      // Ignore storage quota / privacy mode errors.
    }
  }, [lines, hydrated]);

  const report = useMemo(() => calculateWorkloadReport(lines), [lines]);

  function handleUpdate(id: string, updated: WorkloadLine) {
    setLines((prev) => prev.map((line) => (line.id === id ? updated : line)));
  }

  function handleDuplicate(line: WorkloadLine) {
    setLines((prev) => [
      ...prev,
      { ...line, id: nextLineId(), label: `${line.label} (copy)` },
    ]);
  }

  function handleRemove(id: string) {
    setLines((prev) => (prev.length > 1 ? prev.filter((l) => l.id !== id) : prev));
  }

  function handleAddLine() {
    setLines((prev) => [
      ...prev,
      createDefaultWorkloadLine(nextLineId(), {
        label: `Workload ${prev.length + 1}`,
        provider: "anthropic",
        modelId: "claude-sonnet-5.5",
        requestsPerMonth: 20_000,
        avgInputTokens: 1_500,
        avgOutputTokens: 300,
        taskType: "rag_qa",
        qualityRequirement: "good_enough",
        repeatedPrefixShare: 0.3,
        batchableShare: 0.2,
      }),
    ]);
  }

  return (
    <div id="calculator" className="scroll-mt-20 space-y-6">
      {/* Quick preset bar + intake hook */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold tracking-wide text-[var(--ink-muted)] uppercase">
            Try preset:
          </span>
          <button
            type="button"
            onClick={() => setLines(DEFAULT_PRESET)}
            className="rounded-full border border-[var(--border-strong)] bg-[var(--surface-muted)] px-3 py-1 text-xs font-medium text-[#111318] transition-colors hover:bg-[#e8e6df] focus-visible:outline-2 focus-visible:outline-emerald-600"
          >
            Support bot + tagger
          </button>
          <button
            type="button"
            onClick={() => setLines(RAG_PRESET)}
            className="rounded-full border border-[var(--border-strong)] bg-[var(--surface-muted)] px-3 py-1 text-xs font-medium text-[#111318] transition-colors hover:bg-[#e8e6df] focus-visible:outline-2 focus-visible:outline-emerald-600"
          >
            RAG copilot
          </button>
          <button
            type="button"
            onClick={() => setLines(LEAN_PRESET)}
            className="rounded-full border border-[var(--border-strong)] bg-[var(--surface-muted)] px-3 py-1 text-xs font-medium text-[#111318] transition-colors hover:bg-[#e8e6df] focus-visible:outline-2 focus-visible:outline-emerald-600"
          >
            Already-lean stack
          </button>
        </div>

        <button
          type="button"
          onClick={() => setLines(DEFAULT_PRESET)}
          className="inline-flex items-center gap-1.5 self-start rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[#111318] focus-visible:outline-2 focus-visible:outline-emerald-600 sm:self-auto"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset
        </button>
      </div>

      {/* Main two-column optimizer workspace */}
      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left column: plain-English slot + manual workload lines */}
        <div className="space-y-4 lg:col-span-5">
          {/* Plain-English intake slot (wires up to /api/intake in Day 3) */}
          <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-muted)]/70 p-4">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--surface)] text-[#111318] shadow-xs">
                <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#111318]">
                  Plain-English AI intake <span className="font-normal text-[var(--ink-muted)]">(arriving Day 3)</span>
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                  Soon you can paste a sentence like &ldquo;40k support chats a month on GPT-4-class models&rdquo; to prefill fields below. The manual calculator always works without AI.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold tracking-wide text-[#111318] uppercase">
              Your workloads ({lines.length})
            </h2>
            <span className="text-[11px] text-[var(--ink-muted)]">
              Saved automatically in browser
            </span>
          </div>

          <div className="space-y-4">
            {lines.map((line, idx) => (
              <WorkloadLineEditor
                key={line.id}
                line={line}
                index={idx}
                canRemove={lines.length > 1}
                onChange={(updated) => handleUpdate(line.id, updated)}
                onDuplicate={() => handleDuplicate(line)}
                onRemove={() => handleRemove(line.id)}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleAddLine}
            disabled={lines.length >= 20}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-4 py-3 text-sm font-semibold text-[#111318] transition-colors hover:border-[#111318] hover:bg-[var(--surface-muted)] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add another workload line
          </button>
        </div>

        {/* Right column: live deterministic results */}
        <div className="lg:sticky lg:top-20 lg:col-span-7">
          <ResultsPanel report={report} />
        </div>
      </div>
    </div>
  );
}
