import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import {
  CACHE_HIT_RATE,
  METERLINE_COMMITTED_DISCOUNT,
  ROUTING_EASY_SHARE,
} from "@/lib/cost-engine";
import { formatRate } from "@/lib/format";
import { MODELS, TASK_TYPE_LABELS, type TaskType } from "@/lib/models";

const TASK_TYPES = Object.keys(TASK_TYPE_LABELS) as TaskType[];

export const metadata = {
  title: "Methodology & Pricing Sources — TrimLine",
  description:
    "Exact lever execution order, routing splits, and official per-token pricing across all six supported providers.",
};

export default function MethodologyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main
        id="main-content"
        className="mx-auto w-full max-w-6xl flex-1 px-4 pt-10 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-muted)] transition-colors hover:text-[#111318]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to calculator
        </Link>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#111318] sm:text-4xl">
          Pricing sources &amp; lever methodology
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-[var(--ink-muted)]">
          Every number in TrimLine is deterministic TypeScript backed by official provider pricing pages checked on <strong>December 19, 2026</strong>. No LLM is ever used to compute costs or recommend models.
        </p>

        {/* Lever order */}
        <section className="mt-10 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="text-lg font-semibold text-[#111318]">
            Strict non-double-counting lever order
          </h2>
          <ol className="mt-4 space-y-3 text-sm leading-relaxed text-[var(--ink-muted)]">
            <li>
              <strong className="text-[#111318]">1. Model downgrade:</strong>{" "}
              Picks the cheapest model whose quality tier meets your requirement for that task type. All remaining levers operate on this recommended model, never the one you replaced.
            </li>
            <li>
              <strong className="text-[#111318]">2. Prompt caching:</strong>{" "}
              Evaluated on the repeated prefix share using each provider&apos;s published cache-read and cache-write rates (assuming {Math.round(CACHE_HIT_RATE * 100)}% hit rate and {Math.round((1 - CACHE_HIT_RATE) * 100)}% write/refresh misses).
            </li>
            <li>
              <strong className="text-[#111318]">3. Batch pricing:</strong>{" "}
              Applied to the remaining post-cache cost for the share of requests that can wait up to 24 hours.
            </li>
            <li>
              <strong className="text-[#111318]">4. Smart routing:</strong>{" "}
              Applied strictly to the remaining non-batched real-time traffic, routing easy requests to the cheapest viable model using the task-specific splits below.
            </li>
            <li>
              <strong className="text-[#111318]">5. Meterline committed capacity:</strong>{" "}
              A flat {Math.round(METERLINE_COMMITTED_DISCOUNT * 100)}% discount applied last on the already-optimized bill — never off unoptimized list spend.
            </li>
          </ol>
        </section>

        {/* Routing splits */}
        <section className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="text-lg font-semibold text-[#111318]">
            Assumed smart-routing splits by task type
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {TASK_TYPES.map((t) => (
              <div
                key={t}
                className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold text-[#111318]">
                    {TASK_TYPE_LABELS[t]}
                  </span>
                  <span className="font-mono text-xs font-bold text-emerald-700">
                    {Math.round(ROUTING_EASY_SHARE[t].share * 100)}% easy
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                  {ROUTING_EASY_SHARE[t].reason}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Model pricing table */}
        <section className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="text-lg font-semibold text-[#111318]">
            Supported model catalog ({MODELS.length} models, 6 providers)
          </h2>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            USD per 1 million tokens. Full notes and long-context rules live in <code className="rounded bg-[var(--surface-muted)] px-1 py-0.5">PRICING_SOURCES.md</code> and <code className="rounded bg-[var(--surface-muted)] px-1 py-0.5">MODEL_TIERS.md</code>.
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] text-[11px] font-semibold tracking-wide text-[var(--ink-muted)] uppercase">
                  <th className="py-2.5 pr-3">Model</th>
                  <th className="px-3 py-2.5">Provider</th>
                  <th className="px-3 py-2.5 text-right">Input</th>
                  <th className="px-3 py-2.5 text-right">Output</th>
                  <th className="px-3 py-2.5 text-right">Cache read</th>
                  <th className="px-3 py-2.5 text-right">Batch</th>
                  <th className="py-2.5 pl-3">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {MODELS.map((m) => (
                  <tr key={m.id} className="hover:bg-[var(--bg)]">
                    <td className="py-2.5 pr-3 font-medium text-[#111318]">
                      {m.name}
                    </td>
                    <td className="px-3 py-2.5 text-[var(--ink-muted)]">
                      {m.providerName}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono">
                      {formatRate(m.pricing.inputPer1M)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono">
                      {formatRate(m.pricing.outputPer1M)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-[var(--ink-muted)]">
                      {m.pricing.cacheReadPer1M !== null
                        ? formatRate(m.pricing.cacheReadPer1M)
                        : "—"}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-[var(--ink-muted)]">
                      {m.pricing.batchDiscount > 0
                        ? `-${Math.round(m.pricing.batchDiscount * 100)}%`
                        : "—"}
                    </td>
                    <td className="py-2.5 pl-3">
                      <a
                        href={m.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-emerald-700 hover:underline"
                      >
                        Docs
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
