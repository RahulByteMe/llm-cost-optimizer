import { describe, expect, it } from "vitest";
import { parseIntakeResponse } from "@/lib/schema";

describe("intake JSON schema validation", () => {
  it("accepts valid structured JSON and preserves inferred field markers", () => {
    const raw = JSON.stringify({
      lines: [
        {
          label: "Support chatbot",
          provider: "openai",
          modelId: "gpt-6.3-astra",
          requestsPerMonth: 40000,
          avgInputTokens: 2500,
          avgOutputTokens: 350,
          taskType: "chat",
          qualityRequirement: "good_enough",
          repeatedPrefixShare: 0.65,
          batchableShare: 0,
          inferredFields: ["avgInputTokens", "avgOutputTokens", "repeatedPrefixShare"],
          confidenceNote: "Estimated token lengths for a support bot with a long system prompt.",
        },
      ],
      assumptions: ["Mapped 'GPT-4-class' to GPT-6.3 Astra (current OpenAI flagship)."],
    });

    const result = parseIntakeResponse(raw);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.lines).toHaveLength(1);
      expect(result.data.lines[0]!.inferredFields).toContain("avgInputTokens");
    }
  });

  it("strips markdown code fences before parsing valid JSON", () => {
    const raw = [
      "```json",
      JSON.stringify({
        lines: [
          {
            label: "Ticket tagger",
            provider: "anthropic",
            modelId: "claude-sonnet-5.5",
            requestsPerMonth: 200000,
            avgInputTokens: 600,
            avgOutputTokens: 40,
            taskType: "classification",
            qualityRequirement: "cheapest",
            repeatedPrefixShare: 0.3,
            batchableShare: 1,
            inferredFields: ["modelId", "avgInputTokens"],
          },
        ],
        assumptions: [],
      }),
      "```",
    ].join("\n");

    const result = parseIntakeResponse(raw);
    expect(result.ok).toBe(true);
  });

  it("fails gracefully on malformed JSON without throwing", () => {
    const result = parseIntakeResponse("{not valid json");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.toLowerCase()).toContain("malformed json");
    }
  });

  it("rejects hallucinated model IDs and provider mismatches", () => {
    const hallucinated = JSON.stringify({
      lines: [
        {
          label: "Bad model",
          provider: "openai",
          modelId: "gpt-99-magic",
          requestsPerMonth: 1000,
          avgInputTokens: 500,
          avgOutputTokens: 100,
          taskType: "chat",
          qualityRequirement: "good_enough",
          repeatedPrefixShare: 0,
          batchableShare: 0,
        },
      ],
    });
    const res1 = parseIntakeResponse(hallucinated);
    expect(res1.ok).toBe(false);
    if (!res1.ok) {
      expect(res1.error).toContain("not in the supported catalog");
    }

    const mismatch = JSON.stringify({
      lines: [
        {
          label: "Wrong provider",
          provider: "openai",
          modelId: "claude-sonnet-5.5",
          requestsPerMonth: 1000,
          avgInputTokens: 500,
          avgOutputTokens: 100,
          taskType: "chat",
          qualityRequirement: "good_enough",
          repeatedPrefixShare: 0,
          batchableShare: 0,
        },
      ],
    });
    const res2 = parseIntakeResponse(mismatch);
    expect(res2.ok).toBe(false);
    if (!res2.ok) {
      expect(res2.error).toContain("belongs to \"anthropic\"");
    }
  });

  it("rejects out-of-range numeric fields such as batchableShare > 1", () => {
    const raw = JSON.stringify({
      lines: [
        {
          label: "Invalid share",
          provider: "google",
          modelId: "gemini-4-hydrogen",
          requestsPerMonth: 10000,
          avgInputTokens: 1000,
          avgOutputTokens: 200,
          taskType: "summarisation",
          qualityRequirement: "good_enough",
          repeatedPrefixShare: 0.2,
          batchableShare: 1.5,
        },
      ],
    });

    const result = parseIntakeResponse(raw);
    expect(result.ok).toBe(false);
  });
});
