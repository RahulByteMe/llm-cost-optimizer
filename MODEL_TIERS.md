# Model Quality Tiers

Recommendations in TrimLine are driven deterministically by pairing each workload line's **task type** and **quality requirement** against the tier matrix below.

## Tier definitions

| Quality tier | Meaning | Maps to user requirement |
| --- | --- | --- |
| `frontier` | Top-tier reasoning, coding, and multi-step reliability | `"must stay frontier"` |
| `strong` | Production-grade quality for most customer-facing tasks with strong cost/quality balance | `"good enough is fine"` (and satisfies `"must stay frontier"`? No — only `frontier` qualifies for `"must stay frontier"`) |
| `fast` | High-throughput, low-cost models reliable on structured or narrower tasks | `"cheapest that works"` |

> Important: A higher tier always satisfies a lower requirement (`frontier` qualifies for `"good enough is fine"` and `"cheapest that works"`, `strong` qualifies for `"cheapest that works"`). The engine recommends the **cheapest** eligible model for that task type.

## Primary evidence sources

- **Artificial Analysis Intelligence Index v5.1** (aggregate reasoning, coding, science, knowledge work): https://artificialanalysis.ai/leaderboards/models — checked 2026-12-19
- **Artificial Analysis Coding / FrontierCode-AA 2.0 & Terminal-Bench 4.1 comparisons**: https://artificialanalysis.ai/leaderboards/models — checked 2026-12-19
- **LiveBench** (contamination-free task evaluations): https://livebench.ai/ — checked 2026-12-19
- **Provider capability documentation**:
  - OpenAI: https://platform.openai.com/docs/models
  - Anthropic: https://docs.anthropic.com/en/docs/about-claude/models/overview
  - Google Gemini: https://ai.google.dev/gemini-api/docs/models
  - Mistral AI: https://docs.mistral.ai/getting-started/models/
  - DeepSeek: https://api-docs.deepseek.com/quick_start/pricing
  - Groq / Meta Llama: https://console.groq.com/docs/models

## Tier matrix by task type

| Model | Provider | Chat | Classification / Extraction | Summarisation | Code Generation | RAG / Q&A | Agentic / Multi-step |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `gpt-6.3-astra` | OpenAI | `frontier` | `frontier` | `frontier` | `frontier` | `frontier` | `frontier` |
| `gpt-6.2-sol` | OpenAI | `strong` | `frontier` | `strong` | `strong` | `strong` | `strong` |
| `gpt-6-luna` | OpenAI | `fast` | `strong` | `fast` | `fast` | `fast` | `fast` |
| `claude-fable-5.2` | Anthropic | `frontier` | `frontier` | `frontier` | `frontier` | `frontier` | `frontier` |
| `claude-opus-5.5` | Anthropic | `frontier` | `frontier` | `frontier` | `frontier` | `frontier` | `frontier` |
| `claude-sonnet-5.5` | Anthropic | `strong` | `frontier` | `strong` | `strong` | `strong` | `strong` |
| `claude-haiku-5.5` | Anthropic | `fast` | `strong` | `fast` | `fast` | `fast` | `fast` |
| `gemini-4-carbon` | Google | `frontier` | `frontier` | `frontier` | `frontier` | `frontier` | `frontier` |
| `gemini-4-hydrogen` | Google | `strong` | `frontier` | `strong` | `strong` | `strong` | `strong` |
| `gemini-3.1-flash-lite` | Google | `fast` | `strong` | `fast` | `fast` | `fast` | `fast` |
| `mistral-large-4` | Mistral | `strong` | `frontier` | `strong` | `strong` | `strong` | `strong` |
| `mistral-medium-3.5` | Mistral | `strong` | `strong` | `strong` | `strong` | `strong` | `strong` |
| `mistral-small-4` | Mistral | `fast` | `strong` | `fast` | `fast` | `fast` | `fast` |
| `ministral-3-3b` | Mistral | `fast` | `fast` | `fast` | `fast` | `fast` | `fast` |
| `deepseek-v4-pro` | DeepSeek | `frontier` | `frontier` | `frontier` | `frontier` | `frontier` | `strong` |
| `deepseek-flash` | DeepSeek | `strong` | `strong` | `strong` | `strong` | `strong` | `fast` |
| `llama-4-maverick-17b-128e` | Groq | `strong` | `strong` | `strong` | `strong` | `strong` | `fast` |
| `llama-4-scout-17b-16e` | Groq | `fast` | `strong` | `fast` | `fast` | `fast` | `fast` |
| `llama-3.1-8b-instant` | Groq | `fast` | `fast` | `fast` | `fast` | `fast` | `fast` |

## Notes on benchmark grounding and judgment calls

1. **Frontier cluster (Artificial Analysis v5.1):** `claude-fable-5.2` (62–65), `gpt-6.3-astra` (61–64), `gemini-4-carbon` (55), and `claude-opus-5.5` (55) lead overall reasoning and coding suites (including FrontierCode-AA 2.0 and Terminal-Bench 4.1). All four are placed in `frontier` across every task type.
2. **DeepSeek-V4-Pro judgment call:** We place `deepseek-v4-pro` in `frontier` for chat, classification, summarisation, code generation, and RAG/Q&A, but conservatively cap it at `strong` for `agentic/multi-step` because long-horizon tool-calling reliability and enterprise compliance requirements often favor top-tier OpenAI/Anthropic/Gemini models.
3. **Classification / extraction bump:** Modern mid-tier and small models (`gpt-6.2-sol`, `claude-sonnet-5.5`, `gemini-4-hydrogen`, `mistral-large-4`) are placed in `frontier` for structured classification/extraction because constrained schema output and labeling tasks saturate near ceiling well below frontier flagship cost. Similarly, `gpt-6-luna`, `claude-haiku-5.5`, `gemini-3.1-flash-lite`, `mistral-small-4`, and `llama-4-scout-17b-16e` earn `strong` on classification/extraction.
4. **Compact / 3B–8B open-weight models:** `ministral-3-3b` and `llama-3.1-8b-instant` are kept in `fast` across all tasks — great for high-volume tagging or simple routing, not recommended as the sole model for open-ended code generation or multi-step agents.
5. **Reasoning-token caveat:** Token-price comparisons assume equal output token volume. On models that generate heavy internal chain-of-thought tokens (notably `claude-fable-5.2` vs. `gpt-6.3-astra` on Artificial Analysis cost-per-task), real-world bills can diverge from pure list-price ratios. We surface this trade-off in the UI copy.
6. **Where judgment was required:** Exact per-task sub-scores across all 6 task types are not uniformly published for every smaller model (`ministral-3-3b`, `llama-4-scout-17b-16e`, `gemini-3.1-flash-lite`). Placements for those cells combine provider positioning docs with overall intelligence-index proximity rather than claiming a fabricated task-specific benchmark score.
