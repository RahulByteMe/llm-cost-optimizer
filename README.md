# TrimLine — LLM Cost Optimizer (Meterline)

**TrimLine** is a free, no-login LLM API cost optimizer built for Meterline (a fictional company offering committed-use API capacity and a routing gateway). It helps engineering leads, CTOs, and founders compare published per-token pricing across six providers, find quality-matched model downgrades, apply prompt caching, batch pricing, and smart routing without double-counting, and see how much they could save every month and year.

- **Live URL:** https://llm-cost-optimizer-ruddy-ten.vercel.app
- **API URL:** https://trimline-g6d6.onrender.com
- **Repository:** https://github.com/RahulByteMe/llm-cost-optimizer
- **Lighthouse (Mobile):** Performance **99** · Accessibility **100** · Best Practices **96**
- **Demo video:** _Add 60–90s Loom / YouTube walkthrough link before submission_

## Screenshots

| View | Screenshot |
| --- | --- |
| Homepage, Calculator & Meterline CTA | ![Homepage and calculator](screenshots/calculator.jpg) |
| Headline Savings Report | ![Instant savings report](screenshots/results.png) |
| Plain-English Intake Review (`INFERRED` badges) | ![Gemini intake review](screenshots/intake-review.jpg) |
| Extracted Second Workload & Apply Step | ![Extracted nightly tagging workload](screenshots/intake-apply.jpg) |

## Quick start

### 1. Install dependencies

```bash
npm install
npm --prefix server install
npm --prefix client install
```

### 2. Configure environment variables

Copy `.env.example` to `server/.env` (and optionally `client/.env` for production API URL):

| Variable | Where | Purpose |
| --- | --- | --- |
| `PORT` | Server | Express server port (default `4000`) |
| `CLIENT_ORIGIN` | Server | Allowed CORS origin (default `http://localhost:5173`) |
| `OPENAI_API_KEY` | Server | Optional key for `POST /api/intake` (app works fully without it) |
| `INTAKE_MODEL` | Server | Extraction model ID (default `gpt-6-luna`) |
| `INTAKE_DAILY_CAP_USD` | Server | Daily spend cap in USD, hard-ceilinged at `5.00` |
| `DATABASE_URL` | Server | Postgres connection string (Neon/Supabase) for leads & saved reports |
| `RESEND_API_KEY` | Server | Transactional email API key for sending saved report links |
| `RESEND_FROM_EMAIL` | Server | Verified sender address for report emails |
| `VITE_API_URL` | Client | Base URL of the Express server (empty in dev to use Vite proxy) |

### 3. Run locally

Start the API and client in two terminals:

```bash
npm run dev:server   # Express API at http://localhost:4000
npm run dev:client   # React (Vite) UI at http://localhost:5173
```

### 4. Run checks & tests

```bash
npm run lint   # Node syntax checks across server files
npm test       # Vitest unit tests (17 tests)
npm run build  # Vite production build for client/
```

### 5. Deploy

- **Frontend (`client/`):** Connect the repo to Vercel or Netlify, set Root Directory to `client`, Build Command `npm run build`, Output Directory `dist`, and set `VITE_API_URL` to your deployed server URL.
- **Backend (`server/`):** Deploy `server/` to Render, Railway, or Fly.io with Start Command `npm start`, and set `CLIENT_ORIGIN`, `OPENAI_API_KEY`, `INTAKE_DAILY_CAP_USD=5.00`, `DATABASE_URL`, and `RESEND_API_KEY` as server environment variables (never in the client bundle).

## Decisions (5 trade-offs)

1. **React (Vite) + Express in plain JavaScript instead of Next.js App Router + TypeScript**  
   We initially scaffolded Next.js, then simplified to a clean `client/` + `server/` split in plain JS. The trade-off gives up built-in `next/og` and compile-time types, but removes `.next/` magic, keeps the dependency tree tiny, and makes every route and component immediately readable in an interview walkthrough. Zod validates runtime boundaries on the server.
2. **Deterministic cost engine with strict sequential lever order**  
   We never let an LLM compute prices, savings, or model recommendations. Levers run strictly in order: downgrade → prompt caching (on the **recommended** model only) → batch pricing → smart routing (non-batched real-time traffic only) → Meterline 20% committed discount. This produces smaller headline numbers than naive additive calculators, which increases engineer trust.
3. **Conservative Peak rates for DeepSeek & 90% cache hit amortization**  
   DeepSeek publishes both Peak and Off-Peak pricing (Off-Peak is 50% cheaper). We model **Peak** rates as the default and assume a 90% cache hit rate (10% billed at write/miss) rather than 100%, so users aren't burned by optimistic estimates when they move to production.
4. **Hard `$5.00/day` reservation-before-call spend cap**  
   `abuseGuard.js` reserves worst-case call cost (`$0.005`) *before* invoking OpenAI and reconciles actual token usage afterward, with a hard ceiling ignoring env overrides above `$5.00`. In-memory tracking resets on server restart (acceptable for a single-instance MVP; documented for Redis at scale in `ARCHITECTURE.md`).
5. **No charting library for the lever waterfall**  
   The waterfall strip and horizontal lever bars use semantic HTML/CSS instead of Recharts/Chart.js. This gives up fancy hover tooltips, but keeps the entire production client bundle at ~82 kB gzipped JS for fast mobile Lighthouse scores and clean screen-reader accessibility.

## Project structure

- `client/` — React + Vite frontend (`Navbar.jsx`, `PlainEnglishIntake.jsx`, `CostCalculator.jsx`, `Results.jsx`, `CostChart.jsx`)
- `server/` — Express API (`costRoutes.js`, `intakeRoutes.js`, `costCalculator.js`, `intakeSchema.js`, `abuseGuard.js`, `intakePrompt.js`)
- `tests/` — Vitest suites covering cost math, double-counting proof, Zod intake parsing, and abuse protection
- Required assignment docs at repo root: `PRICING_SOURCES.md`, `MODEL_TIERS.md`, `PROMPTS.md`, `TESTS.md`, `LANDING_COPY.md`, `BUILD_LOG.md`, `ARCHITECTURE.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `METRICS.md` (with `RETRO.md` and `CUSTOMER_CONVERSATIONS.md` remaining for the final days)
