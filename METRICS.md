# Metrics (`METRICS.md`)

## North Star metric
**Monthly Qualified High-Savings Leads (MQHSL):** the number of unique teams per month that complete a workload report showing **> `$1,000/month` in estimated savings** *and* submit a valid work email (to save the report or book a Meterline call).

**Why not DAU?** An LLM cost optimizer is an episodic decision tool — most engineers revisit their model pricing once or twice a year during invoice shocks or quarterly planning. Optimizing for daily active users would reward gimmicks rather than real buyer intent. MQHSL aligns directly with Meterline's business goal: capturing high-inefficiency teams whose savings actually justify a routing gateway migration.

## 3 input metrics that drive the North Star
1. **Calculator completion rate (`report_calculated / landing_view`):** Measures whether cold visitors finish entering workloads (either via plain-English intake or manual form). Target: **≥ 25%**.
2. **High-savings qualification rate (`high_savings_report / report_calculated`):** Share of completed reports crossing `$1,000/month` savings. Measures whether our GTM channels attract Meterline's real target user (larger production stacks) vs. hobbyists. Target: **≥ 20%**.
3. **Lead-capture conversion on qualified reports (`lead_submitted_high / high_savings_report`):** Measures trust in the math and strength of the post-result Meterline CTA. Target: **≥ 15%**.

*(Secondary growth-loop metric: **viral share click-through**, tracked via `shared_report_viewed` and `cta_clicked_from_share` on `/r/:id`.)*

## What to instrument first
Before spending a dollar on growth, add lightweight privacy-safe event tracking (PostHog or Plausible — zero prompt text or emails sent in analytics payloads):
- `landing_view` (source/UTM, referrer)
- `intake_submitted` / `intake_succeeded` / `intake_fallback` (latency, Zod error type)
- `report_calculated` (`line_count`, `savings_band`, `source`: `manual` vs `intake` vs `preset`)
- `lead_modal_opened` (`mode`: `save` | `call` | `alert`)
- `lead_submitted` (`savings_band`, `wants_call`, `wants_price_alerts`)
- `report_shared_copied` & `shared_report_viewed` (`report_id`)

## What number would make us change direction
- If **`lead_submitted_high / high_savings_report` stays under 5% after 100 qualified reports**, engineers either distrust the recommendations or don't want to talk to sales. We would pivot the CTA from *"Book a call"* to a **self-serve migration checklist + one-prompt live spot-check** and gate only deeper custom evals behind email.
- If **`high_savings_report / report_calculated` stays under 10% after 300 reports**, our distribution is pulling hobbyists instead of Series A–B engineering leads. We would shift GTM away from general subreddits toward CTO/FinOps communities, invoice-roast outreach, and B2B SaaS newsletters.
