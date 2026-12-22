// Verified pricing — see PRICING_SOURCES.md (checked 2026-12-19)
export const ANTHROPIC_MODELS = [
  {
    "id": "claude-fable-5.2",
    "provider": "anthropic",
    "providerName": "Anthropic",
    "name": "Claude Fable 5.2",
    "sizeClass": "flagship",
    "pricing": {
      "inputPer1M": 8,
      "outputPer1M": 40,
      "cacheWritePer1M": 10,
      "cacheReadPer1M": 0.2,
      "batchDiscount": 0.5,
      "batchStacksWithCache": true
    },
    "tiers": {
      "chat": "frontier",
      "classification": "frontier",
      "summarisation": "frontier",
      "code_generation": "frontier",
      "rag_qa": "frontier",
      "agentic": "frontier"
    },
    "pricingNote": "Heavy internal reasoning can produce more output tokens than peers on complex tasks.",
    "sourceUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
    "tradeOff": "Strongest patch accuracy and long-horizon coding, but highest cost-per-task when reasoning runs long."
  },
  {
    "id": "claude-opus-5.5",
    "provider": "anthropic",
    "providerName": "Anthropic",
    "name": "Claude Opus 5.5",
    "sizeClass": "flagship",
    "pricing": {
      "inputPer1M": 4,
      "outputPer1M": 20,
      "cacheWritePer1M": 5,
      "cacheReadPer1M": 0.2,
      "batchDiscount": 0.5,
      "batchStacksWithCache": true
    },
    "tiers": {
      "chat": "frontier",
      "classification": "frontier",
      "summarisation": "frontier",
      "code_generation": "frontier",
      "rag_qa": "frontier",
      "agentic": "frontier"
    },
    "sourceUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
    "tradeOff": "Half the price of Fable 5.2 while staying in the frontier tier across all six task types."
  },
  {
    "id": "claude-sonnet-5.5",
    "provider": "anthropic",
    "providerName": "Anthropic",
    "name": "Claude Sonnet 5.5",
    "sizeClass": "mid",
    "pricing": {
      "inputPer1M": 2,
      "outputPer1M": 10,
      "cacheWritePer1M": 2.5,
      "cacheReadPer1M": 0.1,
      "batchDiscount": 0.5,
      "batchStacksWithCache": true
    },
    "tiers": {
      "chat": "strong",
      "classification": "frontier",
      "summarisation": "strong",
      "code_generation": "strong",
      "rag_qa": "strong",
      "agentic": "strong"
    },
    "sourceUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
    "tradeOff": "Balanced Anthropic workhorse with 95% cache-read discount and 50% stackable Batch API."
  },
  {
    "id": "claude-haiku-5.5",
    "provider": "anthropic",
    "providerName": "Anthropic",
    "name": "Claude Haiku 5.5",
    "sizeClass": "small",
    "pricing": {
      "inputPer1M": 0.1,
      "outputPer1M": 0.5,
      "longContextThreshold": 100000,
      "longInputPer1M": 0.5,
      "longOutputPer1M": 2.5,
      "cacheWritePer1M": 0.125,
      "cacheReadPer1M": 0.01,
      "longCacheReadPer1M": 0.05,
      "batchDiscount": 0.5,
      "batchStacksWithCache": true
    },
    "tiers": {
      "chat": "fast",
      "classification": "strong",
      "summarisation": "fast",
      "code_generation": "fast",
      "rag_qa": "fast",
      "agentic": "fast"
    },
    "pricingNote": "Prompts above 100K input tokens step up to $0.50 input / $2.50 output per 1M.",
    "sourceUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
    "tradeOff": "Ultra-low cost and latency for high-volume extraction; steps up 5x above 100K tokens."
  }
];
