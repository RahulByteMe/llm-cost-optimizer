# Automated Tests

This file lists every automated test in the repository, what it covers, and how to run it.

## How to run

```bash
npm test            # runs all Vitest tests (same as CI)
npm run test:watch  # watch mode
npm run lint        # Node syntax check on server files
npm run build       # Vite production build for client/
```

## Test inventory (20 tests total)

### `tests/costCalculator.test.js` (8 tests)
1. **Base monthly cost** — verifies per-token pricing arithmetic (`gpt-6.3-astra`: 1M input @ `$8` + 0.5M output @ `$40` = `$28.00`).
2. **Long-context pricing tier** — verifies `claude-haiku-5.5` switches from `$0.10/$0.50` to `$0.50/$2.50` above 100K input tokens.
3. **Non-double-counting waterfall proof** — verifies exact additive invariant (`currentMonthlyCost - sum(levers) === optimizedMonthlyCost`), caching runs on the recommended model (not the replaced one), and Meterline's 20% discount applies only after routing.
4. **Classification downgrade & unsupported levers** — verifies nightly ticket tagging downgrades to `llama-3.1-8b-instant` with caching, batch, and routing set to `$0`.
5. **Quality requirement guard ("must stay frontier")** — verifies agentic frontier workloads never downgrade below the `frontier` tier.
6. **Honest minimal-savings detection** — verifies already-efficient small workloads return `savingsBand: "minimal"` (`< $50/mo`).
7. **High-savings band detection** — verifies multi-line unoptimized workloads above `$1,000/mo` return `savingsBand: "high"` with `annualSavings = monthlySavings * 12`.
8. **Top 3 alternatives** — verifies 3 eligible alternatives are returned with exact `deltaFromCurrent`.

### `tests/intakeSchema.test.js` (5 tests)
1. **Valid JSON + inferred fields** — preserves `inferredFields` markers after Zod validation.
2. **Markdown fence stripping** — unwraps ` ```json ... ``` ` responses cleanly.
3. **Malformed JSON fallback** — returns a clear error without throwing.
4. **Hallucinated model & provider mismatch rejection** — catches invalid model IDs and wrong provider pairings.
5. **Out-of-range numeric validation** — rejects invalid shares such as `batchableShare: 1.5`.

### `tests/abuseGuard.test.js` (4 tests)
1. **Per-IP rate limiter** — blocks after max requests per window, leaves other IPs unaffected, and resets after window expiry.
2. **Hard daily spend cap & UTC rollover** — blocks when cap is hit, reconciles actual cost cleanly, and resets on a new UTC day.
3. **Hard `$5.00` ceiling enforcement** — ignores env values above `$5.00/day` and defaults safely when unset.
4. **Input length validation** — rejects empty, too-short, and oversized (`>1500` char) descriptions.

### `tests/reports.test.js` (3 tests)
1. **PII stripping** — confirms email, company, and unexpected keys never enter `buildPublicReportPayload()`.
2. **Dynamic OG SVG generation** — confirms the `1200x630` preview includes branding, savings figures, and no `undefined` placeholders.
3. **Public report HTML & XSS escaping** — confirms `og:image`, `twitter:card`, and safe HTML escaping on workload labels.
