# Go-To-Market Plan (`GTM.md`)

## Exact target user
**Head of Engineering or Staff/Principal Backend Engineer at a Seed to Series B B2B SaaS company (15–120 employees)** whose product ships at least one LLM-powered workflow (support copilot, document extraction, RAG search, or internal agent) spending **$3,000–$40,000/month** on OpenAI or Anthropic APIs. They own reliability and vendor bills, feel pressure from the founder or CFO on gross margin, and do not have a dedicated ML infra team to benchmark models every quarter.

## The moment they need TrimLine
Two triggers drive intent:
1. **Invoice shock:** Monthly OpenAI/Anthropic billing crosses $5k–$10k for the first time, or jumps 40%+ after a feature launch, and the CEO/CFO drops a screenshot in `#eng-leadership` asking, *"Why did this double?"*
2. **Board or pricing review:** Preparing quarterly unit-economics slides and realizing LLM COGS eats 20–35% of ARR.

What they search for: *"cut OpenAI API bill"*, *"LLM prompt caching savings calculator"*, *"Claude vs GPT cost comparison per task"*, *"batch API discount calculator"*, or *"cheaper alternative to flagship LLM for classification"*.

## Where they spend time online
- **Communities:** Hacker News (`Show HN`), `r/LocalLLaMA`, `r/SaaS`, `r/OpenAI`, Indie Hackers, and **Rands Leadership Slack** / **CTO Craft** Slack channels.
- **Newsletters:** *Latent Space*, *TLDR AI*, *Ben's Bites*, *The Pragmatic Engineer*, and *Pointer*.
- **Discord servers:** OpenRouter, LangChain, LlamaIndex, Vercel, and Cursor developer servers (specifically `#cost-optimization`, `#evals`, `#production` channels).
- **X (Twitter) lists:** Builders sharing real API invoices, eval benchmarks, and infrastructure post-mortems (e.g., engineering leads following Artificial Analysis, Simon Willison, Swyx, and Chip Huyen).

## First 100 users in 30 days ($0 paid budget)
1. **Days 1–7 — 25 targeted warm DMs (target: 15 users):** Message Seed–Series B founders/CTOs who recently complained publicly about LLM bills or shared AI demos on X/LinkedIn. Send a pre-filled screenshot of a similar workload ("I modeled your support bot + nightly tagger — looks like ~45% may be prompt caching + batch").
2. **Days 8–14 — `Show HN` + transparent methodology post (target: 45 users):** Publish *"We audited 6 LLM providers' Dec 2026 pricing — here's why naive calculators double-count savings"*, linking directly to TrimLine with zero login wall. Answer every math critique in the comments honestly.
3. **Days 15–21 — Newsletter & Discord seeding (target: 25 users):** Submit the free calculator to *Latent Space*, *TLDR AI*, and *Console.dev* as a developer utility, and share concrete savings breakdowns (using `/r/:id` public cards) in LangChain/LlamaIndex `#production` threads when people ask about token costs.
4. **Days 22–30 — Organic sharing loop (target: 15 users):** Every saved report generates a clean `/r/:id` URL with a `1200x630` PNG card showing annual savings (stripping email and company). Engineers paste those links directly into Slack/X to justify migration work.

## Distribution channel only Meterline could use
**Real anonymized gateway benchmarks ("Bill Roast" reports).** Because Meterline runs a live routing gateway across providers, it can publish monthly aggregate benchmarks (*"Teams spending $15k/mo on ticket tagging saved a median 62% by shifting 70% of traffic to small models + 24h batch"*) and embed a one-click **"Benchmark my stack against similar gateway traffic"** link directly in Meterline's monthly customer invoice emails and partner FinOps dashboards. Standalone calculator sites do not have real routed production traffic to back those claims.

## Good Week-1 numbers
- **200–350** unique visitors
- **40–60** completed calculations (≥ 20% activation)
- **8–12** saved reports with valid work emails (≥ 20% of completed reports)
- **2–4** high-savings users (`>$1,000/mo` savings) clicking **"Book a savings call"**
- **3–5** shared `/r/:id` links generating ≥ 10 referral clicks
