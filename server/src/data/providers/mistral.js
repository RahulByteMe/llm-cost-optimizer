// Verified pricing — see PRICING_SOURCES.md (checked 2026-12-19)
export const MISTRAL_MODELS = [
  {
    "id": "mistral-large-4",
    "provider": "mistral",
    "providerName": "Mistral AI",
    "name": "Mistral Large 4",
    "sizeClass": "flagship",
    "pricing": {
      "inputPer1M": 0.7,
      "outputPer1M": 2.1,
      "cacheWritePer1M": 0,
      "cacheReadPer1M": 0.07,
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
    "sourceUrl": "https://docs.mistral.ai/getting-started/pricing/",
    "tradeOff": "Great value for strong-tier chat, RAG, and coding — 50% batch discount stacks cleanly."
  },
  {
    "id": "mistral-medium-3.5",
    "provider": "mistral",
    "providerName": "Mistral AI",
    "name": "Mistral Medium 3.5",
    "sizeClass": "mid",
    "pricing": {
      "inputPer1M": 1.5,
      "outputPer1M": 7.5,
      "cacheWritePer1M": null,
      "cacheReadPer1M": null,
      "batchDiscount": 0.5,
      "batchStacksWithCache": false
    },
    "tiers": {
      "chat": "strong",
      "classification": "strong",
      "summarisation": "strong",
      "code_generation": "strong",
      "rag_qa": "strong",
      "agentic": "strong"
    },
    "pricingNote": "Priced above Mistral Large 4 on Mistral's current card; rarely the optimal downgrade target.",
    "sourceUrl": "https://docs.mistral.ai/getting-started/pricing/",
    "tradeOff": "Solid multimodal mid-tier, currently pricier than Mistral Large 4 without cached-input rates."
  },
  {
    "id": "mistral-small-4",
    "provider": "mistral",
    "providerName": "Mistral AI",
    "name": "Mistral Small 4",
    "sizeClass": "small",
    "pricing": {
      "inputPer1M": 0.15,
      "outputPer1M": 0.6,
      "cacheWritePer1M": null,
      "cacheReadPer1M": null,
      "batchDiscount": 0.5,
      "batchStacksWithCache": false
    },
    "tiers": {
      "chat": "fast",
      "classification": "strong",
      "summarisation": "fast",
      "code_generation": "fast",
      "rag_qa": "fast",
      "agentic": "fast"
    },
    "sourceUrl": "https://docs.mistral.ai/getting-started/pricing/",
    "tradeOff": "Inexpensive EU-friendly option with 50% batch discount; no published cache-read tier."
  },
  {
    "id": "ministral-3-3b",
    "provider": "mistral",
    "providerName": "Mistral AI",
    "name": "Ministral 3 (3B)",
    "sizeClass": "small",
    "pricing": {
      "inputPer1M": 0.1,
      "outputPer1M": 0.1,
      "cacheWritePer1M": null,
      "cacheReadPer1M": null,
      "batchDiscount": 0.5,
      "batchStacksWithCache": false
    },
    "tiers": {
      "chat": "fast",
      "classification": "fast",
      "summarisation": "fast",
      "code_generation": "fast",
      "rag_qa": "fast",
      "agentic": "fast"
    },
    "sourceUrl": "https://docs.mistral.ai/getting-started/pricing/",
    "tradeOff": "Very cheap flat input/output rate for simple bulk jobs; weak on nuanced reasoning."
  }
];
