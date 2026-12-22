// Verified pricing — see PRICING_SOURCES.md (checked 2026-12-19)
export const OPENAI_MODELS = [
  {
    "id": "gpt-6.3-astra",
    "provider": "openai",
    "providerName": "OpenAI",
    "name": "GPT-6.3 Astra",
    "sizeClass": "flagship",
    "pricing": {
      "inputPer1M": 8,
      "outputPer1M": 40,
      "longContextThreshold": 272000,
      "longInputPer1M": 16,
      "longOutputPer1M": 60,
      "cacheWritePer1M": 10,
      "cacheReadPer1M": 0.4,
      "longCacheReadPer1M": 0.8,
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
    "sourceUrl": "https://openai.com/api/pricing/",
    "tradeOff": "Top-tier reasoning and lower output-token overhead than Claude Fable, at flagship price."
  },
  {
    "id": "gpt-6.2-sol",
    "provider": "openai",
    "providerName": "OpenAI",
    "name": "GPT-6.2 Sol",
    "sizeClass": "mid",
    "pricing": {
      "inputPer1M": 2,
      "outputPer1M": 10,
      "longContextThreshold": 272000,
      "longInputPer1M": 4,
      "longOutputPer1M": 15,
      "cacheWritePer1M": 2.5,
      "cacheReadPer1M": 0.1,
      "longCacheReadPer1M": 0.2,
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
    "sourceUrl": "https://openai.com/api/pricing/",
    "tradeOff": "4x cheaper than Astra with near-frontier reliability for everyday coding and support."
  },
  {
    "id": "gpt-6-luna",
    "provider": "openai",
    "providerName": "OpenAI",
    "name": "GPT-6 Luna",
    "sizeClass": "small",
    "pricing": {
      "inputPer1M": 0.1,
      "outputPer1M": 0.5,
      "longContextThreshold": 272000,
      "longInputPer1M": 0.2,
      "longOutputPer1M": 0.75,
      "cacheWritePer1M": 0.125,
      "cacheReadPer1M": 0.01,
      "longCacheReadPer1M": 0.02,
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
    "sourceUrl": "https://openai.com/api/pricing/",
    "tradeOff": "80x cheaper than Astra; great for tagging, extraction, and simple routing."
  }
];
