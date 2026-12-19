import { describe, expect, it } from "vitest";
import { parseIntakeResponse } from "../server/src/utils/intakeSchema.js";

describe("intakeSchema", () => {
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
        },
      ],
      assumptions: ["Mapped GPT-4-class to GPT-6.3 Astra."],
    });

    const result = parseIntakeResponse(raw);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.lines[0].inferredFields).toContain("avgInputTokens");
    }
  });

  it("strips markdown code fences before parsing", () => {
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
          },
        ],
      }),
      "```",
    ].join("\n");

    expect(parseIntakeResponse(raw).ok).toBe(true);
  });

  it("fails gracefully on malformed JSON without throwing", () => {
    const result = parseIntakeResponse("{not valid json");
    expect(result.ok).toBe(false);
    expect(result.error.toLowerCase()).toContain("malformed json");
  });

  it("rejects hallucinated model IDs and provider mismatches", () => {
    const hallucinated = parseIntakeResponse(
      JSON.stringify({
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
      }),
    );
    expect(hallucinated.ok).toBe(false);

    const mismatch = parseIntakeResponse(
      JSON.stringify({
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
      }),
    );
    expect(mismatch.ok).toBe(false);
  });

  it("rejects out-of-range numeric values", () => {
    const result = parseIntakeResponse(
      JSON.stringify({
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
      }),
    );
    expect(result.ok).toBe(false);
  });
});
