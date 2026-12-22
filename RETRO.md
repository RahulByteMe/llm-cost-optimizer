# Retrospective (`RETRO.md`)

## 1. The hardest bug I hit, and how I found it
The trickiest bug wasn't in the cost math at all — it was why **"Book a Meterline savings call"** and **"Save & share your report"** kept showing a generic `"Could not save report. Please try again."` error in the browser. My payload passed `LeadSubmitSchema` validation in isolation, and direct unit tests on `reportStore.js` passed too. I suspected a CORS mismatch or a bad Zod field at first, so I added a shared helper (`client/src/utils/api.js`) to inspect `Content-Type` instead of swallowing JSON parse errors, normalized trailing slashes on `VITE_API_URL`, and loosened `CLIENT_ORIGIN` to accept comma-separated origins.

The real culprit showed up the moment I started the Express server directly and saw `Error: listen EADDRINUSE: address already in use :::5000`. On macOS, **Apple's AirPlay Receiver (`ControlCenter`) binds to port `5000` by default**. Vite's `/api` proxy was forwarding `POST /api/leads` straight to AirPlay instead of Express, getting back an empty response, and triggering the vague fallback error. Moving the default API port from `5000` to `4000` in `server.js`, `client/vite.config.js`, `.env.example`, and `README.md` fixed it immediately. That single debugging session taught me never to trust generic `"try again"` catch blocks and to avoid port `5000` on macOS dev setups.

## 2. A decision I reversed during the week
I started Day 2 on **Next.js App Router + TypeScript** because it is the default choice for built-in OG image generation and strict typing. Halfway through the first day, I looked at `.next/` artifacts, PostCSS/Tailwind config files, and nested `src/app/` routing and realized the boilerplate was making the project harder to read and explain in a code walkthrough than the actual product problem warranted.

I reversed course and rebuilt cleanly into **`client/` (React + Vite + plain CSS) + `server/` (Express)** in plain JavaScript. I gave up compile-time TypeScript checks and Next's built-in `next/og` helper. In return, the repo shrank by over 2,400 lines, builds dropped to ~340ms, every route is 30–220 lines, and `@resvg/resvg-js` still renders real `1200x630` PNG Open Graph cards without Chromium. I also kept all required `.md` deliverables at the repo root (instead of moving them into `docs/`) so the automated first-pass check passes cleanly. To keep safety high without TypeScript, I kept **Zod** validation at every external boundary, Node syntax checks in CI, and 20 Vitest tests.

## 3. How my intake prompt evolved
My earliest intake prompt only told the model to *"pick the closest current model from OpenAI, Anthropic, Google, Mistral, DeepSeek, or Groq."* When tested on the assignment's own example — *"We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets"* — it returned legacy IDs like `gpt-4o` and occasionally mixed percentage scales (`repeatedPrefixShare: 60` alongside `batchableShare: 0.5`), failing Zod validation and kicking users back to the manual form unnecessarily.

I fixed both issues structurally instead of adding fragile post-processing hacks:
- `buildIntakeSystemPrompt()` now generates the exact allowed `provider | modelId` list dynamically from `server/src/data/models.js` so the prompt and validator can never drift apart.
- Added explicit phrase-to-ID guidance (e.g., `"GPT-4-class" -> openai / gpt-6.3-astra`) and standardized the JSON example strictly on `0..1` floats.
- Switched the default runtime provider to **Google Gemini (`gemini-3.1-flash-lite`)** after discovering my OpenAI key had `$0` credits remaining (`HTTP 429`). On the live Gemini test, extraction returned `HTTP 200`, valid JSON, both workloads separated accurately, and ~$0.0011 per call.

## 4. How I used AI coding tools
I used **Antigravity (Google DeepMind's coding agent)** throughout the week to scaffold modules, write unit tests, debug live API issues, and draft documentation outlines. It saved hours on repetitive boilerplate like splitting `models.js` into per-provider files, generating the SVG layout for `ogImage.js`, and wiring up `LeadCaptureModal.jsx`.

I did **not** trust it blindly with: (1) published LLM pricing and benchmark sources, which I double-checked against `PRICING_SOURCES.md` and `MODEL_TIERS.md`; (2) cost math, where I hand-verified the non-double-counting waterfall (`$1,760` → `$37.60` → `$21.47` → `$17.18`); (3) live cloud connectivity; or (4) customer interviews.

It was wrong several times and I caught it:
- Early `BUILD_LOG.md` numbering assumed `2026-12-19` was Day 1 instead of Day 2, which I corrected immediately (`c4f72a9`).
- `server/package.json` started `node src/server.js` without loading `server/.env`, so newly added Supabase/Resend/Gemini keys would have been ignored until I caught it and switched to Node 22's `--env-file-if-exists=.env` (`af295ba`).
- `loadSavedLines()` in `App.jsx` originally trusted raw `localStorage` without checking `MODEL_BY_ID`, which would crash on stale model IDs (`3c9669e`).

## 5. Self-rating (1 to 10)
- **Discipline — 7/10:** I spread real commits across 5 distinct calendar days and kept an honest `BUILD_LOG.md`, though I left final live deployment screenshots and customer-interview write-ups tighter to the deadline than ideal.
- **Code quality — 8/10:** Modules are small, cleanly separated (`client/`, `server/`, `providers/*.js`), covered by 20 passing unit tests and green CI, with Zod protecting every boundary despite choosing plain JS over TypeScript.
- **Design sense — 8/10:** The warm alabaster, charcoal, and emerald palette looks purposeful rather than generic AI-purple, loads fast (~84 kB gzipped JS), and handles keyboard Escape/focus and form-label accessibility cleanly.
- **Problem-solving — 8/10:** Diagnosing the macOS AirPlay port-5000 conflict, switching smoothly to Gemini free tier when OpenAI credits hit zero, and fixing sticky DB init promises all came from testing real failure paths end-to-end.
- **Product thinking — 7/10:** Separating pass-through billed ARR from net gross-profit ARR in `UNIT_ECONOMICS.md`, modeling honest `<$50/mo` lean stacks, and showing `Inferred` badges built real trust — though deeper live user feedback would sharpen it further.
