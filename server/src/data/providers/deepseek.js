// Verified pricing — see PRICING_SOURCES.md (checked 2026-12-19)
export const DEEPSEEK_MODELS = [
  {
    "id": "deepseek-v4-pro",
    "provider": "deepseek",
    "providerName": "DeepSeek",
    "name": "DeepSeek V4 Pro",
    "sizeClass": "flagship",
    "pricing": {
      "inputPer1M": 1.32,
      "outputPer1M": 3.96,
      "cacheWritePer1M": 0,
      "cacheReadPer1M": 0.044,
      "batchDiscount": 0,
      "batchStacksWithCache": false
    },
    "tiers": {
      "chat": "frontier",
      "classification": "frontier",
      "summarisation": "frontier",
      "code_generation": "frontier",
      "rag_qa": "frontier",
      "agentic": "strong"
    },
    "pricingNote": "Modeled at Peak rates ($1.32/$3.96). Off-peak hours are 50% cheaper.",
    "sourceUrl": "https://api-docs.deepseek.com/quick_start/pricing",
    "tradeOff": "Lowest-cost frontier model for non-agentic work; check data-residency policies before switching."
  },
  {
    "id": "deepseek-flash",
    "provider": "deepseek",
    "providerName": "DeepSeek",
    "name": "DeepSeek Flash (V4.1)",
    "sizeClass": "mid",
    "pricing": {
      "inputPer1M": 0.3,
      "outputPer1M": 1.2,
      "cacheWritePer1M": 0,
      "cacheReadPer1M": 0.006,
      "batchDiscount": 0,
      "batchStacksWithCache": false
    },
    "tiers": {
      "chat": "strong",
      "classification": "strong",
      "summarisation": "strong",
      "code_generation": "strong",
      "rag_qa": "strong",
      "agentic": "fast"
    },
    "pricingNote": "Modeled at Peak rates ($0.30/$1.20). Off-peak hours are 50% cheaper. 98% cache-hit discount.",
    "sourceUrl": "https://api-docs.deepseek.com/quick_start/pricing",
    "tradeOff": "Huge cache-hit savings and strong everyday quality; no separate 50% Batch API tier."
  }
];
