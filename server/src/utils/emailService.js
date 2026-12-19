function formatUsd(amount) {
  if (!Number.isFinite(amount)) return "$0";
  if (Math.abs(amount) < 100) {
    return `$${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `$${Math.round(amount).toLocaleString("en-US")}`;
}

export async function sendReportEmail({ toEmail, shareUrl, result, wantsCall, wantsPriceAlerts }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return {
      sent: false,
      note: "Report saved. Email skipped because RESEND_API_KEY is not configured on this server.",
    };
  }

  const from = process.env.RESEND_FROM_EMAIL || "TrimLine <onboarding@resend.dev>";
  const annual = formatUsd(result.totals.annualSavings);
  const current = formatUsd(result.totals.currentMonthlyCost);
  const optimized = formatUsd(result.totals.optimizedMonthlyCost);

  const subject = wantsPriceAlerts && result.savingsBand === "minimal"
    ? "Your TrimLine stack is saved for price-drop alerts"
    : `Your TrimLine report: ${annual}/yr in estimated LLM savings`;

  const callNote = wantsCall
    ? `<p style="margin:12px 0;color:#065f46;"><strong>Meterline savings call requested:</strong> our team will follow up at this email with two times to review your routing gateway rollout.</p>`
    : "";

  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#111318;">
      <p style="font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#059669;margin:0 0 8px;">TrimLine by Meterline</p>
      <h1 style="font-size:24px;margin:0 0 12px;">${annual}/year in estimated LLM savings</h1>
      <p style="font-size:14px;color:#525866;margin:0 0 18px;">
        Current spend: <strong>${current}/mo</strong> &rarr; Optimized spend: <strong>${optimized}/mo</strong>.
      </p>
      ${callNote}
      <p style="margin:20px 0;">
        <a href="${shareUrl}" style="display:inline-block;background:#111318;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600;font-size:14px;">
          View &amp; share your report
        </a>
      </p>
      <p style="font-size:12px;color:#525866;margin-top:24px;">
        Privacy note: your email and company name are stripped from the public share link. Only models, volumes, and savings are visible.
      </p>
    </div>
  `;

  const text = [
    `TrimLine by Meterline — ${annual}/year in estimated LLM savings`,
    `Current: ${current}/mo -> Optimized: ${optimized}/mo`,
    wantsCall ? "You requested a Meterline savings call; we'll follow up shortly." : "",
    `View & share your report (email and company stripped): ${shareUrl}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [toEmail],
        subject,
        html,
        text,
      }),
    });

    if (!res.ok) {
      return {
        sent: false,
        note: "Report saved, but the transactional email provider returned an error.",
      };
    }

    return { sent: true, note: "Report link sent to your email." };
  } catch {
    return {
      sent: false,
      note: "Report saved, but could not reach the email provider.",
    };
  }
}
