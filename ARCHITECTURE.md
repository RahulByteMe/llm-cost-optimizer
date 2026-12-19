# Architecture

## System diagram

```mermaid
flowchart LR
    User["Visitor (Browser)"]
    Client["React + Vite Client\n(client/src)"]
    LS[("Browser localStorage\n(form persistence)")]
    API["Express API Server\n(server/src)"]
    Guard["abuseGuard.js\n(length, IP limit, $5/day cap)"]
    Engine["costCalculator.js\n(deterministic math)"]
    Schema["intakeSchema.js\n(Zod validation)"]
    LLM["OpenAI API\n(gpt-6-luna, JSON mode)"]
    DB[("Postgres / Neon\n(Milestone 4)")]
    Email["Resend Email\n(Milestone 4)"]

    User --> Client
    Client <--> LS
    Client -- "POST /api/intake" --> API
    API --> Guard
    Guard -- "allowed" --> LLM
    LLM -- "raw JSON" --> Schema
    Schema -- "validated lines + inferredFields" --> Client
    Guard -- "blocked / error" --> Client
    Client -- "POST /api/calculate" --> API
    API --> Engine
    Client -. "local instant preview" .-> Engine
    API -. "save lead & public report" .-> DB
    API -. "send report link" .-> Email
```

## Data flow: plain-English input to final report

1. **Input capture:** A visitor arrives cold with no login and either fills the manual multi-line form (`CostCalculator.jsx`) or types a free-text description in `PlainEnglishIntake.jsx`. Manual edits persist immediately to `localStorage` (`trimline:workloads:v1`).
2. **Optional AI intake (`POST /api/intake`):**
   - Server validates input length (`10–1500` chars).
   - `abuseGuard.js` checks the per-IP fixed-window limit (`10 req/min`).
   - If `OPENAI_API_KEY` is missing, the server returns `503` with `fallbackToManual: true`.
   - `abuseGuard.js` reserves worst-case cost (`$0.005`) against the hard `$5.00/day` UTC budget.
   - Server calls `gpt-6-luna` with `temperature: 0.1`, `max_tokens: 900`, `response_format: { type: "json_object" }`, and a `10s` `AbortController` timeout.
   - Actual usage tokens reconcile the spend ledger; raw output passes through `parseIntakeResponse()` (Zod schema verifying catalog existence and provider/model consistency).
   - Any failure returns a clear user-facing error with `fallbackToManual: true`.
3. **Human review step:** Validated lines render in an editable review card inside `PlainEnglishIntake.jsx`. Every AI-estimated parameter is flagged with an amber **`Inferred`** badge. Editing a field clears its badge. **No cost calculation runs until the user explicitly clicks "Apply to calculator."**
4. **Deterministic calculation (`costCalculator.js`):**
   - Runs pure JavaScript with zero LLM calls and zero double-counting:
     1. **Model downgrade** → cheapest model meeting quality tier for that task
     2. **Prompt caching** → evaluated on the *recommended* model only (90% hit / 10% write-or-miss)
     3. **Batch pricing** → applied to remaining post-cache cost for the async share
     4. **Smart routing** → applied strictly to non-batched real-time traffic remaining after caching
     5. **Meterline committed capacity** → flat 20% off the already-optimized bill
5. **Results presentation (`Results.jsx` + `CostChart.jsx`):** Renders headline monthly/annual savings, dynamic honest CTA (`>$1,000/mo` Meterline callout vs `<$50/mo` lean-stack notice), sequential lever waterfall chart, per-line breakdown, top-3 model comparison table, and collapsible methodology/assumptions.
6. **Lead capture & sharing (Milestone 4):** Email capture persists leads and strips email/company from public `/r/:id` URLs with dynamic Open Graph preview images and Resend transactional links.

## Why we chose this stack

- **React 19 + Vite (`client/`):** Fast sub-second builds, simple mental model, zero framework magic or `.next/` artifacts, small ~82 kB gzipped production bundle with plain CSS custom properties.
- **Express 4 (`server/`):** Lightweight, universally understood HTTP router with clean middleware boundaries for CORS, JSON body size caps (`64kb`), trust-proxy IP extraction, and isolated routes (`costRoutes.js`, `intakeRoutes.js`).
- **Plain JavaScript (`.jsx` / `.js`):** The assignment strongly prefers TypeScript but allows plain JS when justified. We chose plain JS after an initial Next.js/TS draft felt over-engineered for an MVP of this size and harder to scan quickly in a Round 3 code walkthrough. To keep safety high without a compile step, **Zod** validates every external boundary (user request payloads, LLM JSON output, and `models.js` membership), **Node syntax checks** run in CI (`npm run lint`), and **Vitest** covers 17 unit tests across core math, schema parsing, and abuse limits.
- **Catalog parity note:** `models.js` and `costCalculator.js` live in both `server/src/` and `client/src/` so the client can deploy independently (Vercel/Netlify) and render instant local previews without network lag. Adding a shared build step or monorepo package is an easy cleanup once the API grows.

## How LLM cost and latency are bounded

- **Cheap extraction model:** Defaults to `gpt-6-luna` (`$0.10` input / `$0.50` output per 1M tokens) — ~80× cheaper than flagship models.
- **Bounded input & output:** `description` capped at `1500` chars; `max_tokens: 900` caps worst-case completion cost.
- **Strict timeout:** `AbortController` aborts any upstream LLM call after `10` seconds and falls back to the manual form.
- **Per-IP rate limiting:** `10` requests per `60`-second window per client IP (with `trust proxy` enabled for hosted proxies).
- **Hard `$5.00/day` spend cap:** `resolveDailyCapUsd()` clamps any env override to at most `$5.00`. Cost is reserved *before* sending the HTTP call so concurrent traffic cannot overshoot the budget. Reconciled down when actual token usage is lower; resets automatically at UTC midnight.
- **Graceful zero-AI mode:** Removing `OPENAI_API_KEY` disables only the intake box while the full calculator, cost engine, and reports stay 100% functional.

## What we'd change to handle 10,000 reports/day

At ~10,000 reports/day (~7/min average, ~50–100/min peak):

1. **Shared Redis state for abuse protection:** Move the in-memory `rateLimiter` and `spendGuard` into Redis (e.g. Upstash) with atomic `INCRBY` / Lua scripts so limits hold accurately across multiple server replicas and restarts.
2. **Database pooling & indexing:** Run Postgres (Neon/Supabase) with PgBouncer pooling, index `reports(slug)` and `leads(email, created_at)`, and separate `public_reports` from private `lead_contacts` at the schema level so PII can never leak into a public query by accident.
3. **Async queue for email & alerts:** Push Resend emails and future price-change alert fanout onto a background queue (BullMQ / SQS / Cloudflare Queues) with retries and dead-letter handling so API latency stays flat.
4. **CDN-cached OG images & reports:** Render shareable report OG PNGs once per report ID (via Satori/`resvg`), cache in object storage + CDN with immutable headers, and serve static HTML/JSON from edge cache.
5. **Single source of truth for catalog & pricing:** Move `models.js` and `costCalculator.js` into a shared workspace package (with TypeScript or JSDoc type-checking) and add a scheduled CI job that flags drift against provider pricing pages.
6. **Observability & prompt evals:** Log structured request latency, Zod validation failure rate, cache-hit rate, and daily spend metrics (Prometheus/OTel/Axiom). Add a golden-set eval suite of 30+ real plain-English workloads that runs before any prompt or model change ships.
