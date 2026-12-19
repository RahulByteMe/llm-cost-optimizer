import { Router } from "express";
import { z } from "zod";
import { createRateLimiter } from "../utils/abuseGuard.js";
import { calculateWorkloadReport } from "../utils/costCalculator.js";
import { sendReportEmail } from "../utils/emailService.js";
import { WorkloadLineSchema } from "../utils/intakeSchema.js";
import { renderReportOgPng, renderReportOgSvg } from "../utils/ogImage.js";
import { renderPublicReportHtml } from "../utils/reportHtml.js";
import { getPublicReport, saveLeadAndReport } from "../utils/reportStore.js";

const router = Router();
const leadRateLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 5 });

export const LeadSubmitSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").max(160),
  company: z.string().trim().max(100).optional().default(""),
  role: z.string().trim().max(80).optional().default(""),
  spendBand: z
    .enum(["", "<$500", "$500-$2k", "$2k-$10k", "$10k-$50k", "$50k+"])
    .optional()
    .default(""),
  wantsCall: z.boolean().optional().default(false),
  wantsPriceAlerts: z.boolean().optional().default(false),
  lines: z.array(WorkloadLineSchema).min(1).max(20),
});

function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || "unknown";
}

function getPublicBaseUrl(req) {
  if (process.env.PUBLIC_SERVER_URL) {
    return process.env.PUBLIC_SERVER_URL.replace(/\/$/, "");
  }
  const proto = req.headers["x-forwarded-proto"] || req.protocol || "http";
  return `${proto}://${req.get("host")}`;
}

function getAppUrl() {
  return (process.env.CLIENT_ORIGIN || "http://localhost:5173").replace(/\/$/, "");
}

// POST /api/leads — validates lead + workloads, recomputes cost deterministically, saves & emails report
router.post("/api/leads", async (req, res) => {
  const rate = leadRateLimiter.check(getClientIp(req));
  if (!rate.allowed) {
    res.set("Retry-After", String(rate.retryAfterSec));
    return res.status(429).json({
      ok: false,
      error: `Too many save attempts. Please wait ${rate.retryAfterSec}s and try again.`,
    });
  }

  const parsed = LeadSubmitSchema.safeParse(req.body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return res.status(400).json({
      ok: false,
      error: first?.message || "Invalid lead submission.",
    });
  }

  const { email, company, role, spendBand, wantsCall, wantsPriceAlerts, lines } =
    parsed.data;

  // Always recompute cost server-side so client payloads can never tamper with savings numbers.
  const result = calculateWorkloadReport(lines);

  try {
    const { reportId, storage } = await saveLeadAndReport({
      workloads: lines,
      result,
      lead: { email, company, role, spendBand, wantsCall, wantsPriceAlerts },
      ip: getClientIp(req),
    });

    const baseUrl = getPublicBaseUrl(req);
    const publicPath = `/r/${reportId}`;
    const shareUrl = `${baseUrl}${publicPath}`;

    const mail = await sendReportEmail({
      toEmail: email,
      shareUrl,
      result,
      wantsCall,
      wantsPriceAlerts,
    });

    return res.status(201).json({
      ok: true,
      reportId,
      publicPath,
      shareUrl,
      storage,
      emailSent: mail.sent,
      emailNote: mail.note,
    });
  } catch (err) {
    console.error("Failed to save lead/report:", err);
    return res.status(500).json({
      ok: false,
      error: "Could not save your report right now. Please try again shortly.",
    });
  }
});

// GET /api/reports/:id — public JSON report (email & company stripped)
router.get("/api/reports/:id", async (req, res) => {
  try {
    const report = await getPublicReport(req.params.id);
    if (!report) {
      return res.status(404).json({ ok: false, error: "Report not found." });
    }
    return res.json({ ok: true, report });
  } catch (err) {
    console.error("Failed to fetch report:", err);
    return res.status(500).json({ ok: false, error: "Could not load report." });
  }
});

// GET /r/:id/og.svg — crisp vector preview
router.get("/r/:id/og.svg", async (req, res) => {
  try {
    const report = await getPublicReport(req.params.id);
    if (!report) return res.status(404).send("Not found");
    res.set("Content-Type", "image/svg+xml; charset=utf-8");
    res.set("Cache-Control", "public, max-age=86400");
    return res.send(renderReportOgSvg(report));
  } catch (err) {
    console.error("Failed to render OG SVG:", err);
    return res.status(500).send("Error generating image");
  }
});

// GET /r/:id/og.png — real PNG Open Graph image for X/Twitter, Slack, LinkedIn, Discord
router.get("/r/:id/og.png", async (req, res) => {
  try {
    const report = await getPublicReport(req.params.id);
    if (!report) return res.status(404).send("Not found");
    const png = renderReportOgPng(report);
    res.set("Content-Type", "image/png");
    res.set("Cache-Control", "public, max-age=86400");
    return res.send(png);
  } catch (err) {
    console.error("Failed to render OG PNG:", err);
    return res.status(500).send("Error generating image");
  }
});

// GET /r/:id — shareable public report page with full OG + Twitter/X meta tags (no PII)
router.get("/r/:id", async (req, res) => {
  try {
    const report = await getPublicReport(req.params.id);
    if (!report) {
      return res
        .status(404)
        .send("<h1>Report not found</h1><p>This TrimLine report link may be invalid.</p>");
    }

    const baseUrl = getPublicBaseUrl(req);
    const shareUrl = `${baseUrl}/r/${report.id}`;
    const ogImageUrl = `${baseUrl}/r/${report.id}/og.png`;

    res.set("Content-Type", "text/html; charset=utf-8");
    return res.send(
      renderPublicReportHtml({
        publicReport: report,
        shareUrl,
        ogImageUrl,
        appUrl: getAppUrl(),
      }),
    );
  } catch (err) {
    console.error("Failed to render public report:", err);
    return res.status(500).send("Error loading report");
  }
});

export default router;
