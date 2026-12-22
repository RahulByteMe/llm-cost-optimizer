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
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";
const INTAKE_TIMEOUT_MS = 10_000;
const OPENAI_INPUT_RATE_PER_1M = 0.1;
const OPENAI_OUTPUT_RATE_PER_1M = 0.5;
const GEMINI_INPUT_RATE_PER_1M = 0.25;
const GEMINI_OUTPUT_RATE_PER_1M = 1.5;

const rateLimiter = createRateLimiter();
const spendGuard = createDailySpendGuard({
  dailyCapUsd: resolveDailyCapUsd(process.env.INTAKE_DAILY_CAP_USD),
});

function getActiveProvider() {
  if (process.env.GEMINI_API_KEY) {
    return { provider: "gemini", apiKey: process.env.GEMINI_API_KEY, model: GEMINI_MODEL };
  }
  if (process.env.OPENAI_API_KEY) {
    return { provider: "openai", apiKey: process.env.OPENAI_API_KEY, model: INTAKE_MODEL };
  }
  return null;
}

function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || "unknown";
}

function calculateActualCallCost(provider, usage) {
  if (!usage || typeof usage !== "object") return null;
  if (provider === "gemini") {
    const promptTokens = Number(usage.promptTokenCount) || 0;
    const completionTokens = Number(usage.candidatesTokenCount) || 0;
    return (
      (promptTokens / 1_000_000) * GEMINI_INPUT_RATE_PER_1M +
      (completionTokens / 1_000_000) * GEMINI_OUTPUT_RATE_PER_1M
    );
  }
  const promptTokens = Number(usage.prompt_tokens) || 0;
  const completionTokens = Number(usage.completion_tokens) || 0;
  return (
    (promptTokens / 1_000_000) * OPENAI_INPUT_RATE_PER_1M +
    (completionTokens / 1_000_000) * OPENAI_OUTPUT_RATE_PER_1M
  );
}

router.get("/intake/status", (_req, res) => {
  const status = spendGuard.getStatus();
  const active = getActiveProvider();
  res.json({
    enabled: Boolean(active) && status.remainingUsd > 0,
    configured: Boolean(active),
    provider: active?.provider || null,
    model: active?.model || null,
    maxInputChars: MAX_INTAKE_CHARS,
    ...status,
  });
});

async function callIntakeProvider({ active, description, signal }) {
  const systemPrompt = buildIntakeSystemPrompt();

  if (active.provider === "gemini") {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(active.model)}:generateContent`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": active.apiKey,
      },
      signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: description }] }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 900,
          responseMimeType: "application/json",
        },
      }),
    });
    if (!response.ok) return { ok: false, status: response.status };
    const payload = await response.json();
    const rawContent = payload?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || "")
      .join("")
      .trim();
    return { ok: true, rawContent, usage: payload?.usageMetadata };
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${active.apiKey}`,
    },
    signal,
    body: JSON.stringify({
      model: active.model,
      temperature: 0.1,
      max_tokens: 900,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: description },
      ],
    }),
  });
  if (!response.ok) return { ok: false, status: response.status };
  const payload = await response.json();
  const rawContent = payload?.choices?.[0]?.message?.content;
  return { ok: true, rawContent, usage: payload?.usage };
}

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
  const active = getActiveProvider();
  if (!active) {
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

  // 5. Call configured LLM (Gemini or OpenAI) with strict 10s timeout and JSON mode
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), INTAKE_TIMEOUT_MS);

  try {
    const llm = await callIntakeProvider({
      active,
      description: validation.value,
      signal: controller.signal,
    });

    if (!llm.ok) {
      console.error("[intake] upstream error:", active.provider, llm.status);
      return res.status(502).json({
        ok: false,
        fallbackToManual: true,
        error: "AI intake service returned an error. Please use the manual form below.",
      });
    }

    const actualCost = calculateActualCallCost(active.provider, llm.usage);
    if (actualCost !== null) {
      spendGuard.reconcile(budget.reservedUsd, actualCost);
    }

    const parsed = parseIntakeResponse(llm.rawContent);
    if (!parsed.ok) {
      return res.status(422).json({
        ok: false,
        fallbackToManual: true,
        error: `${parsed.error} Please review or enter your workload manually.`,
      });
    }

    return res.json({
      ok: true,
      provider: active.provider,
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
