"use client";

import { useState } from "react";
import {
  ArrowRight,
  Bell,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { WorkloadCostReport } from "@/lib/cost-engine";
import type { QualityTier } from "@/lib/models";
import { formatCurrency, formatPercent } from "@/lib/format";
import { LeverChart } from "./LeverChart";

interface ResultsPanelProps {
  report: WorkloadCostReport;
}

const TIER_BADGE_STYLES: Record<QualityTier, string> = {
  frontier: "bg-indigo-50 text-indigo-800 border-indigo-200",
  strong: "bg-emerald-50 text-emerald-800 border-emerald-200",
  fast: "bg-amber-50 text-amber-800 border-amber-200",
};

export function ResultsPanel({ report }: ResultsPanelProps) {
  const [showMathDetails, setShowMathDetails] = useState(false);
  const [pendingNotice, setPendingNotice] = useState<string | null>(null);

  const { totals, savingsBand, lines } = report;

  return (
    <div className="space-y-6">
      {/* Headline savings card */}
      <section
        aria-label="Savings summary"
        className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_4px_20px_rgba(17,19,24,0.05)]"
      >
        <div className="border-b border-[var(--border)] bg-[#111318] px-5 py-4 text-white sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wider text-emerald-300 uppercase">
              Your instant savings report
            </span>
            <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-200">
              {formatPercent(totals.savingsPercent)} reduction
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-mono text-4xl font-bold tracking-tight text-white sm:text-5xl">
              {formatCurrency(totals.annualSavings)}
            </span>
            <span className="text-sm font-medium text-slate-300">
              estimated annual savings
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 divide-x divide-[var(--border)] sm:grid-cols-3">
          <div className="p-4 sm:p-5">
            <p className="text-[11px] font-semibold tracking-wide text-[var(--ink-muted)] uppercase">
              Current monthly
            </p>
            <p className="mt-1 font-mono text-xl font-bold text-[#111318] sm:text-2xl">
              {formatCurrency(totals.currentMonthlyCost)}
            </p>
            <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
              On-demand list rates
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-[11px] font-semibold tracking-wide text-[var(--ink-muted)] uppercase">
              Optimized monthly
            </p>
            <p className="mt-1 font-mono text-xl font-bold text-emerald-700 sm:text-2xl">
              {formatCurrency(totals.optimizedMonthlyCost)}
            </p>
            <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
              {formatCurrency(totals.optimizedWithoutMeterline)} before Meterline
            </p>
          </div>
          <div className="col-span-2 border-t border-[var(--border)] p-4 sm:col-span-1 sm:border-t-0 sm:p-5">
            <p className="text-[11px] font-semibold tracking-wide text-[var(--ink-muted)] uppercase">
              Monthly savings
            </p>
            <p className="mt-1 font-mono text-xl font-bold text-emerald-700 sm:text-2xl">
              {formatCurrency(totals.monthlySavings)}
            </p>
            <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
              {formatCurrency(totals.levers.committedCapacity)} via committed capacity
            </p>
          </div>
        </div>
      </section>

      {/* Dynamic honest CTA banner based on savings band */}
      {savingsBand === "high" ? (
        <section
          aria-label="Meterline high-savings recommendation"
          className="rounded-2xl border border-emerald-900/20 bg-gradient-to-br from-[#111318] to-[#1a2433] p-5 text-white shadow-sm sm:p-6"
        >
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold tracking-wider text-emerald-300 uppercase">
                Over $1,000/month in savings identified
              </p>
              <h3 className="mt-1 text-lg font-semibold leading-snug">
                Capture this faster with Meterline&apos;s routing gateway &amp; committed capacity
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                Switching models, maintaining prompt caches, and tuning routers across providers takes weeks in-house. Meterline routes easy traffic automatically and locks in an extra flat 20% off list rates.
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setPendingNotice(
                      "Email capture & Meterline call booking wire up in the Day 4 persistence milestone.",
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-[#042f2e] transition-colors hover:bg-emerald-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
                >
                  <CalendarClock className="h-4 w-4" aria-hidden="true" />
                  Book a savings call
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPendingNotice(
                      "Shareable report URLs & email saving wire up in the Day 4 persistence milestone.",
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Email me this report
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {savingsBand === "minimal" ? (
        <section
          aria-label="Already efficient stack notice"
          className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 sm:p-6"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <div>
              <h3 className="text-base font-semibold text-emerald-950">
                Your stack is already lean — less than $50/mo left on the table
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-emerald-900/80">
                We won&apos;t invent fake savings. You&apos;re already using cost-effective models at your current volume. Want a ping when providers cut prices for this exact stack?
              </p>
              <button
                type="button"
                onClick={() =>
                  setPendingNotice(
                    "Price-drop alert signup stores to the database starting in the Day 4 milestone.",
                  )
                }
                className="mt-3 inline-flex items-center gap-2 rounded-lg border border-emerald-700/30 bg-white px-3.5 py-2 text-sm font-semibold text-emerald-900 transition-colors hover:bg-emerald-100/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                Tell me when prices drop for my stack
              </button>
            </div>
          </div>
        </section>
      ) : null}

      {savingsBand === "moderate" ? (
        <section
          aria-label="Save report prompt"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] px-5 py-4"
        >
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#111318]">
              Save this breakdown to share with your team
            </p>
            <p className="text-xs text-[var(--ink-muted)]">
              No login required. Public share links strip your email and company name.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setPendingNotice(
                "Shareable report URLs & email saving wire up in the Day 4 persistence milestone.",
              )
            }
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#111318] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            Save &amp; share report
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </section>
      ) : null}

      {pendingNotice ? (
        <p
          role="status"
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900"
        >
          {pendingNotice}
        </p>
      ) : null}

      {/* Lever contribution chart */}
      <LeverChart
        currentMonthlyCost={totals.currentMonthlyCost}
        optimizedMonthlyCost={totals.optimizedMonthlyCost}
        levers={totals.levers}
      />

      {/* Per-line breakdown */}
      <section aria-labelledby="per-line-heading" className="space-y-4">
        <h3
          id="per-line-heading"
          className="text-base font-semibold text-[#111318]"
        >
          Per-workload breakdown &amp; top 3 alternatives
        </h3>

        {lines.map((line) => (
          <article
            key={line.lineId}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_1px_2px_rgba(17,19,24,0.04)] sm:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h4 className="text-base font-semibold text-[#111318]">
                  {line.label}
                </h4>
                <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-[var(--ink-muted)]">
                  <span className="font-medium text-[#111318]">
                    {line.currentModelName}
                  </span>
                  <span className="font-mono text-xs">
                    ({formatCurrency(line.currentMonthlyCost)})
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="font-semibold text-emerald-700">
                    {line.recommendedModelName}
                  </span>
                  <span className="font-mono text-xs text-emerald-700">
                    ({formatCurrency(line.optimizedMonthlyCost)} final)
                  </span>
                </p>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 font-mono text-xs font-bold text-emerald-800">
                Save {formatCurrency(line.totalMonthlySavings)}/mo
              </span>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#111318]">
              {line.oneSentenceReason}
            </p>

            {line.routingTargetModelName ? (
              <p className="mt-2 text-xs text-[var(--ink-muted)]">
                <strong className="text-[#111318]">Routing assumption:</strong>{" "}
                {Math.round(line.routingEasyShareUsed * 100)}% of real-time requests to{" "}
                <span className="font-medium text-[#111318]">
                  {line.routingTargetModelName}
                </span>
                . {line.routingReason}
              </p>
            ) : null}

            {/* Top 3 options comparison table */}
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[460px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[11px] font-semibold tracking-wide text-[var(--ink-muted)] uppercase">
                    <th className="py-2 pr-3">Model option</th>
                    <th className="px-3 py-2">Tier</th>
                    <th className="px-3 py-2 text-right">Est. / mo</th>
                    <th className="py-2 pl-3">Trade-off</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {line.topOptions.map((opt) => (
                    <tr
                      key={opt.modelId}
                      className={opt.isRecommended ? "bg-emerald-50/40" : ""}
                    >
                      <td className="py-2.5 pr-3 align-top">
                        <div className="font-semibold text-[#111318]">
                          {opt.modelName}
                        </div>
                        <div className="text-[11px] text-[var(--ink-muted)]">
                          {opt.providerName}
                          {opt.isRecommended ? " · Recommended" : ""}
                          {opt.isCurrent ? " · Current" : ""}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 align-top">
                        <span
                          className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold capitalize ${TIER_BADGE_STYLES[opt.qualityTier]}`}
                        >
                          {opt.qualityTier}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right align-top font-mono">
                        <div className="font-semibold text-[#111318]">
                          {formatCurrency(opt.monthlyCost)}
                        </div>
                        <div
                          className={`text-[11px] ${
                            opt.deltaFromCurrent < -0.5
                              ? "text-emerald-700"
                              : opt.deltaFromCurrent > 0.5
                                ? "text-red-700"
                                : "text-[var(--ink-muted)]"
                          }`}
                        >
                          {opt.deltaFromCurrent < -0.5
                            ? formatCurrency(opt.deltaFromCurrent)
                            : opt.deltaFromCurrent > 0.5
                              ? `+${formatCurrency(opt.deltaFromCurrent)}`
                              : "Current"}
                        </div>
                      </td>
                      <td className="py-2.5 pl-3 align-top leading-relaxed text-[var(--ink-muted)]">
                        {opt.tradeOff}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        ))}
      </section>

      {/* Transparent lever-order & assumptions panel */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]">
        <button
          type="button"
          aria-expanded={showMathDetails}
          onClick={() => setShowMathDetails((prev) => !prev)}
          className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left text-sm font-semibold text-[#111318] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald-600"
        >
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            How we avoid double-counting (lever order &amp; assumptions)
          </span>
          <ChevronDown
            className={`h-4 w-4 text-[var(--ink-muted)] transition-transform ${
              showMathDetails ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>

        {showMathDetails ? (
          <div className="space-y-4 border-t border-[var(--border)] px-5 py-4 text-xs leading-relaxed text-[var(--ink-muted)]">
            <div>
              <p className="font-semibold text-[#111318]">Execution order</p>
              <ul className="mt-1.5 space-y-1">
                {report.leverOrderExplanation.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-semibold text-[#111318]">Key assumptions</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4">
                {report.assumptions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
