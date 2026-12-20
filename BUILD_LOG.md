# Build Log

Honest daily log for **TrimLine** (Meterline LLM Cost Optimizer assignment). Target completion: 5 build days before the 6-day deadline, with real commits on every build day.

## Day 1 — 2026-12-18
**Hours worked:** 0
**Shipped today:** No commits yet — reviewed the assignment brief and planned the build before initializing the repository on Day 2. *(Update hours/notes if you spent time reading or scoping.)*
**Learned:** First-pass review checks exact root `.md` filenames, `BUILD_LOG.md` format, and commits across 5+ distinct calendar days, so structuring the repo cleanly early matters.
**Stuck on:** Nothing yet.
**Tomorrow:** Initialize the repo, verify current pricing across all 6 providers, build the deterministic cost engine, core UI, AI intake, and reporting flow.

## Day 2 — 2026-12-19
**Hours worked:** 5
**Shipped today:** Initialized `trimline` with verified December 2026 pricing and benchmark references across all six providers (`PRICING_SOURCES.md`, `MODEL_TIERS.md`), deterministic non-double-counting cost engine, Zod intake validation, and 20 automated unit tests (`TESTS.md`). Simplified the repo into a clean **`client/` (React + Vite + plain CSS) + `server/` (Express)** structure in plain JavaScript. Shipped all 6 core MVP features: multi-line workload calculator (`localStorage` persisted), plain-English AI intake with inferred-field review step, graceful manual fallback, per-IP rate limiting and hard `$5.00/day` spend cap (`PROMPTS.md`), results page with sequential lever waterfall chart, lead capture modal (`LeadCaptureModal.jsx`), separated Postgres/local-fallback storage (`reportStore.js`), Resend transactional email (`emailService.js`), public shareable `/r/:id` report URL stripping PII (`reportHtml.js`), and dynamic `1200x630` Open Graph PNG/SVG cards (`ogImage.js`), plus `README.md`, `ARCHITECTURE.md`, and `LANDING_COPY.md`.
**Learned:** Next.js generated `.next/` build artifacts and extra boilerplate that added mental overhead without helping the core product yet. Splitting `client/` and `server/` cleanly makes the architecture immediately legible — and documenting why we chose plain JS over TypeScript keeps the trade-off transparent in `ARCHITECTURE.md`. Also keeping all required `.md` files at the repo root (instead of inside `docs/`) avoids automatic rejection by the first-pass checker.
**Stuck on:** Selecting which hosting/database/email trio to provision for Milestone 4 (leaning Vercel + Neon Postgres + Resend) and confirming customer outreach slots for the 3 required real conversations.
**Tomorrow:** Draft `GTM.md`, `UNIT_ECONOMICS.md`, and `METRICS.md`, and keep booking the 3 real customer interviews.

## Day 3 — 2026-12-20
**Hours worked:** 2
**Shipped today:** Authored the three core entrepreneurial strategy deliverables at the repo root: `GTM.md` (target persona, invoice-shock trigger, exact online channels, concrete 30-day `$0`-budget plan to 100 users, Meterline-only distribution moat via anonymized gateway "Bill Roast" benchmarks, Week-1 targets), `UNIT_ECONOMICS.md` (explicit LTV calculation distinguishing pass-through billed ARR vs. net gross-profit ARR, per-channel CAC including founder/sales time, required funnel conversion rates, and `$1M` ARR in 18 months math), and `METRICS.md` (North Star = Monthly Qualified High-Savings Leads instead of DAU, 3 input metrics, initial event instrumentation list, and clear pivot thresholds).
**Learned:** Distinguishing *pass-through token billing* (`$96k/yr` → 11 logos for `$1M` ARR) from *net gross-profit revenue* (`$26.9k/yr` → 37 logos for `$1M` net ARR) is essential — investors and founders catch sloppy LLM-wrapper ARR math immediately. Running the funnel numbers also showed that `high_savings_report` share matters as much as raw visitor volume.
**Stuck on:** Scheduling the 3 real 10–15 minute customer conversations for `CUSTOMER_CONVERSATIONS.md` and picking final hosting credentials (Vercel/Netlify for `client/`, Render/Railway + Neon Postgres + Resend for `server/`).
**Tomorrow:** Deploy both `client/` and `server/` live, plug in Postgres + Resend + `OPENAI_API_KEY`, run Lighthouse mobile audit (targeting Performance ≥ 85, Accessibility ≥ 90, Best Practices ≥ 90), and update `README.md` with the live URL.
