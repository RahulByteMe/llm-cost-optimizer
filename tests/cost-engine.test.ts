import { describe, expect, it } from "vitest";
import {
  CACHE_HIT_RATE,
  METERLINE_COMMITTED_DISCOUNT,
  calculateBaseMonthlyCost,
  calculateWorkloadReport,
  optimizeWorkloadLine,
} from "@/lib/cost-engine";
import { getModelById } from "@/lib/models";
import { createDefaultWorkloadLine } from "@/lib/schema";

describe("cost engine", () => {
  it("calculates current monthly cost accurately from published per-token prices", () => {
    const astra = getModelById("gpt-6.3-astra");
    expect(astra).toBeDefined();

    // 1M input @ $8.00 + 0.5M output @ $40.00 = $28.00
    const cost = calculateBaseMonthlyCost(astra!, {
      requestsPerMonth: 1_000,
      avgInputTokens: 1_000,
      avgOutputTokens: 500,
    });

    expect(cost).toBeCloseTo(28, 6);
  });

  it("applies long-context pricing tier automatically when input exceeds threshold", () => {
    const haiku = getModelById("claude-haiku-5.5")!;
    // Below 100K: $0.10 in / $0.50 out
    const shortCost = calculateBaseMonthlyCost(haiku, {
      requestsPerMonth: 10,
      avgInputTokens: 50_000,
      avgOutputTokens: 1_000,
    });
    // Above 100K: $0.50 in / $2.50 out
    const longCost = calculateBaseMonthlyCost(haiku, {
      requestsPerMonth: 10,
      avgInputTokens: 150_000,
      avgOutputTokens: 1_000,
    });

    expect(shortCost).toBeCloseTo(0.05 + 0.005, 6);
    expect(longCost).toBeCloseTo(0.75 + 0.025, 6);
  });

  it("proves levers are never double-counted (exact additive waterfall invariant)", () => {
    const line = createDefaultWorkloadLine("line-1", {
      provider: "anthropic",
      modelId: "claude-fable-5.2",
      requestsPerMonth: 40_000,
      avgInputTokens: 4_000,
      avgOutputTokens: 500,
      taskType: "chat",
      qualityRequirement: "good_enough",
      repeatedPrefixShare: 0.7,
      batchableShare: 0.5,
    });

    const result = optimizeWorkloadLine(line);
    const totalLevers =
      result.levers.downgrade +
      result.levers.caching +
      result.levers.batch +
      result.levers.routing +
      result.levers.committedCapacity;

    expect(result.currentMonthlyCost - totalLevers).toBeCloseTo(
      result.optimizedMonthlyCost,
      6,
    );

    // Crucial non-double-count check: caching on Claude Fable ($8 in) would be far larger
    // than caching on the downgraded model. Verify caching was computed on the recommended model!
    const fablesCacheCostWouldBe =
      ((40_000 * 4_000 * 0.7) / 1_000_000) *
      (8 - (CACHE_HIT_RATE * 0.2 + (1 - CACHE_HIT_RATE) * 10));
    expect(result.recommendedModelId).not.toBe("claude-fable-5.2");
    expect(result.levers.caching).toBeLessThan(fablesCacheCostWouldBe);

    // Meterline committed capacity must be 20% of post-routing spend, not original spend.
    expect(result.levers.committedCapacity).toBeCloseTo(
      result.costAfterRouting * METERLINE_COMMITTED_DISCOUNT,
      6,
    );
  });

  it("recommends downgrade for classification on frontier model to cheapest eligible model", () => {
    const line = createDefaultWorkloadLine("tickets", {
      label: "Nightly ticket tagger",
      provider: "openai",
      modelId: "gpt-6.3-astra",
      requestsPerMonth: 200_000,
      avgInputTokens: 800,
      avgOutputTokens: 50,
      taskType: "classification",
      qualityRequirement: "cheapest",
      repeatedPrefixShare: 0.3,
      batchableShare: 1.0,
    });

    const result = optimizeWorkloadLine(line);
    expect(result.recommendedModelId).toBe("llama-3.1-8b-instant");
    expect(result.levers.downgrade).toBeGreaterThan(0);
    // Llama on Groq has no published prompt cache or batch discount, so both MUST be 0.
    expect(result.levers.caching).toBe(0);
    expect(result.levers.batch).toBe(0);
    // Already on the cheapest catalog model, so routing savings MUST be 0.
    expect(result.levers.routing).toBe(0);
  });

  it("respects 'must stay frontier' quality requirement and does not downgrade below frontier", () => {
    const line = createDefaultWorkloadLine("agent", {
      provider: "anthropic",
      modelId: "claude-fable-5.2",
      requestsPerMonth: 10_000,
      avgInputTokens: 3_000,
      avgOutputTokens: 800,
      taskType: "agentic",
      qualityRequirement: "frontier",
      repeatedPrefixShare: 0.5,
      batchableShare: 0,
    });

    const result = optimizeWorkloadLine(line);
    const recommended = getModelById(result.recommendedModelId)!;
    expect(recommended.tiers.agentic).toBe("frontier");
    // Should still find a cheaper frontier option (e.g., Gemini 4 Carbon / Claude Opus 5.5 at $4/$20 vs $8/$40).
    expect(result.recommendedModelId).not.toBe("claude-fable-5.2");
    expect(result.levers.downgrade).toBeGreaterThan(0);
  });

  it("flags minimal savings honestly when workload is already efficient and small", () => {
    const line = createDefaultWorkloadLine("tiny", {
      provider: "groq",
      modelId: "llama-3.1-8b-instant",
      requestsPerMonth: 50_000,
      avgInputTokens: 300,
      avgOutputTokens: 100,
      taskType: "classification",
      qualityRequirement: "cheapest",
      repeatedPrefixShare: 0,
      batchableShare: 0,
    });

    const report = calculateWorkloadReport([line]);
    expect(report.savingsBand).toBe("minimal");
    expect(report.totals.monthlySavings).toBeLessThan(50);
    expect(report.lines[0]!.levers.downgrade).toBe(0);
  });

  it("flags high savings (> $1,000/month) accurately for large unoptimized workloads", () => {
    const report = calculateWorkloadReport([
      createDefaultWorkloadLine("support", {
        provider: "openai",
        modelId: "gpt-6.3-astra",
        requestsPerMonth: 40_000,
        avgInputTokens: 3_500,
        avgOutputTokens: 400,
        taskType: "chat",
        qualityRequirement: "good_enough",
        repeatedPrefixShare: 0.6,
        batchableShare: 0,
      }),
      createDefaultWorkloadLine("nightly", {
        provider: "openai",
        modelId: "gpt-6.3-astra",
        requestsPerMonth: 200_000,
        avgInputTokens: 800,
        avgOutputTokens: 50,
        taskType: "classification",
        qualityRequirement: "cheapest",
        repeatedPrefixShare: 0.25,
        batchableShare: 1.0,
      }),
    ]);

    expect(report.savingsBand).toBe("high");
    expect(report.totals.monthlySavings).toBeGreaterThan(1_000);
    expect(report.totals.annualSavings).toBeCloseTo(
      report.totals.monthlySavings * 12,
      6,
    );
  });

  it("returns up to 3 top model options with exact deltaFromCurrent", () => {
    const line = createDefaultWorkloadLine("rag", {
      provider: "openai",
      modelId: "gpt-6.2-sol",
      taskType: "rag_qa",
      qualityRequirement: "good_enough",
    });

    const result = optimizeWorkloadLine(line);
    expect(result.topOptions).toHaveLength(3);
    for (const opt of result.topOptions) {
      expect(opt.deltaFromCurrent).toBeCloseTo(
        opt.monthlyCost - result.currentMonthlyCost,
        6,
      );
    }
  });
});
