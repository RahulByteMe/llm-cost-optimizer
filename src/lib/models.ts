export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "groq";

export type ModelSizeClass = "flagship" | "mid" | "small";

export type TaskType =
  | "chat"
  | "classification"
  | "summarisation"
  | "code_generation"
  | "rag_qa"
  | "agentic";

export type QualityTier = "frontier" | "strong" | "fast";

export type QualityRequirement = "frontier" | "good_enough" | "cheapest";

export interface ModelPricing {
  /** USD per 1M standard input tokens */
  inputPer1M: number;
  /** USD per 1M standard output tokens */
  outputPer1M: number;
  /** Optional long-context threshold in input tokens */
  longContextThreshold?: number;
  /** USD per 1M input tokens above longContextThreshold */
  longInputPer1M?: number;
  /** USD per 1M output tokens above longContextThreshold */
  longOutputPer1M?: number;
  /** USD per 1M tokens to write to prompt cache (0 if implicit/free; null if unsupported) */
  cacheWritePer1M: number | null;
  /** USD per 1M tokens read from prompt cache (null if unsupported) */
  cacheReadPer1M: number | null;
  /** Long-context cache read rate when applicable */
  longCacheReadPer1M?: number | null;
  /** Fraction discount for 24-hour async batch API (0.5 = 50% off; 0 = unsupported) */
  batchDiscount: number;
  /** Whether batch discount stacks on top of prompt caching */
  batchStacksWithCache: boolean;
}

export interface ModelSpec {
  id: string;
  provider: ProviderId;
  providerName: string;
  name: string;
  sizeClass: ModelSizeClass;
  openWeight: boolean;
  pricing: ModelPricing;
  tiers: Record<TaskType, QualityTier>;
  pricingNote?: string;
  sourceUrl: string;
  tradeOff: string;
}

export const PROVIDER_LABELS: Record<ProviderId, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google (Gemini)",
  mistral: "Mistral AI",
  deepseek: "DeepSeek",
  groq: "Meta Llama (Groq)",
};

export const TASK_TYPE_LABELS: Record<TaskType, string> = {
  chat: "Chat / Support",
  classification: "Classification / Extraction",
  summarisation: "Summarisation",
  code_generation: "Code Generation",
  rag_qa: "RAG / Q&A",
  agentic: "Agentic / Multi-step",
};

export const QUALITY_REQUIREMENT_LABELS: Record<QualityRequirement, string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};

export const MODELS: ModelSpec[] = [
  // OpenAI — https://openai.com/api/pricing/ (checked 2026-12-19)
  {
    id: "gpt-6.3-astra",
    provider: "openai",
    providerName: "OpenAI",
    name: "GPT-6.3 Astra",
    sizeClass: "flagship",
    openWeight: false,
    pricing: {
      inputPer1M: 8.0,
      outputPer1M: 40.0,
      longContextThreshold: 272_000,
      longInputPer1M: 16.0,
      longOutputPer1M: 60.0,
      cacheWritePer1M: 10.0,
      cacheReadPer1M: 0.4,
      longCacheReadPer1M: 0.8,
      batchDiscount: 0.5,
      batchStacksWithCache: true,
    },
    tiers: {
      chat: "frontier",
      classification: "frontier",
      summarisation: "frontier",
      code_generation: "frontier",
      rag_qa: "frontier",
      agentic: "frontier",
    },
    sourceUrl: "https://openai.com/api/pricing/",
    tradeOff: "Top-tier reasoning and lower output-token overhead than Claude Fable, at flagship price.",
  },
  {
    id: "gpt-6.2-sol",
    provider: "openai",
    providerName: "OpenAI",
    name: "GPT-6.2 Sol",
    sizeClass: "mid",
    openWeight: false,
    pricing: {
      inputPer1M: 2.0,
      outputPer1M: 10.0,
      longContextThreshold: 272_000,
      longInputPer1M: 4.0,
      longOutputPer1M: 15.0,
      cacheWritePer1M: 2.5,
      cacheReadPer1M: 0.1,
      longCacheReadPer1M: 0.2,
      batchDiscount: 0.5,
      batchStacksWithCache: true,
    },
    tiers: {
      chat: "strong",
      classification: "frontier",
      summarisation: "strong",
      code_generation: "strong",
      rag_qa: "strong",
      agentic: "strong",
    },
    sourceUrl: "https://openai.com/api/pricing/",
    tradeOff: "4x cheaper than Astra with near-frontier reliability for everyday coding and support.",
  },
  {
    id: "gpt-6-luna",
    provider: "openai",
    providerName: "OpenAI",
    name: "GPT-6 Luna",
    sizeClass: "small",
    openWeight: false,
    pricing: {
      inputPer1M: 0.1,
      outputPer1M: 0.5,
      longContextThreshold: 272_000,
      longInputPer1M: 0.2,
      longOutputPer1M: 0.75,
      cacheWritePer1M: 0.125,
      cacheReadPer1M: 0.01,
      longCacheReadPer1M: 0.02,
      batchDiscount: 0.5,
      batchStacksWithCache: true,
    },
    tiers: {
      chat: "fast",
      classification: "strong",
      summarisation: "fast",
      code_generation: "fast",
      rag_qa: "fast",
      agentic: "fast",
    },
    sourceUrl: "https://openai.com/api/pricing/",
    tradeOff: "80x cheaper than Astra; ideal for tagging, extraction, and simple routing — weaker on hard reasoning.",
  },

  // Anthropic — https://platform.claude.com/docs/en/about-claude/pricing (checked 2026-12-19)
  {
    id: "claude-fable-5.2",
    provider: "anthropic",
    providerName: "Anthropic",
    name: "Claude Fable 5.2",
    sizeClass: "flagship",
    openWeight: false,
    pricing: {
      inputPer1M: 8.0,
      outputPer1M: 40.0,
      cacheWritePer1M: 10.0,
      cacheReadPer1M: 0.2,
      batchDiscount: 0.5,
      batchStacksWithCache: true,
    },
    tiers: {
      chat: "frontier",
      classification: "frontier",
      summarisation: "frontier",
      code_generation: "frontier",
      rag_qa: "frontier",
      agentic: "frontier",
    },
    pricingNote: "Heavy internal reasoning can produce more output tokens than peers on complex tasks.",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    tradeOff: "Strongest patch accuracy and long-horizon coding, but highest cost-per-task when reasoning runs long.",
  },
  {
    id: "claude-opus-5.5",
    provider: "anthropic",
    providerName: "Anthropic",
    name: "Claude Opus 5.5",
    sizeClass: "flagship",
    openWeight: false,
    pricing: {
      inputPer1M: 4.0,
      outputPer1M: 20.0,
      cacheWritePer1M: 5.0,
      cacheReadPer1M: 0.2,
      batchDiscount: 0.5,
      batchStacksWithCache: true,
    },
    tiers: {
      chat: "frontier",
      classification: "frontier",
      summarisation: "frontier",
      code_generation: "frontier",
      rag_qa: "frontier",
      agentic: "frontier",
    },
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    tradeOff: "Half the price of Fable 5.2 while staying in the frontier tier across all six task types.",
  },
  {
    id: "claude-sonnet-5.5",
    provider: "anthropic",
    providerName: "Anthropic",
    name: "Claude Sonnet 5.5",
    sizeClass: "mid",
    openWeight: false,
    pricing: {
      inputPer1M: 2.0,
      outputPer1M: 10.0,
      cacheWritePer1M: 2.5,
      cacheReadPer1M: 0.1,
      batchDiscount: 0.5,
      batchStacksWithCache: true,
    },
    tiers: {
      chat: "strong",
      classification: "frontier",
      summarisation: "strong",
      code_generation: "strong",
      rag_qa: "strong",
      agentic: "strong",
    },
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    tradeOff: "Balanced Anthropic workhorse with 95% cache-read discount and 50% stackable Batch API.",
  },
  {
    id: "claude-haiku-5.5",
    provider: "anthropic",
    providerName: "Anthropic",
    name: "Claude Haiku 5.5",
    sizeClass: "small",
    openWeight: false,
    pricing: {
      inputPer1M: 0.1,
      outputPer1M: 0.5,
      longContextThreshold: 100_000,
      longInputPer1M: 0.5,
      longOutputPer1M: 2.5,
      cacheWritePer1M: 0.125,
      cacheReadPer1M: 0.01,
      longCacheReadPer1M: 0.05,
      batchDiscount: 0.5,
      batchStacksWithCache: true,
    },
    tiers: {
      chat: "fast",
      classification: "strong",
      summarisation: "fast",
      code_generation: "fast",
      rag_qa: "fast",
      agentic: "fast",
    },
    pricingNote: "Prompts above 100K input tokens step up to $0.50 input / $2.50 output per 1M.",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    tradeOff: "Ultra-low cost and latency for high-volume extraction; steps up 5x above 100K input tokens.",
  },

  // Google Gemini — https://ai.google.dev/gemini-api/docs/pricing (checked 2026-12-19)
  {
    id: "gemini-4-carbon",
    provider: "google",
    providerName: "Google (Gemini)",
    name: "Gemini 4 Carbon",
    sizeClass: "flagship",
    openWeight: false,
    pricing: {
      inputPer1M: 4.0,
      outputPer1M: 20.0,
      cacheWritePer1M: 0.0,
      cacheReadPer1M: 0.2,
      batchDiscount: 0.5,
      batchStacksWithCache: true,
    },
    tiers: {
      chat: "frontier",
      classification: "frontier",
      summarisation: "frontier",
      code_generation: "frontier",
      rag_qa: "frontier",
      agentic: "frontier",
    },
    pricingNote: "Implicit context caching gives 95% off repeated prefixes above 4,096 tokens with no write fee.",
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    tradeOff: "Frontier capability at half the list price of GPT-6.3 Astra and Claude Fable 5.2.",
  },
  {
    id: "gemini-4-hydrogen",
    provider: "google",
    providerName: "Google (Gemini)",
    name: "Gemini 4 Hydrogen",
    sizeClass: "mid",
    openWeight: false,
    pricing: {
      inputPer1M: 1.5,
      outputPer1M: 7.5,
      cacheWritePer1M: 0.0,
      cacheReadPer1M: 0.075,
      batchDiscount: 0.5,
      batchStacksWithCache: true,
    },
    tiers: {
      chat: "strong",
      classification: "frontier",
      summarisation: "strong",
      code_generation: "strong",
      rag_qa: "strong",
      agentic: "strong",
    },
    pricingNote: "Implicit context caching applies above 4,096 tokens.",
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    tradeOff: "Strong mid-tier option with free implicit caching and 50% Batch/Flex pricing.",
  },
  {
    id: "gemini-3.1-flash-lite",
    provider: "google",
    providerName: "Google (Gemini)",
    name: "Gemini 3.1 Flash-Lite",
    sizeClass: "small",
    openWeight: false,
    pricing: {
      inputPer1M: 0.25,
      outputPer1M: 1.5,
      cacheWritePer1M: 0.0,
      cacheReadPer1M: 0.025,
      batchDiscount: 0.5,
      batchStacksWithCache: true,
    },
    tiers: {
      chat: "fast",
      classification: "strong",
      summarisation: "fast",
      code_generation: "fast",
      rag_qa: "fast",
      agentic: "fast",
    },
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    tradeOff: "Dependable high-volume Gemini tier, though pricier per token than GPT-6 Luna or Haiku 5.5.",
  },

  // Mistral AI — https://docs.mistral.ai/getting-started/pricing/ (checked 2026-12-19)
  {
    id: "mistral-large-4",
    provider: "mistral",
    providerName: "Mistral AI",
    name: "Mistral Large 4",
    sizeClass: "flagship",
    openWeight: false,
    pricing: {
      inputPer1M: 0.7,
      outputPer1M: 2.1,
      cacheWritePer1M: 0.0,
      cacheReadPer1M: 0.07,
      batchDiscount: 0.5,
      batchStacksWithCache: true,
    },
    tiers: {
      chat: "strong",
      classification: "frontier",
      summarisation: "strong",
      code_generation: "strong",
      rag_qa: "strong",
      agentic: "strong",
    },
    sourceUrl: "https://docs.mistral.ai/getting-started/pricing/",
    tradeOff: "Outstanding value for strong-tier chat, RAG, and coding — 50% batch discount stacks cleanly.",
  },
  {
    id: "mistral-medium-3.5",
    provider: "mistral",
    providerName: "Mistral AI",
    name: "Mistral Medium 3.5",
    sizeClass: "mid",
    openWeight: false,
    pricing: {
      inputPer1M: 1.5,
      outputPer1M: 7.5,
      cacheWritePer1M: null,
      cacheReadPer1M: null,
      batchDiscount: 0.5,
      batchStacksWithCache: false,
    },
    tiers: {
      chat: "strong",
      classification: "strong",
      summarisation: "strong",
      code_generation: "strong",
      rag_qa: "strong",
      agentic: "strong",
    },
    pricingNote: "Priced above Mistral Large 4 on Mistral's current card; rarely the optimal downgrade target.",
    sourceUrl: "https://docs.mistral.ai/getting-started/pricing/",
    tradeOff: "Solid multimodal mid-tier, but currently pricier than Mistral Large 4 without cached-input rates.",
  },
  {
    id: "mistral-small-4",
    provider: "mistral",
    providerName: "Mistral AI",
    name: "Mistral Small 4",
    sizeClass: "small",
    openWeight: false,
    pricing: {
      inputPer1M: 0.15,
      outputPer1M: 0.6,
      cacheWritePer1M: null,
      cacheReadPer1M: null,
      batchDiscount: 0.5,
      batchStacksWithCache: false,
    },
    tiers: {
      chat: "fast",
      classification: "strong",
      summarisation: "fast",
      code_generation: "fast",
      rag_qa: "fast",
      agentic: "fast",
    },
    sourceUrl: "https://docs.mistral.ai/getting-started/pricing/",
    tradeOff: "Inexpensive hybrid EU-friendly option with 50% batch discount; no published cache-read tier.",
  },
  {
    id: "ministral-3-3b",
    provider: "mistral",
    providerName: "Mistral AI",
    name: "Ministral 3 (3B)",
    sizeClass: "small",
    openWeight: false,
    pricing: {
      inputPer1M: 0.1,
      outputPer1M: 0.1,
      cacheWritePer1M: null,
      cacheReadPer1M: null,
      batchDiscount: 0.5,
      batchStacksWithCache: false,
    },
    tiers: {
      chat: "fast",
      classification: "fast",
      summarisation: "fast",
      code_generation: "fast",
      rag_qa: "fast",
      agentic: "fast",
    },
    sourceUrl: "https://docs.mistral.ai/getting-started/pricing/",
    tradeOff: "Very cheap flat input/output rate for simple bulk jobs; weak on nuanced reasoning.",
  },

  // DeepSeek — https://api-docs.deepseek.com/quick_start/pricing (checked 2026-12-19)
  {
    id: "deepseek-v4-pro",
    provider: "deepseek",
    providerName: "DeepSeek",
    name: "DeepSeek V4 Pro",
    sizeClass: "flagship",
    openWeight: true,
    pricing: {
      inputPer1M: 1.32,
      outputPer1M: 3.96,
      cacheWritePer1M: 0.0,
      cacheReadPer1M: 0.044,
      batchDiscount: 0,
      batchStacksWithCache: false,
    },
    tiers: {
      chat: "frontier",
      classification: "frontier",
      summarisation: "frontier",
      code_generation: "frontier",
      rag_qa: "frontier",
      agentic: "strong",
    },
    pricingNote: "Modeled at Peak rates ($1.32/$3.96). Off-peak hours (weekends + non-peak UTC) are 50% cheaper.",
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    tradeOff: "Lowest-cost frontier model for non-agentic work; check data-residency policies before switching.",
  },
  {
    id: "deepseek-flash",
    provider: "deepseek",
    providerName: "DeepSeek",
    name: "DeepSeek Flash (V4.1)",
    sizeClass: "mid",
    openWeight: true,
    pricing: {
      inputPer1M: 0.3,
      outputPer1M: 1.2,
      cacheWritePer1M: 0.0,
      cacheReadPer1M: 0.006,
      batchDiscount: 0,
      batchStacksWithCache: false,
    },
    tiers: {
      chat: "strong",
      classification: "strong",
      summarisation: "strong",
      code_generation: "strong",
      rag_qa: "strong",
      agentic: "fast",
    },
    pricingNote: "Modeled at Peak rates ($0.30/$1.20). Off-peak hours are 50% cheaper. 98% cache-hit discount.",
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    tradeOff: "Huge cache-hit savings and strong everyday quality; no separate 50% Batch API tier.",
  },

  // Meta Llama (Hosted on Groq) — https://console.groq.com/docs/models (checked 2026-12-19)
  {
    id: "llama-4-maverick-17b-128e",
    provider: "groq",
    providerName: "Meta Llama (Groq)",
    name: "Llama 4 Maverick (17B-128E)",
    sizeClass: "flagship",
    openWeight: true,
    pricing: {
      inputPer1M: 0.2,
      outputPer1M: 0.6,
      cacheWritePer1M: null,
      cacheReadPer1M: null,
      batchDiscount: 0,
      batchStacksWithCache: false,
    },
    tiers: {
      chat: "strong",
      classification: "strong",
      summarisation: "strong",
      code_generation: "strong",
      rag_qa: "strong",
      agentic: "fast",
    },
    pricingNote: "Open-weight model on Groq LPU list pricing; high-volume SLA traffic uses custom quotes.",
    sourceUrl: "https://console.groq.com/docs/models",
    tradeOff: "Fastest strong-tier open-weight inference at very low cost; no caching or batch discount.",
  },
  {
    id: "llama-4-scout-17b-16e",
    provider: "groq",
    providerName: "Meta Llama (Groq)",
    name: "Llama 4 Scout (17B-16E)",
    sizeClass: "mid",
    openWeight: true,
    pricing: {
      inputPer1M: 0.11,
      outputPer1M: 0.34,
      cacheWritePer1M: null,
      cacheReadPer1M: null,
      batchDiscount: 0,
      batchStacksWithCache: false,
    },
    tiers: {
      chat: "fast",
      classification: "strong",
      summarisation: "fast",
      code_generation: "fast",
      rag_qa: "fast",
      agentic: "fast",
    },
    sourceUrl: "https://console.groq.com/docs/models",
    tradeOff: "Great open-weight throughput for extraction and classification; less suited to complex coding.",
  },
  {
    id: "llama-3.1-8b-instant",
    provider: "groq",
    providerName: "Meta Llama (Groq)",
    name: "Llama 3.1 8B Instant",
    sizeClass: "small",
    openWeight: true,
    pricing: {
      inputPer1M: 0.05,
      outputPer1M: 0.08,
      cacheWritePer1M: null,
      cacheReadPer1M: null,
      batchDiscount: 0,
      batchStacksWithCache: false,
    },
    tiers: {
      chat: "fast",
      classification: "fast",
      summarisation: "fast",
      code_generation: "fast",
      rag_qa: "fast",
      agentic: "fast",
    },
    sourceUrl: "https://console.groq.com/docs/models",
    tradeOff: "Cheapest model in the catalog with ~560 tok/s speed; best for trivial classification and routing.",
  },
];

export const MODEL_BY_ID: ReadonlyMap<string, ModelSpec> = new Map(
  MODELS.map((m) => [m.id, m]),
);

export function getModelById(id: string): ModelSpec | undefined {
  return MODEL_BY_ID.get(id);
}

export function getModelsByProvider(provider: ProviderId): ModelSpec[] {
  return MODELS.filter((m) => m.provider === provider);
}

const TIER_RANK: Record<QualityTier, number> = {
  fast: 1,
  strong: 2,
  frontier: 3,
};

const REQUIRED_TIER_RANK: Record<QualityRequirement, number> = {
  cheapest: 1,
  good_enough: 2,
  frontier: 3,
};

export function meetsQualityRequirement(
  model: ModelSpec,
  taskType: TaskType,
  requirement: QualityRequirement,
): boolean {
  return TIER_RANK[model.tiers[taskType]] >= REQUIRED_TIER_RANK[requirement];
}
