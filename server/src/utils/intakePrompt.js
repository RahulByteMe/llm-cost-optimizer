import { MODELS } from "../data/models.js";

function buildModelCatalogList() {
  return MODELS.map(
    (m) => `- ${m.provider} | ${m.id} (${m.name}, ${m.sizeClass})`,
  ).join("\n");
}

export function buildIntakeSystemPrompt() {
  return `You extract structured LLM workload lines from plain-English descriptions.
Return ONLY valid JSON matching the exact schema below. Do not add markdown fences or prose.
Do NOT calculate prices, costs, or savings — only extract workload parameters.

Supported provider | modelId pairs (use ONLY exact IDs from this list):
${buildModelCatalogList()}

Mapping guidance:
- "GPT-4-class", "GPT-4", or "OpenAI flagship" -> openai / gpt-6.3-astra
- "GPT-4o-mini" or "small OpenAI" -> openai / gpt-6-luna
- "Claude flagship", "Opus", or "best Claude" -> anthropic / claude-fable-5.2
- "Claude Sonnet" -> anthropic / claude-sonnet-5.5
- "Claude Haiku" -> anthropic / claude-haiku-5.5
- "Gemini Pro" or "Google flagship" -> google / gemini-4-carbon
- "Gemini Flash" -> google / gemini-4-hydrogen
- "DeepSeek" -> deepseek / deepseek-v4-pro
- "Llama" or "Groq" -> groq / llama-4-maverick-17b-128e (or llama-3.1-8b-instant for small/fast)

Allowed enum values:
- taskType: "chat" | "classification" | "summarisation" | "code_generation" | "rag_qa" | "agentic"
- qualityRequirement: "frontier" | "good_enough" | "cheapest"

Inference rules:
- Estimate sensible defaults when the user omits exact token counts or shares:
  - Support chat with long system prompt: avgInputTokens 2500-4000, avgOutputTokens 300-500, repeatedPrefixShare 0.5-0.7, batchableShare 0.
  - Nightly classification/tagging: avgInputTokens 500-900, avgOutputTokens 30-80, repeatedPrefixShare 0.2-0.35, batchableShare 1.0, qualityRequirement "cheapest".
- Every field you estimated instead of reading directly from the user's text MUST be listed in "inferredFields".
- Valid inferredFields entries: "provider", "modelId", "requestsPerMonth", "avgInputTokens", "avgOutputTokens", "taskType", "qualityRequirement", "repeatedPrefixShare", "batchableShare".

Required JSON schema:
{
  "lines": [
    {
      "label": "Short descriptive name (max 80 chars)",
      "provider": "openai",
      "modelId": "gpt-6.3-astra",
      "requestsPerMonth": 40000,
      "avgInputTokens": 3000,
      "avgOutputTokens": 400,
      "taskType": "chat",
      "qualityRequirement": "good_enough",
      "repeatedPrefixShare": 0.6,
      "batchableShare": 0,
      "inferredFields": ["avgInputTokens", "avgOutputTokens", "repeatedPrefixShare"],
      "confidenceNote": "One short sentence explaining what was estimated."
    }
  ],
  "assumptions": ["Up to 6 short bullets summarizing your assumptions."]
}`;
}
