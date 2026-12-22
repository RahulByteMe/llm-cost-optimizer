# Prompts & Intake Schema

Plain-English intake is the **only** place TrimLine calls an LLM (`POST /api/intake`). All cost calculations and model recommendations are deterministic JavaScript (`server/src/utils/costCalculator.js`).

## Full system prompt

Generated dynamically by `buildIntakeSystemPrompt()` in `server/src/utils/intakePrompt.js` so the model catalog list can never drift from `server/src/data/models.js`:

```text
You extract structured LLM workload lines from plain-English descriptions.
Return ONLY valid JSON matching the exact schema below. Do not add markdown fences or prose.
Do NOT calculate prices, costs, or savings — only extract workload parameters.

Supported provider | modelId pairs (use ONLY exact IDs from this list):
- openai | gpt-6.3-astra (GPT-6.3 Astra, flagship)
- openai | gpt-6.2-sol (GPT-6.2 Sol, mid)
- openai | gpt-6-luna (GPT-6 Luna, small)
- anthropic | claude-fable-5.2 (Claude Fable 5.2, flagship)
- anthropic | claude-opus-5.5 (Claude Opus 5.5, flagship)
- anthropic | claude-sonnet-5.5 (Claude Sonnet 5.5, mid)
- anthropic | claude-haiku-5.5 (Claude Haiku 5.5, small)
- google | gemini-4-carbon (Gemini 4 Carbon, flagship)
- google | gemini-4-hydrogen (Gemini 4 Hydrogen, mid)
- google | gemini-3.1-flash-lite (Gemini 3.1 Flash-Lite, small)
- mistral | mistral-large-4 (Mistral Large 4, flagship)
- mistral | mistral-medium-3.5 (Mistral Medium 3.5, mid)
- mistral | mistral-small-4 (Mistral Small 4, small)
- mistral | ministral-3-3b (Ministral 3 (3B), small)
- deepseek | deepseek-v4-pro (DeepSeek V4 Pro, flagship)
- deepseek | deepseek-flash (DeepSeek Flash (V4.1), mid)
- groq | llama-4-maverick-17b-128e (Llama 4 Maverick (17B-128E), flagship)
- groq | llama-4-scout-17b-16e (Llama 4 Scout (17B-16E), mid)
- groq | llama-3.1-8b-instant (Llama 3.1 8B Instant, small)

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
}
```

## Output validation schema

Enforced in `server/src/utils/intakeSchema.js` with Zod (`IntakeResponseSchema`):
- `lines`: 1–10 items
- `provider`: enum of the 6 supported providers
- `modelId`: must exist in `MODEL_BY_ID` **and** belong to `provider` (prevents hallucinated models and mismatched provider pairs)
- `requestsPerMonth`: integer `1..1,000,000,000`
- `avgInputTokens`: integer `1..1,000,000`
- `avgOutputTokens`: integer `1..128,000`
- `repeatedPrefixShare` & `batchableShare`: finite float `0..1`
- `inferredFields`: array of allowed field names
- On malformed JSON or schema failure: never throws, returns `{ ok: false, fallbackToManual: true, error }`.

## Why we wrote it this way
1. **Dynamic catalog injection:** Generating the allowed `provider | modelId` list directly from `models.js` guarantees the prompt and Zod validator never disagree when models change.
2. **Low temperature (`0.1`) + `response_format: { type: "json_object" }`:** Keeps extraction consistent and eliminates chatty wrappers (and `parseIntakeResponse` still strips markdown fences defensively).
3. **Explicit `inferredFields` contract:** Users distrust silent guesses. Marking estimated fields with amber **`Inferred`** pills lets users inspect and edit token counts before running cost math.
4. **Cheap model by default (`gemini-3.1-flash-lite` or `gpt-6-luna`):** Simple structured extraction doesn't need a flagship model. `server/src/routes/intakeRoutes.js` automatically uses **Google Gemini (`gemini-3.1-flash-lite`)** when `GEMINI_API_KEY` is set (verified live at `~$0.0011`/call with `HTTP 200` and valid JSON) and falls back to **OpenAI (`gpt-6-luna`)** when only `OPENAI_API_KEY` is configured. Paired with a `900`-token output cap, the `$5.00/day` hard cap easily covers thousands of requests/day.

## What we tried that didn't work
1. **Not listing exact model IDs:** Early prompt drafts only told the LLM to "pick the closest current OpenAI/Anthropic model." On inputs like *"GPT-4-class support bot"*, it returned legacy/hallucinated IDs (`gpt-4o`, `claude-3-5-sonnet`) that failed Zod validation and forced unnecessary fallback errors. Adding the exact catalog list + phrase mapping guidance solved this.
2. **Asking for percentages (`0..100`) instead of fractions (`0..1`):** The model occasionally mixed `0.6` and `60` in the same payload (`repeatedPrefixShare: 60`, `batchableShare: 0.5`), failing range validation. Standardizing the schema example and prompt on `0..1` floats removed that ambiguity.
3. **Letting the LLM compute costs:** Asking the model to estimate dollar spend alongside extraction caused hallucinated math and occasional markdown explanations outside JSON. Keeping the prompt strictly focused on parameter extraction gave cleaner JSON and 100% reproducible math.
