# Build Log

Honest daily log for **TrimLine** (Meterline LLM Cost Optimizer assignment). Target completion: 5 build days before the 6-day deadline, with real commits on every build day.

## Day 1 — 2026-12-19
**Hours worked:** 3
**Shipped today:** Initialized the `trimline` repository with Next.js 15 / TypeScript / Vitest config and `.github/workflows/ci.yml`; verified live December 2026 pricing and benchmark references across all six providers (OpenAI, Anthropic, Google Gemini, Mistral AI, DeepSeek, and Meta Llama on Groq) in `PRICING_SOURCES.md` and `MODEL_TIERS.md`; built the typed 19-model catalog (`src/lib/models.ts`), Zod schemas with safe LLM-output parsing (`src/lib/schema.ts`), deterministic non-double-counting cost engine (`src/lib/cost-engine.ts`), and 13 automated unit tests (`tests/cost-engine.test.ts`, `tests/schema.test.ts`, documented in `TESTS.md`).
**Learned:** Real-world pricing cards have quirks you miss if you rely on memory — Mistral Medium 3.5 currently lists higher than Mistral Large 4, DeepSeek retired `v3`/`r1` aliases and splits Peak vs. Off-Peak (so we model Peak conservatively), and Google's implicit caching has no write fee while misses still bill at standard input rates. Modeling caching after downgrade (and computing non-stacking batch/routing marginally) prevents inflated savings claims.
**Stuck on:** Selecting which hosting/database/email trio to provision on Day 4 (leaning Vercel + Neon Postgres + Resend for zero-ops free tier) and confirming customer outreach slots for the 3 required real conversations before Day 5.
**Tomorrow:** Build the Next.js App Router landing page, persistent multi-line workload input form (`localStorage`), and polished results breakdown UI with lever-contribution chart, top-3 model comparison table, and `LANDING_COPY.md`.
