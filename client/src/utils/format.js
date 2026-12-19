export function formatCurrency(amount) {
  if (!Number.isFinite(amount)) return "$0";
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";
  if (abs === 0) return "$0";
  if (abs < 100) {
    return `${sign}$${abs.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
  return `${sign}$${Math.round(abs).toLocaleString("en-US")}`;
}

export function formatPercent(n) {
  if (!Number.isFinite(n)) return "0%";
  if (n > 0 && n < 1) return "<1%";
  return `${Math.round(n)}%`;
}

export function formatRate(per1M) {
  if (per1M < 0.1) return `$${per1M.toFixed(3).replace(/0$/, "")}`;
  return `$${per1M.toFixed(2)}`;
}
