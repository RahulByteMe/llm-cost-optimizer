import { ANTHROPIC_MODELS } from "./providers/anthropic.js";
import { DEEPSEEK_MODELS } from "./providers/deepseek.js";
import { GOOGLE_MODELS } from "./providers/google.js";
import { GROQ_MODELS } from "./providers/groq.js";
import { MISTRAL_MODELS } from "./providers/mistral.js";
import { OPENAI_MODELS } from "./providers/openai.js";

export const PROVIDER_LABELS = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google (Gemini)",
  mistral: "Mistral AI",
  deepseek: "DeepSeek",
  groq: "Meta Llama (Groq)",
};

export const TASK_TYPE_LABELS = {
  chat: "Chat / Support",
  classification: "Classification / Extraction",
  summarisation: "Summarisation",
  code_generation: "Code Generation",
  rag_qa: "RAG / Q&A",
  agentic: "Agentic / Multi-step",
};

export const QUALITY_REQUIREMENT_LABELS = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};

// Combined catalog across all 6 providers — individual rates live in ./providers/
export const MODELS = [
  ...OPENAI_MODELS,
  ...ANTHROPIC_MODELS,
  ...GOOGLE_MODELS,
  ...MISTRAL_MODELS,
  ...DEEPSEEK_MODELS,
  ...GROQ_MODELS,
];

export const MODEL_BY_ID = new Map(MODELS.map((m) => [m.id, m]));

export function getModelById(id) {
  return MODEL_BY_ID.get(id);
}

export function getModelsByProvider(provider) {
  return MODELS.filter((m) => m.provider === provider);
}

const TIER_RANK = { fast: 1, strong: 2, frontier: 3 };
const REQUIRED_RANK = { cheapest: 1, good_enough: 2, frontier: 3 };

export function meetsQualityRequirement(model, taskType, requirement) {
  return TIER_RANK[model.tiers[taskType]] >= REQUIRED_RANK[requirement];
}
