import { Router } from "express";
import {
  MAX_INTAKE_CHARS,
  createDailySpendGuard,
  createRateLimiter,
  resolveDailyCapUsd,
  validateIntakeDescription,
} from "../utils/abuseGuard.js";
import { buildIntakeSystemPrompt } from "../utils/intakePrompt.js";
import { parseIntakeResponse } from "../utils/intakeSchema.js";

const router = Router();

const INTAKE_MODEL = process.env.INTAKE_MODEL || "gpt-6-luna";
const INTAKE_TIMEOUT_MS = 10_000;
const INTAKE_INPUT_RATE_PER_1M = 0.1;
const INTAKE_OUTPUT_RATE_PER_1M = 0.5;

const rateLimiter = createRateLimiter();
const spendGuard = createDailySpendGuard({
  dailyCapUsd: resolveDailyCapUsd(process.env.INTAKE_DAILY_CAP_USD),
});

function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || "unknown";
}

function calculateActualCallCost(usage) {
  if (!usage || typeof usage !== "object") return null;
  const promptTokens = Number(usage.prompt_tokens) || 0;
  const completionTokens = Number(usage.completion_tokens) || 0;
  return (
    (promptTokens / 1_000_000) * INTAKE_INPUT_RATE_PER_1M +
    (completionTokens / 1_000_000) * INTAKE_OUTPUT_RATE_PER_1M
  );
}

router.get("/intake/status", (_req, res) => {
  const status = spendGuard.getStatus();
  const hasKey = Boolean(process.env.OPENAI_API_KEY);
  res.json({
    enabled: hasKey && status.remainingUsd > 0,
    configured: hasKey,
    maxInputChars: MAX_INTAKE_CHARS,
    ...status,
  });
});

router.post("/intake", async (req, res) => {
  // 1. Validate description length
  const validation = validateIntakeDescription(req.body?.description);
  if (!validation.ok) {
    return res.status(400).json({
      ok: false,
      fallbackToManual: true,
      error: validation.error,
    });
  }

  // 2. Per-IP rate limit
  const rate = rateLimiter.check(getClientIp(req));
  if (!rate.allowed) {
    res.set("Retry-After", String(rate.retryAfterSec));
    return res.status(429).json({
      ok: false,
      fallbackToManual: true,
      error: `Too many requests from your IP. Try again in ${rate.retryAfterSec}s or use the manual form below.`,
    });
  }

  // 3. Check API key availability (AI optional by design)
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      ok: false,
      fallbackToManual: true,
      error: "Plain-English AI intake is currently turned off (no server API key configured). Use the manual form below.",
    });
  }

  // 4. Hard $5/day spend cap reservation
  const budget = spendGuard.reserve();
  if (!budget.allowed) {
    return res.status(429).json({
      ok: false,
      fallbackToManual: true,
      error: `Daily AI intake safety cap reached ($${budget.dailyCapUsd.toFixed(2)}/day). Please use the manual form below — all calculations work identically without AI.`,
    });
  }

  // 5. Call LLM with strict timeout and structured JSON output
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), INTAKE_TIMEOUT_MS);

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: INTAKE_MODEL,
        temperature: 0.1,
        max_tokens: 900,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: buildIntakeSystemPrompt() },
          { role: "user", content: validation.value },
        ],
      }),
    });

    if (!response.ok) {
      return res.status(502).json({
        ok: false,
        fallbackToManual: true,
        error: "AI intake service returned an error. Please use the manual form below.",
      });
    }

    const payload = await response.json();
    const actualCost = calculateActualCallCost(payload?.usage);
    if (actualCost !== null) {
      spendGuard.reconcile(budget.reservedUsd, actualCost);
    }

    const rawContent = payload?.choices?.[0]?.message?.content;
    const parsed = parseIntakeResponse(rawContent);
    if (!parsed.ok) {
      return res.status(422).json({
        ok: false,
        fallbackToManual: true,
        error: `${parsed.error} Please review or enter your workload manually.`,
      });
    }

    return res.json({
      ok: true,
      data: parsed.data,
      remainingBudgetUsd: spendGuard.getStatus().remainingUsd,
    });
  } catch (err) {
    const isTimeout = err?.name === "AbortError";
    return res.status(isTimeout ? 504 : 502).json({
      ok: false,
      fallbackToManual: true,
      error: isTimeout
        ? "AI intake timed out after 10 seconds. Please use the manual form below."
        : "Could not reach the AI intake service. Please use the manual form below.",
    });
  } finally {
    clearTimeout(timer);
  }
});

export default router;
