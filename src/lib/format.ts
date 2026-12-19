export function formatCurrency(amount: number, opts?: { compact?: boolean }): string {
  if (!Number.isFinite(amount)) return "$0";
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";

  if (opts?.compact && abs >= 1_000_000) {
    return `${sign}$${(abs / 1_000_000).toFixed(1)}M`;
  }
  if (opts?.compact && abs >= 10_000) {
    return `${sign}$${(abs / 1_000).toFixed(1)}k`;
  }
  if (abs === 0) return "$0";
  if (abs < 1) return `${sign}$${abs.toFixed(2)}`;
  if (abs < 100) {
    return `${sign}$${abs.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
  return `${sign}$${Math.round(abs).toLocaleString("en-US")}`;
}

export function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return "0";
  return Math.round(n).toLocaleString("en-US");
}

export function formatPercent(n: number): string {
  if (!Number.isFinite(n)) return "0%";
  if (n > 0 && n < 1) return "<1%";
  return `${Math.round(n)}%`;
}

export function formatRate(per1M: number): string {
  if (per1M < 0.1) return `$${per1M.toFixed(3).replace(/0$/, "")}`;
  return `$${per1M.toFixed(2)}`;
}
