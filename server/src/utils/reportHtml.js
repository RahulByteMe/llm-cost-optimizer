function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fmtUsd(amount) {
  if (!Number.isFinite(amount)) return "$0";
  if (Math.abs(amount) < 100) {
    return `$${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `$${Math.round(amount).toLocaleString("en-US")}`;
}

export function renderPublicReportHtml({ publicReport, shareUrl, ogImageUrl, appUrl }) {
  const { id, createdAt, workloads, result } = publicReport;
  const { totals, lines, savingsBand } = result;

  const annual = fmtUsd(totals.annualSavings);
  const monthly = fmtUsd(totals.monthlySavings);
  const current = fmtUsd(totals.currentMonthlyCost);
  const optimized = fmtUsd(totals.optimizedMonthlyCost);
  const pct = Math.round(totals.savingsPercent || 0);

  const title = `${annual}/yr in estimated LLM savings — TrimLine Report`;
  const description = `Current spend ${current}/mo -> optimized ${optimized}/mo (${pct}% cut) across ${lines.length} workload ${lines.length === 1 ? "line" : "lines"}. No double-counted levers.`;

  const lineCards = lines
    .map((line, i) => {
      const wl = workloads[i];
      const volumeText = wl
        ? `${Number(wl.requestsPerMonth).toLocaleString("en-US")} req/mo · ${wl.avgInputTokens} in / ${wl.avgOutputTokens} out tokens`
        : "";
      return `
        <article class="card">
          <div class="row">
            <div>
              <h3>${escapeHtml(line.label)}</h3>
              <p class="muted small">${escapeHtml(volumeText)}</p>
            </div>
            <span class="pill">Save ${escapeHtml(fmtUsd(line.totalMonthlySavings))}/mo</span>
          </div>
          <p class="change">
            <strong>${escapeHtml(line.currentModelName)}</strong> (${escapeHtml(fmtUsd(line.currentMonthlyCost))})
            &rarr;
            <strong class="green">${escapeHtml(line.recommendedModelName)}</strong> (${escapeHtml(fmtUsd(line.optimizedMonthlyCost))} final)
          </p>
          <p class="reason">${escapeHtml(line.oneSentenceReason)}</p>
        </article>
      `;
    })
    .join("");

  const leverRows = [
    ["Model downgrade", totals.levers.downgrade, "#059669"],
    ["Prompt caching", totals.levers.caching, "#14b8a6"],
    ["Batch pricing (24h)", totals.levers.batch, "#0284c7"],
    ["Smart routing", totals.levers.routing, "#f59e0b"],
    ["Meterline committed (20%)", totals.levers.committedCapacity, "#111318"],
  ]
    .map(([label, value, color]) => {
      const width =
        totals.monthlySavings > 0
          ? Math.max(value > 0 ? 2 : 0, Math.round((value / totals.monthlySavings) * 100))
          : 0;
      return `
        <div class="lever">
          <div class="row small">
            <span><i style="background:${color}"></i>${escapeHtml(label)}</span>
            <strong>${escapeHtml(fmtUsd(value))}/mo</strong>
          </div>
          <div class="track"><div class="fill" style="width:${width}%;background:${color}"></div></div>
        </div>
      `;
    })
    .join("");

  const dateLabel = createdAt ? new Date(createdAt).toLocaleDateString("en-US", { dateStyle: "medium" }) : "";

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />

    <!-- Open Graph / Slack / LinkedIn -->
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="TrimLine by Meterline" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${escapeHtml(shareUrl)}" />
    <meta property="og:image" content="${escapeHtml(ogImageUrl)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />

    <!-- Twitter / X -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(ogImageUrl)}" />

    <style>
      *{box-sizing:border-box}
      body{margin:0;background:#fafaf8;color:#111318;font-family:ui-sans-serif,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;line-height:1.5}
      .wrap{max-width:760px;margin:0 auto;padding:28px 20px 60px}
      .top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:24px;flex-wrap:wrap}
      .brand{font-weight:800;font-size:18px;text-decoration:none;color:#111318}
      .btn{display:inline-block;background:#111318;color:#fff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:600;font-size:13px}
      .hero{background:#111318;color:#fff;border-radius:18px;padding:28px;margin-bottom:18px}
      .kicker{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#6ee7b7}
      .big{font-size:clamp(34px,6vw,52px);font-weight:800;margin:8px 0 6px;font-variant-numeric:tabular-nums}
      .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:20px;padding-top:16px;border-top:1px solid #2b313e}
      .stats span{display:block;font-size:11px;color:#94a3b8;text-transform:uppercase}
      .stats strong{font-size:20px;font-variant-numeric:tabular-nums}
      .card{background:#fff;border:1px solid #e4e2dc;border-radius:14px;padding:18px;margin-top:14px}
      .row{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap}
      h2{font-size:16px;margin:24px 0 6px}
      h3{font-size:15px;margin:0}
      .muted{color:#525866}.small{font-size:12px;margin:2px 0 0}
      .pill{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;border-radius:999px;padding:3px 10px;font-size:12px;font-weight:700;white-space:nowrap}
      .green{color:#059669}
      .change{font-size:13px;margin:10px 0 4px}
      .reason{font-size:13px;color:#334155;margin:0}
      .lever{margin-top:12px}
      .lever i{display:inline-block;width:9px;height:9px;border-radius:999px;margin-right:7px}
      .track{height:8px;background:#f3f2ee;border-radius:999px;overflow:hidden;margin-top:4px}
      .fill{height:100%;border-radius:999px}
      .footer{margin-top:32px;font-size:12px;color:#525866;text-align:center}
      @media(max-width:520px){.stats{grid-template-columns:1fr 1fr}}
    </style>
  </head>
  <body>
    <main class="wrap">
      <div class="top">
        <a class="brand" href="${escapeHtml(appUrl)}">TrimLine <span class="muted" style="font-weight:500;font-size:13px">by Meterline</span></a>
        <a class="btn" href="${escapeHtml(appUrl)}">Run your own analysis &rarr;</a>
      </div>

      <section class="hero">
        <span class="kicker">Shared cost report · ID ${escapeHtml(id)}</span>
        <div class="big">${escapeHtml(annual)} <span style="font-size:18px;font-weight:500;color:#cbd5e1">/year saved</span></div>
        <p style="margin:0;color:#cbd5e1;font-size:14px">
          ${savingsBand === "minimal" ? "This stack is already lean — under $50/mo left on the table." : `Estimated ${pct}% reduction across ${lines.length} workload ${lines.length === 1 ? "line" : "lines"} with sequential non-double-counting math.`}
        </p>
        <div class="stats">
          <div><span>Current / mo</span><strong>${escapeHtml(current)}</strong></div>
          <div><span>Optimized / mo</span><strong style="color:#34d399">${escapeHtml(optimized)}</strong></div>
          <div><span>Monthly savings</span><strong style="color:#34d399">${escapeHtml(monthly)}</strong></div>
        </div>
      </section>

      <section class="card">
        <h3 style="margin-bottom:4px">Savings by lever</h3>
        ${leverRows}
      </section>

      <h2>Workload breakdown</h2>
      ${lineCards}

      <p class="footer">
        Generated ${escapeHtml(dateLabel)} · Email and company name are stripped from public report URLs.<br />
        Want your own free breakdown? <a href="${escapeHtml(appUrl)}" style="color:#059669;font-weight:600">Open TrimLine</a>
      </p>
    </main>
  </body>
</html>`;
}
