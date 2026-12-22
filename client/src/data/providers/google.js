// Verified pricing — see PRICING_SOURCES.md (checked 2026-12-19)
export const GOOGLE_MODELS = [
  {
    "id": "gemini-4-carbon",
    "provider": "google",
    "providerName": "Google (Gemini)",
    "name": "Gemini 4 Carbon",
    "sizeClass": "flagship",
    "pricing": {
      "inputPer1M": 4,
      "outputPer1M": 20,
      "cacheWritePer1M": 0,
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
    "pricingNote": "Implicit context caching gives 95% off repeated prefixes above 4,096 tokens with no write fee.",
    "sourceUrl": "https://ai.google.dev/gemini-api/docs/pricing",
    "tradeOff": "Frontier capability at half the list price of GPT-6.3 Astra and Claude Fable 5.2."
  },
  {
    "id": "gemini-4-hydrogen",
    "provider": "google",
    "providerName": "Google (Gemini)",
    "name": "Gemini 4 Hydrogen",
    "sizeClass": "mid",
    "pricing": {
      "inputPer1M": 1.5,
      "outputPer1M": 7.5,
      "cacheWritePer1M": 0,
      "cacheReadPer1M": 0.075,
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
    "sourceUrl": "https://ai.google.dev/gemini-api/docs/pricing",
    "tradeOff": "Strong mid-tier option with free implicit caching and 50% Batch/Flex pricing."
  },
  {
    "id": "gemini-3.1-flash-lite",
    "provider": "google",
    "providerName": "Google (Gemini)",
    "name": "Gemini 3.1 Flash-Lite",
    "sizeClass": "small",
    "pricing": {
      "inputPer1M": 0.25,
      "outputPer1M": 1.5,
      "cacheWritePer1M": 0,
      "cacheReadPer1M": 0.025,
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
    "sourceUrl": "https://ai.google.dev/gemini-api/docs/pricing",
    "tradeOff": "Dependable high-volume Gemini tier, though pricier per token than GPT-6 Luna or Haiku 5.5."
  }
];
