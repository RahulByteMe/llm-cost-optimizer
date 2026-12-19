# Pricing Sources

Every per-token price used by TrimLine's deterministic cost engine (`src/lib/models.ts`) is listed below with its official documentation URL and verification date. All prices are in **USD per 1 million tokens** unless noted otherwise.

> Note on spot-checking: DeepSeek lists both Peak and Off-Peak rates; we use **Peak** rates as a conservative baseline so the calculator never overstates savings. Models with tiered long-context pricing apply the standard short-context rate up to their published threshold and switch automatically when `avgInputTokens` exceeds that threshold.

## OpenAI
- `gpt-6.3-astra`: input $8.00 / output $40.00 per 1M tokens (≤272K input; >272K is $16.00 / $60.00) — https://openai.com/api/pricing/ — checked 2026-12-19
- `gpt-6.2-sol`: input $2.00 / output $10.00 per 1M tokens (≤272K input; >272K is $4.00 / $15.00) — https://openai.com/api/pricing/ — checked 2026-12-19
- `gpt-6-luna`: input $0.10 / output $0.50 per 1M tokens (≤272K input; >272K is $0.20 / $0.75) — https://openai.com/api/pricing/ — checked 2026-12-19
- Prompt caching (30m TTL write / read):
  - `gpt-6.3-astra`: write $10.00 / read $0.40 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-19
  - `gpt-6.2-sol`: write $2.50 / read $0.10 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-19
  - `gpt-6-luna`: write $0.125 / read $0.01 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-19
- Batch API: 50% discount on standard input and output tokens (24-hour turnaround) — https://openai.com/api/pricing/ — checked 2026-12-19

## Anthropic
- `claude-fable-5.2`: input $8.00 / output $40.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-19
- `claude-opus-5.5`: input $4.00 / output $20.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-19
- `claude-sonnet-5.5`: input $2.00 / output $10.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-19
- `claude-haiku-5.5`: input $0.10 / output $0.50 per 1M tokens (≤100K input; >100K is $0.50 / $2.50) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-19
- Prompt caching (5-minute TTL write = 1.25× input; cache read varies by family):
  - `claude-fable-5.2`: write $10.00 / read $0.20 (0.025×) per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-19
  - `claude-opus-5.5`: write $5.00 / read $0.20 (0.05×) per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-19
  - `claude-sonnet-5.5`: write $2.50 / read $0.10 (0.05×) per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-19
  - `claude-haiku-5.5`: write $0.125 / read $0.01 (0.1×) per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-19
- Batch API: 50% discount on input, output, cache writes, and cache reads (24-hour turnaround; stacks with prompt caching) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-19

## Google (Gemini)
- `gemini-4-carbon`: input $4.00 / output $20.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-19
- `gemini-4-hydrogen`: input $1.50 / output $7.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-19
- `gemini-3.1-flash-lite`: input $0.25 / output $1.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-19
- Prompt / context caching (Gemini 4 uses implicit caching on prompts >4,096 tokens with no explicit write fee; cache read is 95% off on Gemini 4 and 90% off on Gemini 3.1 Flash-Lite):
  - `gemini-4-carbon`: write $0.00 (implicit) / read $0.20 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-19
  - `gemini-4-hydrogen`: write $0.00 (implicit) / read $0.075 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-19
  - `gemini-3.1-flash-lite`: write $0.00 (implicit) / read $0.025 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-19
- Batch / Flex mode: 50% discount on standard input and output tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-19
- Note: Explicit context cache storage ($1.00 / 1M tokens / hour) is not modeled separately because TrimLine models implicit prefix reuse with conservative hit-rate amortization.

## Mistral AI
- `mistral-large-4`: input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/getting-started/pricing/ — checked 2026-12-19
- `mistral-medium-3.5`: input $1.50 / output $7.50 per 1M tokens — https://docs.mistral.ai/getting-started/pricing/ — checked 2026-12-19 *(real-world pricing quirk: Medium 3.5 is priced higher than Large 4 on Mistral's standard card; kept verbatim rather than smoothed)*
- `mistral-small-4`: input $0.15 / output $0.60 per 1M tokens — https://docs.mistral.ai/getting-started/pricing/ — checked 2026-12-19
- `ministral-3-3b`: input $0.10 / output $0.10 per 1M tokens — https://docs.mistral.ai/getting-started/pricing/ — checked 2026-12-19
- Prompt caching:
  - `mistral-large-4`: write $0.00 (automatic) / read $0.07 per 1M tokens — https://docs.mistral.ai/getting-started/pricing/ — checked 2026-12-19
  - Other Mistral models listed above do not publish separate cached-input rates, so caching savings default to $0.00.
- Batch API: 50% discount on standard input and output tokens — https://docs.mistral.ai/getting-started/pricing/ — checked 2026-12-19

## DeepSeek
- DeepSeek currently serves two active API models (`deepseek-v4-pro` and `deepseek-flash`). Older `deepseek-v3`, `deepseek-chat`, and `deepseek-reasoner` aliases have been retired, so we model the two active tiers honestly rather than inventing a third model.
- Peak hours: 01:00–04:00 and 06:00–10:00 UTC Mon–Fri (excluding Chinese public holidays). Off-peak hours (weekends + remaining weekday hours) are 50% cheaper. **Engine defaults to Peak rates** as a conservative baseline.
- `deepseek-v4-pro` (Peak): input (cache miss) $1.32 / input (cache hit) $0.044 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-19
  - *(Off-Peak reference: $0.66 miss / $0.022 hit / $1.98 out)*
- `deepseek-flash` (DeepSeek-V4.1-Flash, Peak): input (cache miss) $0.30 / input (cache hit) $0.006 / output $1.20 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-19
  - *(Off-Peak reference: $0.15 miss / $0.003 hit / $0.60 out)*
- Batch API: No separate 50% Batch API tier published; batch savings default to $0.00 (teams can instead schedule async jobs during off-peak hours for 50% off — noted in recommendations).

## Meta Llama (Open-Weight, Hosted on Groq)
- Note: Groq lists standard production LPU rates for core Llama models and routes large enterprise commitments through custom contracts. Rates below reflect published Groq list pricing as cross-checked across official docs and API pricing indexes; no native prompt-caching or 50% batch discount is assumed.
- `llama-4-maverick-17b-128e`: input $0.20 / output $0.60 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-19
- `llama-4-scout-17b-16e`: input $0.11 / output $0.34 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-19
- `llama-3.1-8b-instant`: input $0.05 / output $0.08 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-19
