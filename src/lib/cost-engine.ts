import {
  MODELS,
  MODEL_BY_ID,
  meetsQualityRequirement,
  type ModelSpec,
  type QualityTier,
  type TaskType,
} from "./models";
import type { WorkloadLine } from "./schema";

/** Assumed prompt-cache hit rate on repeated prefix tokens (10% left for TTL expiry / cold starts). */
export const CACHE_HIT_RATE = 0.9;

/** Flat committed-use capacity discount modeled for Meterline. */
export const METERLINE_COMMITTED_DISCOUNT = 0.2;

/** Thresholds for honest UI framing on the results page. */
export const HIGH_SAVINGS_THRESHOLD_USD = 1_000;
export const LOW_SAVINGS_THRESHOLD_USD = 50;

/**
 * Assumed share of real-time requests that a lightweight router can safely
 * send to a small model, by task type.
 */
export const ROUTING_EASY_SHARE: Record<TaskType, { share: number; reason: string }> = {
  classification: {
    share: 0.7,
    reason: "Most tagging and extraction inputs match unambiguous templates.",
  },
  chat: {
    share: 0.55,
    reason: "FAQ lookups, greetings, and follow-up confirmations rarely need a larger model.",
  },
  rag_qa: {
    share: 0.5,
    reason: "Direct factual lookups grounded in retrieved context are often easy for small models.",
  },
  summarisation: {
    share: 0.45,
    reason: "Short, structured summaries work well on compact models while long docs escalate.",
  },
  code_generation: {
    share: 0.25,
    reason: "Only boilerplate, formatting, and small edits route safely to compact models.",
  },
  agentic: {
    share: 0.2,
    reason: "Multi-step planning is sensitive to errors, so most steps remain on the primary model.",
  },
};

export interface EffectiveRates {
  inputPer1M: number;
  outputPer1M: number;
  cacheReadPer1M: number | null;
  cacheWritePer1M: number | null;
}

export interface ModelComparisonOption {
  modelId: string;
  modelName: string;
  providerName: string;
  qualityTier: QualityTier;
  monthlyCost: number;
  deltaFromCurrent: number;
  tradeOff: string;
  isCurrent: boolean;
  isRecommended: boolean;
}

export interface LeverBreakdown {
  downgrade: number;
  caching: number;
  batch: number;
  routing: number;
  committedCapacity: number;
}

export interface LineCostResult {
  lineId: string;
  label: string;
  taskType: TaskType;
  currentModelId: string;
  currentModelName: string;
  recommendedModelId: string;
  recommendedModelName: string;
  routingTargetModelId: string | null;
  routingTargetModelName: string | null;
  routingEasyShareUsed: number;
  routingReason: string;
  currentMonthlyCost: number;
  costAfterDowngrade: number;
  costAfterCaching: number;
  costAfterBatch: number;
  costAfterRouting: number;
  optimizedMonthlyCost: number;
  savingsBeforeMeterline: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  levers: LeverBreakdown;
  oneSentenceReason: string;
  topOptions: ModelComparisonOption[];
}

export type SavingsBand = "high" | "moderate" | "minimal";

export interface WorkloadCostReport {
  lines: LineCostResult[];
  totals: {
    currentMonthlyCost: number;
    optimizedWithoutMeterline: number;
    optimizedMonthlyCost: number;
    monthlySavings: number;
    annualSavings: number;
    savingsPercent: number;
    levers: LeverBreakdown;
  };
  savingsBand: SavingsBand;
  leverOrderExplanation: string[];
  assumptions: string[];
}

export function getEffectiveRates(
  model: ModelSpec,
  avgInputTokens: number,
): EffectiveRates {
  const { pricing } = model;
  const isLongContext =
    pricing.longContextThreshold !== undefined &&
    avgInputTokens > pricing.longContextThreshold;

  return {
    inputPer1M:
      isLongContext && pricing.longInputPer1M !== undefined
        ? pricing.longInputPer1M
        : pricing.inputPer1M,
    outputPer1M:
      isLongContext && pricing.longOutputPer1M !== undefined
        ? pricing.longOutputPer1M
        : pricing.outputPer1M,
    cacheReadPer1M:
      isLongContext && pricing.longCacheReadPer1M !== undefined
        ? pricing.longCacheReadPer1M
        : pricing.cacheReadPer1M,
    cacheWritePer1M: pricing.cacheWritePer1M,
  };
}

export function calculateBaseMonthlyCost(
  model: ModelSpec,
  line: Pick<WorkloadLine, "requestsPerMonth" | "avgInputTokens" | "avgOutputTokens">,
): number {
  const rates = getEffectiveRates(model, line.avgInputTokens);
  const totalInputTokens = line.requestsPerMonth * line.avgInputTokens;
  const totalOutputTokens = line.requestsPerMonth * line.avgOutputTokens;
  return (
    (totalInputTokens / 1_000_000) * rates.inputPer1M +
    (totalOutputTokens / 1_000_000) * rates.outputPer1M
  );
}

/**
 * Calculates prompt caching savings on a specific model using a conservative
 * hit/miss amortization (90% hit rate, 10% write/refresh). Returns 0 if the
 * model has no cache-read discount or if write overhead eliminates savings.
 */
function calculateCachingSavingsOnModel(
  model: ModelSpec,
  line: WorkloadLine,
): number {
  if (line.repeatedPrefixShare <= 0) return 0;

  const rates = getEffectiveRates(model, line.avgInputTokens);
  if (rates.cacheReadPer1M === null) return 0;

  const prefixTokens =
    line.requestsPerMonth * line.avgInputTokens * line.repeatedPrefixShare;
  const uncachedPrefixCost = (prefixTokens / 1_000_000) * rates.inputPer1M;

  // Implicit caching providers list cacheWritePer1M = 0; misses still bill at standard input.
  const missRate =
    rates.cacheWritePer1M !== null && rates.cacheWritePer1M > 0
      ? rates.cacheWritePer1M
      : rates.inputPer1M;

  const cachedPrefixCost =
    (prefixTokens / 1_000_000) *
    (CACHE_HIT_RATE * rates.cacheReadPer1M + (1 - CACHE_HIT_RATE) * missRate);

  return Math.max(0, uncachedPrefixCost - cachedPrefixCost);
}

/**
 * Calculates deterministic, non-double-counted cost optimizations for a single line.
 *
 * Exact lever order:
 * 1. Model downgrade (cheapest model meeting the quality requirement for this task)
 * 2. Prompt caching (evaluated on the recommended model only)
 * 3. Batch pricing (evaluated on remaining cost after caching for batchable traffic)
 * 4. Smart routing (evaluated only on non-batched real-time traffic remaining after caching)
 * 5. Meterline committed capacity (flat 20% off remaining optimized spend)
 */
export function optimizeWorkloadLine(line: WorkloadLine): LineCostResult {
  const currentModel = MODEL_BY_ID.get(line.modelId);
  if (!currentModel) {
    throw new Error(`Unknown model ID: "${line.modelId}"`);
  }

  const currentMonthlyCost = calculateBaseMonthlyCost(currentModel, line);

  // Rank eligible models by base monthly cost.
  const eligibleModels = MODELS.filter((m) =>
    meetsQualityRequirement(m, line.taskType, line.qualityRequirement),
  )
    .map((model) => ({
      model,
      monthlyCost: calculateBaseMonthlyCost(model, line),
    }))
    .sort((a, b) => a.monthlyCost - b.monthlyCost);

  const cheapestEligible = eligibleModels[0];
  const shouldDowngrade =
    cheapestEligible !== undefined &&
    cheapestEligible.monthlyCost < currentMonthlyCost;

  const recommendedModel = shouldDowngrade ? cheapestEligible.model : currentModel;
  const costAfterDowngrade = shouldDowngrade
    ? cheapestEligible.monthlyCost
    : currentMonthlyCost;

  // Lever 1: Model downgrade
  const downgradeSavings = Math.max(0, currentMonthlyCost - costAfterDowngrade);

  // Lever 2: Prompt caching (on recommended model ONLY — never on replaced model)
  const cachingSavings = Math.min(
    costAfterDowngrade,
    calculateCachingSavingsOnModel(recommendedModel, line),
  );
  const costAfterCaching = Math.max(0, costAfterDowngrade - cachingSavings);

  // Lever 3: Batch pricing (on remaining post-cache cost for async share)
  const batchDiscount = recommendedModel.pricing.batchDiscount;
  let batchSavings = 0;
  if (line.batchableShare > 0 && batchDiscount > 0) {
    if (recommendedModel.pricing.batchStacksWithCache) {
      batchSavings = costAfterCaching * line.batchableShare * batchDiscount;
    } else {
      // Non-stacking: take marginal gain above caching already applied to the batch slice.
      const batchOnlyOnSlice =
        costAfterDowngrade * line.batchableShare * batchDiscount;
      const cacheAlreadyOnSlice = cachingSavings * line.batchableShare;
      batchSavings = Math.max(0, batchOnlyOnSlice - cacheAlreadyOnSlice);
    }
  }
  batchSavings = Math.min(costAfterCaching, batchSavings);
  const costAfterBatch = Math.max(0, costAfterCaching - batchSavings);

  // Lever 4: Smart routing (ONLY on remaining non-batched real-time traffic after caching)
  const realtimeShare = Math.max(0, 1 - line.batchableShare);
  const routingConfig = ROUTING_EASY_SHARE[line.taskType];

  const cheapestCatalogModel = MODELS.map((model) => ({
    model,
    monthlyCost: calculateBaseMonthlyCost(model, line),
  })).sort((a, b) => a.monthlyCost - b.monthlyCost)[0];

  let routingSavings = 0;
  let routingTargetModel: ModelSpec | null = null;
  let routingEasyShareUsed = 0;

  if (
    realtimeShare > 0 &&
    cheapestCatalogModel !== undefined &&
    cheapestCatalogModel.model.id !== recommendedModel.id
  ) {
    const realtimeCostAfterCaching = costAfterCaching * realtimeShare;
    const smallModelRealtimeCost = cheapestCatalogModel.monthlyCost * realtimeShare;

    // Only route when the small model is actually cheaper than the post-cache primary model.
    if (smallModelRealtimeCost < realtimeCostAfterCaching) {
      routingSavings =
        (realtimeCostAfterCaching - smallModelRealtimeCost) * routingConfig.share;
      routingTargetModel = cheapestCatalogModel.model;
      routingEasyShareUsed = routingConfig.share;
    }
  }
  routingSavings = Math.min(costAfterBatch, Math.max(0, routingSavings));
  const costAfterRouting = Math.max(0, costAfterBatch - routingSavings);

  // Lever 5: Meterline committed capacity (flat 20% off remaining optimized bill)
  const committedCapacitySavings =
    costAfterRouting * METERLINE_COMMITTED_DISCOUNT;
  const optimizedMonthlyCost = Math.max(
    0,
    costAfterRouting - committedCapacitySavings,
  );

  const savingsBeforeMeterline = Math.max(0, currentMonthlyCost - costAfterRouting);
  const totalMonthlySavings = Math.max(0, currentMonthlyCost - optimizedMonthlyCost);
  const totalAnnualSavings = totalMonthlySavings * 12;

  // Build top 3 options comparison (ensure current is visible only if relevant or top 3 eligible)
  const topThreeEligible = eligibleModels.slice(0, 3);
  const topOptions: ModelComparisonOption[] = topThreeEligible.map(
    ({ model, monthlyCost }) => ({
      modelId: model.id,
      modelName: model.name,
      providerName: model.providerName,
      qualityTier: model.tiers[line.taskType],
      monthlyCost,
      deltaFromCurrent: monthlyCost - currentMonthlyCost,
      tradeOff: model.tradeOff,
      isCurrent: model.id === currentModel.id,
      isRecommended: model.id === recommendedModel.id,
    }),
  );

  const oneSentenceReason = buildOneSentenceReason({
    currentModel,
    recommendedModel,
    downgradeSavings,
    cachingSavings,
    batchSavings,
    routingSavings,
    routingTargetModel,
    routingEasyShareUsed,
  });

  return {
    lineId: line.id,
    label: line.label,
    taskType: line.taskType,
    currentModelId: currentModel.id,
    currentModelName: currentModel.name,
    recommendedModelId: recommendedModel.id,
    recommendedModelName: recommendedModel.name,
    routingTargetModelId: routingTargetModel?.id ?? null,
    routingTargetModelName: routingTargetModel?.name ?? null,
    routingEasyShareUsed,
    routingReason: routingTargetModel ? routingConfig.reason : "Already on the lowest-cost model for real-time traffic.",
    currentMonthlyCost,
    costAfterDowngrade,
    costAfterCaching,
    costAfterBatch,
    costAfterRouting,
    optimizedMonthlyCost,
    savingsBeforeMeterline,
    totalMonthlySavings,
    totalAnnualSavings,
    levers: {
      downgrade: downgradeSavings,
      caching: cachingSavings,
      batch: batchSavings,
      routing: routingSavings,
      committedCapacity: committedCapacitySavings,
    },
    oneSentenceReason,
    topOptions,
  };
}

function buildOneSentenceReason(params: {
  currentModel: ModelSpec;
  recommendedModel: ModelSpec;
  downgradeSavings: number;
  cachingSavings: number;
  batchSavings: number;
  routingSavings: number;
  routingTargetModel: ModelSpec | null;
  routingEasyShareUsed: number;
}): string {
  const {
    currentModel,
    recommendedModel,
    downgradeSavings,
    cachingSavings,
    batchSavings,
    routingSavings,
    routingTargetModel,
    routingEasyShareUsed,
  } = params;

  const extras: string[] = [];
  if (cachingSavings > 0.5) extras.push("prompt caching");
  if (batchSavings > 0.5) extras.push("24-hour batch pricing");
  if (routingSavings > 0.5 && routingTargetModel) {
    extras.push(
      `routing ${Math.round(routingEasyShareUsed * 100)}% of easy real-time requests to ${routingTargetModel.name}`,
    );
  }

  if (downgradeSavings > 0.5) {
    const extraClause =
      extras.length > 0 ? ` and layer ${extras.join(", ")}` : "";
    return `Switch from ${currentModel.name} to ${recommendedModel.name} at the required quality tier${extraClause}.`;
  }

  if (extras.length > 0) {
    return `Keep ${currentModel.name} (already the cheapest eligible model), then enable ${extras.join(", ")}.`;
  }

  return `${currentModel.name} is already the lowest-cost model meeting your quality tier with no unused caching or batch levers.`;
}

export function calculateWorkloadReport(lines: WorkloadLine[]): WorkloadCostReport {
  const lineResults = lines.map(optimizeWorkloadLine);

  const totals = lineResults.reduce(
    (acc, r) => ({
      currentMonthlyCost: acc.currentMonthlyCost + r.currentMonthlyCost,
      optimizedWithoutMeterline: acc.optimizedWithoutMeterline + r.costAfterRouting,
      optimizedMonthlyCost: acc.optimizedMonthlyCost + r.optimizedMonthlyCost,
      monthlySavings: acc.monthlySavings + r.totalMonthlySavings,
      annualSavings: acc.annualSavings + r.totalAnnualSavings,
      levers: {
        downgrade: acc.levers.downgrade + r.levers.downgrade,
        caching: acc.levers.caching + r.levers.caching,
        batch: acc.levers.batch + r.levers.batch,
        routing: acc.levers.routing + r.levers.routing,
        committedCapacity:
          acc.levers.committedCapacity + r.levers.committedCapacity,
      },
    }),
    {
      currentMonthlyCost: 0,
      optimizedWithoutMeterline: 0,
      optimizedMonthlyCost: 0,
      monthlySavings: 0,
      annualSavings: 0,
      levers: {
        downgrade: 0,
        caching: 0,
        batch: 0,
        routing: 0,
        committedCapacity: 0,
      },
    },
  );

  const savingsPercent =
    totals.currentMonthlyCost > 0
      ? (totals.monthlySavings / totals.currentMonthlyCost) * 100
      : 0;

  let savingsBand: SavingsBand = "moderate";
  if (totals.monthlySavings > HIGH_SAVINGS_THRESHOLD_USD) {
    savingsBand = "high";
  } else if (totals.monthlySavings < LOW_SAVINGS_THRESHOLD_USD) {
    savingsBand = "minimal";
  }

  return {
    lines: lineResults,
    totals: {
      ...totals,
      savingsPercent,
    },
    savingsBand,
    leverOrderExplanation: [
      "1. Model downgrade runs first so every pricing lever below is calculated on the recommended model, never the model you are leaving.",
      "2. Prompt caching runs second on the recommended model's repeated prefix share (assuming a 90% cache hit rate and 10% write/refresh).",
      "3. Batch pricing runs third on the post-cache cost for the share of requests that can wait 24 hours.",
      "4. Smart routing runs fourth strictly on the remaining non-batched real-time traffic, using task-specific easy/complex splits.",
      "5. Meterline committed capacity assumes a flat 20% discount off the already-optimized bill — never off unoptimized list spend.",
    ],
    assumptions: [
      "Baseline current spend assumes standard on-demand list pricing without prompt caching or batch discounts.",
      "DeepSeek prices use Peak rates conservatively; shifting traffic to off-peak UTC hours cuts DeepSeek spend another 50%.",
      "Meterline committed capacity is modeled as a flat 20% discount on top of your optimized API spend.",
      "Output token counts are held constant across models; reasoning-heavy models may emit more internal tokens in practice.",
    ],
  };
}
