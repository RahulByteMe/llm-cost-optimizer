// Verified pricing — see PRICING_SOURCES.md (checked 2026-12-19)
export const GROQ_MODELS = [
  {
    "id": "llama-4-maverick-17b-128e",
    "provider": "groq",
    "providerName": "Meta Llama (Groq)",
    "name": "Llama 4 Maverick (17B-128E)",
    "sizeClass": "flagship",
    "pricing": {
      "inputPer1M": 0.2,
      "outputPer1M": 0.6,
      "cacheWritePer1M": null,
      "cacheReadPer1M": null,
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
    "pricingNote": "Open-weight model on Groq LPU list pricing; high-volume SLA traffic uses custom quotes.",
    "sourceUrl": "https://console.groq.com/docs/models",
    "tradeOff": "Fastest strong-tier open-weight inference at very low cost; no caching or batch discount."
  },
  {
    "id": "llama-4-scout-17b-16e",
    "provider": "groq",
    "providerName": "Meta Llama (Groq)",
    "name": "Llama 4 Scout (17B-16E)",
    "sizeClass": "mid",
    "pricing": {
      "inputPer1M": 0.11,
      "outputPer1M": 0.34,
      "cacheWritePer1M": null,
      "cacheReadPer1M": null,
      "batchDiscount": 0,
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
    "sourceUrl": "https://console.groq.com/docs/models",
    "tradeOff": "Great open-weight throughput for extraction and classification; less suited to complex coding."
  },
  {
    "id": "llama-3.1-8b-instant",
    "provider": "groq",
    "providerName": "Meta Llama (Groq)",
    "name": "Llama 3.1 8B Instant",
    "sizeClass": "small",
    "pricing": {
      "inputPer1M": 0.05,
      "outputPer1M": 0.08,
      "cacheWritePer1M": null,
      "cacheReadPer1M": null,
      "batchDiscount": 0,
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
    "sourceUrl": "https://console.groq.com/docs/models",
    "tradeOff": "Cheapest model in the catalog with ~560 tok/s speed; best for trivial classification and routing."
  }
];
