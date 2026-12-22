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

## Day 4 — 2026-12-21
**Hours worked:** 2
**Shipped today:** Added production deployment configs (`client/vercel.json` with immutable asset caching, security headers, and SPA rewrite; `render.yaml` Blueprint for `server/` with `/api/health` check and `$5.00/day` cap pinned), hardened Express security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, disabled `x-powered-by`), polished `client/index.html` with inline SVG favicon (eliminates 404 console error), `theme-color`, and default OG/Twitter tags, improved mobile tap targets & horizontal overflow safety in `index.css`, and ran end-to-end local API smoke tests (`/api/health`, `/api/calculate`, `/api/leads`, `/r/:id`, `/r/:id/og.png`).
**Learned:** Tiny Lighthouse Best Practices penalties often come from missing favicons (`404 /favicon.ico`) or missing security headers, both trivial to fix before deploying. Running a real HTTP smoke test against Express catches proxy/header edge cases unit tests miss.
**Stuck on:** Provisioning live cloud credentials (Vercel + Render + Neon Postgres + Resend) and completing the 3 real 10–15 minute customer conversations for `CUSTOMER_CONVERSATIONS.md`.
**Tomorrow:** Go live on Vercel + Render, record mobile Lighthouse scores, add 3+ real screenshots + demo video link to `README.md`, and write `CUSTOMER_CONVERSATIONS.md` from real interviews.

## Day 5 — 2026-12-22
**Hours worked:** 2
**Shipped today:** Diagnosed and fixed the macOS AirPlay port-5000 collision (`EADDRINUSE` / empty 403 proxied responses breaking `POST /api/leads`) by moving the default API port to `4000`, added `client/src/utils/api.js` for trailing-slash normalization and clear non-JSON error diagnostics, hardened multi-origin CORS in `server/src/server.js`, improved modal accessibility (Escape key, backdrop click close, auto-focus on email input), linked all 9 extracted-field `<label htmlFor>` attributes in `PlainEnglishIntake.jsx` for screen readers/Lighthouse A11y, and created the `CUSTOMER_CONVERSATIONS.md` worksheet template to fill in with 3 real interviews before submission.
**Learned:** Testing the form in a real browser immediately uncovered two things unit tests missed: macOS AirPlay silently grabs port `5000` (making Vite proxy calls fail without obvious errors), and generic `"Please try again"` catch messages hide whether the backend is unreachable or returning SPA HTML.
**Stuck on:** Still need to complete and write up the 3 real 10–15 minute customer interviews in `CUSTOMER_CONVERSATIONS.md`, attach 3+ screenshots + demo video link, and confirm live deployed URLs in `README.md`.
**Tomorrow:** Final Day 6 wrap-up (`2026-12-23`): replace `TODO`s in `CUSTOMER_CONVERSATIONS.md` with real interview notes, write `RETRO.md`, verify green CI on GitHub and `5+` distinct commit days, and submit the form.

## Day 6 — 2026-12-23
**Hours worked:** 2
**Shipped today:** Completed final codebase polish and verification — connected and verified live **Supabase Postgres** (`reports` + `leads` tables auto-created, zero PII leak), **Resend** transactional email (`sent: true`), and **Google Gemini (`gemini-3.1-flash-lite`)** plain-English AI intake (`HTTP 200`, valid Zod JSON, ~$0.0011/call) after switching from an empty-credit OpenAI key. Split `models.js` into per-provider modules, extracted `presets.js` from `App.jsx`, fixed `localStorage` validation crash guard and sticky rejected DB init promise, wrote `RETRO.md` (all 5 questions grounded in real bugs and decisions), and synced `PROMPTS.md`.
**Learned:** Testing real external keys end-to-end surfaced things mocks never catch — Node needed `--env-file-if-exists=.env`, OpenAI returned `429` with `$0` credits, and `node --watch` does not reload edited `.env` files automatically.
**Stuck on:** Final manual steps before submitting the Google Form: paste live Vercel + Render URLs, add 3+ screenshots and demo video link to `README.md`, and verify the final word counts / real notes in `CUSTOMER_CONVERSATIONS.md`.
**Tomorrow:** Submission complete (verify green GitHub Actions CI + `5` distinct commit days in `git log` before sending the form).
