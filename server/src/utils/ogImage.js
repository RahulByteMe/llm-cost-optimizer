import { Resvg } from "@resvg/resvg-js";

function escapeXml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function fmtUsd(amount) {
  if (!Number.isFinite(amount)) return "$0";
  if (Math.abs(amount) < 100) {
    return `$${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `$${Math.round(amount).toLocaleString("en-US")}`;
}

export function renderReportOgSvg(publicReport) {
  const { totals, lines } = publicReport.result;
  const annual = fmtUsd(totals.annualSavings);
  const current = fmtUsd(totals.currentMonthlyCost);
  const optimized = fmtUsd(totals.optimizedMonthlyCost);
  const monthly = fmtUsd(totals.monthlySavings);
  const pct = Math.round(totals.savingsPercent || 0);
  const count = lines.length;

  const safeCurrent = Math.max(totals.currentMonthlyCost, 0.01);
  const barWidth = 1040;
  const remainingW = Math.max(8, Math.round((totals.optimizedMonthlyCost / safeCurrent) * barWidth));
  const downgradeW = Math.round((totals.levers.downgrade / safeCurrent) * barWidth);
  const cachingW = Math.round((totals.levers.caching / safeCurrent) * barWidth);
  const batchW = Math.round((totals.levers.batch / safeCurrent) * barWidth);
  const routingW = Math.round((totals.levers.routing / safeCurrent) * barWidth);
  const meterlineW = Math.max(0, barWidth - remainingW - downgradeW - cachingW - batchW - routingW);

  let x = 80;
  const seg = (w, fill) => {
    if (w <= 0) return "";
    const out = `<rect x="${x}" y="472" width="${w}" height="24" fill="${fill}" />`;
    x += w;
    return out;
  };

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="bar-clip">
      <rect x="80" y="472" width="${barWidth}" height="24" rx="12" />
    </clipPath>
  </defs>

  <rect width="1200" height="630" fill="#111318" />
  <rect x="36" y="36" width="1128" height="558" rx="28" fill="#181c24" stroke="#2b313e" stroke-width="2" />

  <!-- Brand -->
  <rect x="80" y="84" width="44" height="44" rx="12" fill="#10b981" />
  <text x="102" y="114" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-size="24" font-weight="700" fill="#042f2e">T</text>
  <text x="140" y="113" font-family="DejaVu Sans, Arial, sans-serif" font-size="26" font-weight="700" fill="#ffffff">TrimLine</text>
  <text x="276" y="112" font-family="DejaVu Sans, Arial, sans-serif" font-size="18" fill="#94a3b8">by Meterline</text>

  <!-- Percentage pill -->
  <rect x="944" y="88" width="176" height="38" rx="19" fill="#064e3b" />
  <text x="1032" y="113" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-size="18" font-weight="700" fill="#6ee7b7">${escapeXml(`${pct}% reduction`)}</text>

  <!-- Headline -->
  <text x="80" y="196" font-family="DejaVu Sans, Arial, sans-serif" font-size="20" font-weight="600" fill="#6ee7b7" letter-spacing="1.5">ESTIMATED ANNUAL LLM SAVINGS</text>
  <text x="80" y="302" font-family="DejaVu Sans, Arial, sans-serif" font-size="108" font-weight="700" fill="#ffffff">${escapeXml(annual)}</text>

  <!-- Stats row -->
  <text x="80" y="382" font-family="DejaVu Sans, Arial, sans-serif" font-size="17" fill="#94a3b8">CURRENT / MO</text>
  <text x="80" y="422" font-family="DejaVu Sans, Arial, sans-serif" font-size="34" font-weight="700" fill="#e2e8f0">${escapeXml(current)}</text>

  <text x="380" y="382" font-family="DejaVu Sans, Arial, sans-serif" font-size="17" fill="#94a3b8">OPTIMIZED / MO</text>
  <text x="380" y="422" font-family="DejaVu Sans, Arial, sans-serif" font-size="34" font-weight="700" fill="#34d399">${escapeXml(optimized)}</text>

  <text x="720" y="382" font-family="DejaVu Sans, Arial, sans-serif" font-size="17" fill="#94a3b8">MONTHLY SAVINGS</text>
  <text x="720" y="422" font-family="DejaVu Sans, Arial, sans-serif" font-size="34" font-weight="700" fill="#34d399">${escapeXml(monthly)}</text>

  <!-- Stacked bar -->
  <g clip-path="url(#bar-clip)">
    ${seg(remainingW, "#475569")}
    ${seg(downgradeW, "#059669")}
    ${seg(cachingW, "#14b8a6")}
    ${seg(batchW, "#0284c7")}
    ${seg(routingW, "#f59e0b")}
    ${seg(meterlineW, "#a7f3d0")}
  </g>

  <!-- Footer -->
  <text x="80" y="546" font-family="DejaVu Sans, Arial, sans-serif" font-size="18" fill="#94a3b8">${escapeXml(`${count} workload ${count === 1 ? "line" : "lines"} · Sequential non-double-counting math · No login required`)}</text>
  <text x="1120" y="546" text-anchor="end" font-family="DejaVu Sans, Arial, sans-serif" font-size="18" font-weight="600" fill="#cbd5e1">trimline</text>
</svg>`;
}

export function renderReportOgPng(publicReport) {
  const svg = renderReportOgSvg(publicReport);
  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: 1200 },
  });
  return resvg.render().asPng();
}
