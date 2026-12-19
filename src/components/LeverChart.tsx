"use client";

import type { LeverBreakdown } from "@/lib/cost-engine";
import { formatCurrency, formatPercent } from "@/lib/format";

interface LeverChartProps {
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  levers: LeverBreakdown;
}

const LEVER_META: Array<{
  key: keyof LeverBreakdown;
  label: string;
  hint: string;
  barClass: string;
  dotClass: string;
}> = [
  {
    key: "downgrade",
    label: "Model downgrade",
    hint: "Cheapest quality-matched model",
    barClass: "bg-emerald-600",
    dotClass: "bg-emerald-600",
  },
  {
    key: "caching",
    label: "Prompt caching",
    hint: "Repeated prefix on recommended model",
    barClass: "bg-teal-500",
    dotClass: "bg-teal-500",
  },
  {
    key: "batch",
    label: "Batch pricing",
    hint: "24h async share post-caching",
    barClass: "bg-sky-600",
    dotClass: "bg-sky-600",
  },
  {
    key: "routing",
    label: "Smart routing",
    hint: "Easy real-time traffic to small model",
    barClass: "bg-amber-500",
    dotClass: "bg-amber-500",
  },
  {
    key: "committedCapacity",
    label: "Meterline committed (20%)",
    hint: "Applied last to remaining bill",
    barClass: "bg-[#111318]",
    dotClass: "bg-[#111318]",
  },
];

export function LeverChart({
  currentMonthlyCost,
  optimizedMonthlyCost,
  levers,
}: LeverChartProps) {
  const totalSavings =
    levers.downgrade +
    levers.caching +
    levers.batch +
    levers.routing +
    levers.committedCapacity;

  const maxValue = Math.max(
    ...LEVER_META.map((item) => levers[item.key]),
    1,
  );

  // Stacked spend-composition bar segments relative to currentMonthlyCost
  const safeCurrent = Math.max(currentMonthlyCost, 0.01);

  return (
    <section
      aria-labelledby="lever-chart-heading"
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_1px_2px_rgba(17,19,24,0.04)] sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3
            id="lever-chart-heading"
            className="text-base font-semibold text-[#111318]"
          >
            Savings by lever (sequential, no double-counting)
          </h3>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Every dollar of savings is attributed to the first lever that captures it.
          </p>
        </div>
        <span className="font-mono text-xs font-semibold text-emerald-700">
          {formatCurrency(totalSavings)}/mo total cut
        </span>
      </div>

      {/* Stacked waterfall strip showing Current -> Final */}
      <div className="mt-5">
        <div
          role="img"
          aria-label={`Monthly spend breakdown from ${formatCurrency(currentMonthlyCost)} down to ${formatCurrency(optimizedMonthlyCost)}`}
          className="flex h-4 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]"
        >
          <div
            style={{ width: `${(optimizedMonthlyCost / safeCurrent) * 100}%` }}
            className="h-full bg-slate-300 transition-all duration-300"
            title={`Remaining spend: ${formatCurrency(optimizedMonthlyCost)}/mo`}
          />
          {LEVER_META.map((item) => {
            const val = levers[item.key];
            if (val <= 0) return null;
            return (
              <div
                key={item.key}
                style={{ width: `${(val / safeCurrent) * 100}%` }}
                className={`h-full transition-all duration-300 ${item.barClass}`}
                title={`${item.label}: ${formatCurrency(val)}/mo`}
              />
            );
          })}
        </div>
        <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-[var(--ink-muted)]">
          <span>
            Final bill: <strong className="text-[#111318]">{formatCurrency(optimizedMonthlyCost)}</strong>
          </span>
          <span>
            Current bill: <strong className="text-[#111318]">{formatCurrency(currentMonthlyCost)}</strong>
          </span>
        </div>
      </div>

      {/* Individual lever horizontal bars */}
      <ul className="mt-6 space-y-4">
        {LEVER_META.map((item) => {
          const val = levers[item.key];
          const barPct = totalSavings > 0 ? (val / maxValue) * 100 : 0;
          const shareOfSavings =
            totalSavings > 0 ? (val / totalSavings) * 100 : 0;

          return (
            <li key={item.key} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${item.dotClass}`}
                    aria-hidden="true"
                  />
                  <span className="truncate font-medium text-[#111318]">
                    {item.label}
                  </span>
                  <span className="hidden truncate text-xs text-[var(--ink-muted)] md:inline">
                    — {item.hint}
                  </span>
                </div>
                <div className="flex shrink-0 items-baseline gap-2 font-mono text-xs">
                  <span className="font-semibold text-[#111318]">
                    {formatCurrency(val)}/mo
                  </span>
                  <span className="w-9 text-right text-[var(--ink-muted)]">
                    {formatPercent(shareOfSavings)}
                  </span>
                </div>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
                <div
                  style={{ width: `${val > 0 ? Math.max(barPct, 2) : 0}%` }}
                  className={`h-full rounded-full transition-all duration-300 ${item.barClass}`}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
