import { describe, expect, it } from "vitest";
import {
  HARD_MAX_DAILY_CAP_USD,
  MAX_INTAKE_CHARS,
  createDailySpendGuard,
  createRateLimiter,
  resolveDailyCapUsd,
  validateIntakeDescription,
} from "../server/src/utils/abuseGuard.js";

describe("abuseGuard", () => {
  it("enforces per-IP rate limit and resets after window expires", () => {
    const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 2 });
    const t0 = Date.UTC(2026, 11, 19, 10, 0, 0);

    expect(limiter.check("1.2.3.4", t0).allowed).toBe(true);
    expect(limiter.check("1.2.3.4", t0 + 1000).allowed).toBe(true);

    const blocked = limiter.check("1.2.3.4", t0 + 2000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);

    // Different IP is unaffected.
    expect(limiter.check("5.6.7.8", t0 + 2000).allowed).toBe(true);

    // Same IP works again once the window rolls over.
    expect(limiter.check("1.2.3.4", t0 + 60_001).allowed).toBe(true);
  });

  it("blocks spend above the daily cap and resets on a new UTC day", () => {
    const guard = createDailySpendGuard({
      dailyCapUsd: 0.01,
      estimatedCallCostUsd: 0.005,
    });
    const day1 = Date.UTC(2026, 11, 19, 23, 59, 0);
    const day2 = Date.UTC(2026, 11, 20, 0, 0, 5);

    const first = guard.reserve(0.005, day1);
    const second = guard.reserve(0.005, day1);
    const third = guard.reserve(0.005, day1);

    expect(first.allowed).toBe(true);
    expect(second.allowed).toBe(true);
    expect(third.allowed).toBe(false);
    expect(third.remainingUsd).toBe(0);

    // Reconcile down to actual lower cost frees budget on the same day.
    guard.reconcile(0.005, 0.001, day1);
    expect(guard.getStatus(day1).remainingUsd).toBeGreaterThan(0);

    // Next UTC day starts fresh.
    expect(guard.reserve(0.005, day2).allowed).toBe(true);
    expect(guard.getStatus(day2).dayUtc).toBe("2026-12-20");
  });

  it("never allows env config to raise the daily cap above $5.00", () => {
    expect(resolveDailyCapUsd("999")).toBe(HARD_MAX_DAILY_CAP_USD);
    expect(resolveDailyCapUsd("")).toBe(HARD_MAX_DAILY_CAP_USD);
    expect(resolveDailyCapUsd("2.50")).toBe(2.5);
  });

  it("rejects empty, too-short, and oversized descriptions", () => {
    expect(validateIntakeDescription("").ok).toBe(false);
    expect(validateIntakeDescription("hi").ok).toBe(false);
    expect(validateIntakeDescription("a".repeat(MAX_INTAKE_CHARS + 1)).ok).toBe(false);
    expect(
      validateIntakeDescription(
        "We run 40k support chats a month on GPT-4-class models.",
      ).ok,
    ).toBe(true);
  });
});
