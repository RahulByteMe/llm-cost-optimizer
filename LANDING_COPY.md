# Landing Copy

Copy drafted for the **TrimLine** homepage (free LLM cost optimizer built for Meterline).

## Hero

- **Headline (8 words):** Cut your LLM bill before your next invoice.
- **Subheadline (22 words):** Describe your workloads and get an instant, source-backed savings breakdown across six providers — no login, no black-box math, no double-counted levers.
- **Primary CTA:** Calculate my savings

## Social proof block *(mocked — for layout preview only)*

> **Note:** The quotes and metrics below are **mocked placeholder testimonials** created for the prototype. Replace with real user quotes after launch.

- *"We moved our nightly classification job off our flagship model and saved \$3,400/month the same afternoon."* — **Ananya R.**, Staff Engineer, SupportOps *(mocked)*
- *"Finally a cost calculator that shows caching after downgrade instead of inventing fake 90% savings."* — **Marcus T.**, CTO, Seed-stage SaaS *(mocked)*
- *"Shared the report link with our CFO and got approval to optimize our routing gateway in one Slack thread."* — **Priya K.**, Engineering Lead, FinTech *(mocked)*

## FAQ

### 1. Is my data stored?
No login is required to calculate your savings. Your workload inputs stay in your browser (`localStorage`) so they survive reloads. We only store a report on our server if you explicitly enter your email to save or share a link — and public shared URLs always strip your email and company name.

### 2. How accurate is this?
Every per-token rate comes directly from official provider pricing pages (checked December 19, 2026) and is listed in `PRICING_SOURCES.md`. We apply levers strictly in sequence — downgrade, caching, batch pricing, routing, then committed capacity — so savings are never double-counted. Actual bills can still differ if reasoning models emit extra internal thinking tokens or if your prompt-cache hit rate is lower than 90%.

### 3. Why should I trust your model quality tiers?
We group models into `frontier`, `strong`, and `fast` tiers per task type using public leaderboards (Artificial Analysis Intelligence Index v5.1, LiveBench) and official provider capability docs. Every placement and judgment call is documented transparently in `MODEL_TIERS.md`. You should still run a quick eval on your own prompts before switching production traffic.

### 4. Does this tool use AI to calculate my savings?
No. All cost math, lever ordering, and model recommendations are 100% deterministic TypeScript covered by automated tests. AI is only used optionally in the plain-English intake box to convert your description into editable form fields — and the calculator works completely without it.

### 5. What if my setup is already cheap?
We say so plainly. If your modeled savings are under \$50/month, we tell you your stack is already lean instead of inventing fake recommendations, and offer a price-drop alert when providers cut rates for the models you already run.
