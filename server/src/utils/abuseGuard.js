// Abuse protection for the LLM intake endpoint:
// 1. Maximum input length
// 2. Per-IP fixed-window rate limiting
// 3. Hard daily spend cap capped at $5.00 USD/day regardless of env config

export const MAX_INTAKE_CHARS = 1500;
export const MIN_INTAKE_CHARS = 10;
export const HARD_MAX_DAILY_CAP_USD = 5.0;
export const RATE_LIMIT_WINDOW_MS = 60_000;
export const RATE_LIMIT_MAX_REQUESTS = 10;

// Conservative worst-case cost reservation per request (input + 900 output tokens on gpt-6-luna,
// with generous buffer so concurrent requests cannot overshoot the daily cap).
export const ESTIMATED_CALL_COST_USD = 0.005;

export function resolveDailyCapUsd(envValue) {
  const parsed = Number.parseFloat(envValue ?? "");
  if (!Number.isFinite(parsed) || parsed <= 0) return HARD_MAX_DAILY_CAP_USD;
  return Math.min(parsed, HARD_MAX_DAILY_CAP_USD);
}

export function getUtcDayKey(nowMs = Date.now()) {
  return new Date(nowMs).toISOString().slice(0, 10);
}

export function createRateLimiter({
  windowMs = RATE_LIMIT_WINDOW_MS,
  maxRequests = RATE_LIMIT_MAX_REQUESTS,
} = {}) {
  const hits = new Map();

  function check(ip, nowMs = Date.now()) {
    const key = ip || "unknown";
    const entry = hits.get(key);

    if (!entry || nowMs >= entry.resetAt) {
      hits.set(key, { count: 1, resetAt: nowMs + windowMs });
      return { allowed: true, remaining: maxRequests - 1, retryAfterSec: 0 };
    }

    if (entry.count >= maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - nowMs) / 1000)),
      };
    }

    entry.count += 1;
    return {
      allowed: true,
      remaining: maxRequests - entry.count,
      retryAfterSec: 0,
    };
  }

  function reset() {
    hits.clear();
  }

  return { check, reset };
}

export function createDailySpendGuard({
  dailyCapUsd = HARD_MAX_DAILY_CAP_USD,
  estimatedCallCostUsd = ESTIMATED_CALL_COST_USD,
} = {}) {
  const cap = resolveDailyCapUsd(String(dailyCapUsd));
  let currentDay = getUtcDayKey();
  let spentUsd = 0;

  function rollIfNewDay(nowMs = Date.now()) {
    const today = getUtcDayKey(nowMs);
    if (today !== currentDay) {
      currentDay = today;
      spentUsd = 0;
    }
  }

  function reserve(amountUsd = estimatedCallCostUsd, nowMs = Date.now()) {
    rollIfNewDay(nowMs);
    if (spentUsd + amountUsd > cap + 1e-9) {
      return {
        allowed: false,
        spentUsd,
        remainingUsd: Math.max(0, cap - spentUsd),
        dailyCapUsd: cap,
      };
    }
    spentUsd += amountUsd;
    return {
      allowed: true,
      reservedUsd: amountUsd,
      spentUsd,
      remainingUsd: Math.max(0, cap - spentUsd),
      dailyCapUsd: cap,
    };
  }

  function reconcile(reservedUsd, actualUsd, nowMs = Date.now()) {
    rollIfNewDay(nowMs);
    if (!Number.isFinite(actualUsd) || actualUsd < 0) return;
    spentUsd = Math.max(0, spentUsd - reservedUsd + actualUsd);
  }

  function getStatus(nowMs = Date.now()) {
    rollIfNewDay(nowMs);
    return {
      dayUtc: currentDay,
      spentUsd: Number(spentUsd.toFixed(4)),
      remainingUsd: Number(Math.max(0, cap - spentUsd).toFixed(4)),
      dailyCapUsd: cap,
    };
  }

  function reset(nowMs = Date.now()) {
    currentDay = getUtcDayKey(nowMs);
    spentUsd = 0;
  }

  return { reserve, reconcile, getStatus, reset };
}

export function validateIntakeDescription(description) {
  if (typeof description !== "string") {
    return { ok: false, error: "Please enter a short plain-English description of your workload." };
  }
  const trimmed = description.trim();
  if (trimmed.length < MIN_INTAKE_CHARS) {
    return {
      ok: false,
      error: `Please write at least ${MIN_INTAKE_CHARS} characters describing your workload.`,
    };
  }
  if (trimmed.length > MAX_INTAKE_CHARS) {
    return {
      ok: false,
      error: `Description is too long (${trimmed.length}/${MAX_INTAKE_CHARS} characters). Please shorten it.`,
    };
  }
  return { ok: true, value: trimmed };
}
