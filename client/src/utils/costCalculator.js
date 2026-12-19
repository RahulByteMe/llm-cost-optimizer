import { MODELS, MODEL_BY_ID, meetsQualityRequirement } from "../data/models.js";

// Assumed prompt-cache hit rate on repeated prefix tokens (10% left for TTL expiry / cold starts).
export const CACHE_HIT_RATE = 0.9;

// Flat committed-use capacity discount modeled for Meterline.
export const METERLINE_COMMITTED_DISCOUNT = 0.2;

export const HIGH_SAVINGS_THRESHOLD_USD = 1000;
export const LOW_SAVINGS_THRESHOLD_USD = 50;

// Assumed share of real-time requests a lightweight router can send to a small model.
export const ROUTING_EASY_SHARE = {
  classification: {
    share: 0.7,
    reason: "Most tagging and extraction inputs match unambiguous templates.",
  },
  chat: {
    share: 0.55,
    reason: "FAQ lookups, greetings, and follow-ups rarely need a larger model.",
  },
  rag_qa: {
    share: 0.5,
    reason: "Direct factual lookups grounded in retrieved context fit compact models.",
  },
  summarisation: {
    share: 0.45,
    reason: "Short structured summaries work well on compact models while long docs escalate.",
  },
  code_generation: {
    share: 0.25,
    reason: "Only boilerplate, formatting, and small edits route safely to compact models.",
  },
  agentic: {
    share: 0.2,
    reason: "Multi-step planning is sensitive to errors, so most steps stay on the primary model.",
  },
};

export function getEffectiveRates(model, avgInputTokens) {
  const p = model.pricing;
  const isLong = p.longContextThreshold !== undefined && avgInputTokens > p.longContextThreshold;
  return {
    inputPer1M: isLong && p.longInputPer1M !== undefined ? p.longInputPer1M : p.inputPer1M,
    outputPer1M: isLong && p.longOutputPer1M !== undefined ? p.longOutputPer1M : p.outputPer1M,
    cacheReadPer1M:
      isLong && p.longCacheReadPer1M !== undefined ? p.longCacheReadPer1M : p.cacheReadPer1M,
    cacheWritePer1M: p.cacheWritePer1M,
  };
}

export function calculateBaseMonthlyCost(model, line) {
  const rates = getEffectiveRates(model, line.avgInputTokens);
  const inputTokens = line.requestsPerMonth * line.avgInputTokens;
  const outputTokens = line.requestsPerMonth * line.avgOutputTokens;
  return (
    (inputTokens / 1_000_000) * rates.inputPer1M +
    (outputTokens / 1_000_000) * rates.outputPer1M
  );
}

function calculateCachingSavings(model, line) {
  if (line.repeatedPrefixShare <= 0) return 0;

  const rates = getEffectiveRates(model, line.avgInputTokens);
  if (rates.cacheReadPer1M === null) return 0;

  const prefixTokens = line.requestsPerMonth * line.avgInputTokens * line.repeatedPrefixShare;
  const uncachedCost = (prefixTokens / 1_000_000) * rates.inputPer1M;

  // Implicit caching has no write fee, but misses still bill at standard input.
  const missRate =
    rates.cacheWritePer1M !== null && rates.cacheWritePer1M > 0
      ? rates.cacheWritePer1M
      : rates.inputPer1M;

  const cachedCost =
    (prefixTokens / 1_000_000) *
    (CACHE_HIT_RATE * rates.cacheReadPer1M + (1 - CACHE_HIT_RATE) * missRate);

  return Math.max(0, uncachedCost - cachedCost);
}

function buildReason({
  currentModel,
  recommendedModel,
  downgrade,
  caching,
  batch,
  routing,
  routingTarget,
  routingShare,
}) {
  const extras = [];
  if (caching > 0.5) extras.push("prompt caching");
  if (batch > 0.5) extras.push("24-hour batch pricing");
  if (routing > 0.5 && routingTarget) {
    extras.push(`routing ${Math.round(routingShare * 100)}% of easy real-time requests to ${routingTarget.name}`);
  }

  if (downgrade > 0.5) {
    const suffix = extras.length > 0 ? ` and layer ${extras.join(", ")}` : "";
    return `Switch from ${currentModel.name} to ${recommendedModel.name} at the required quality tier${suffix}.`;
  }
  if (extras.length > 0) {
    return `Keep ${currentModel.name} (already the cheapest eligible model), then enable ${extras.join(", ")}.`;
  }
  return `${currentModel.name} is already the lowest-cost model meeting your quality tier with no unused caching or batch levers.`;
}

/**
 * Deterministic, non-double-counting optimization for one workload line.
 * Order:
 *  1. Model downgrade (sets recommended model for every lever below)
 *  2. Prompt caching (on recommended model only)
 *  3. Batch pricing (on remaining post-cache cost for async traffic)
 *  4. Smart routing (on remaining non-batched real-time traffic only)
 *  5. Meterline committed capacity (flat 20% off remaining optimized spend)
 */
export function optimizeWorkloadLine(line) {
  const currentModel = MODEL_BY_ID.get(line.modelId);
  if (!currentModel) {
    throw new Error(`Unknown model ID: "${line.modelId}"`);
  }

  const currentMonthlyCost = calculateBaseMonthlyCost(currentModel, line);

  const eligible = MODELS.filter((m) =>
    meetsQualityRequirement(m, line.taskType, line.qualityRequirement),
  )
    .map((model) => ({ model, monthlyCost: calculateBaseMonthlyCost(model, line) }))
    .sort((a, b) => a.monthlyCost - b.monthlyCost);

  const cheapestEligible = eligible[0];
  const shouldDowngrade = cheapestEligible && cheapestEligible.monthlyCost < currentMonthlyCost;
  const recommendedModel = shouldDowngrade ? cheapestEligible.model : currentModel;
  const costAfterDowngrade = shouldDowngrade ? cheapestEligible.monthlyCost : currentMonthlyCost;

  // 1. Model downgrade
  const downgrade = Math.max(0, currentMonthlyCost - costAfterDowngrade);

  // 2. Prompt caching (on recommended model ONLY)
  const caching = Math.min(costAfterDowngrade, calculateCachingSavings(recommendedModel, line));
  const costAfterCaching = Math.max(0, costAfterDowngrade - caching);

  // 3. Batch pricing
  const batchDiscount = recommendedModel.pricing.batchDiscount;
  let batch = 0;
  if (line.batchableShare > 0 && batchDiscount > 0) {
    if (recommendedModel.pricing.batchStacksWithCache) {
      batch = costAfterCaching * line.batchableShare * batchDiscount;
    } else {
      const batchOnlySlice = costAfterDowngrade * line.batchableShare * batchDiscount;
      const cacheOnSlice = caching * line.batchableShare;
      batch = Math.max(0, batchOnlySlice - cacheOnSlice);
    }
  }
  batch = Math.min(costAfterCaching, batch);
  const costAfterBatch = Math.max(0, costAfterCaching - batch);

  // 4. Smart routing (only on non-batched real-time traffic remaining after caching)
  const realtimeShare = Math.max(0, 1 - line.batchableShare);
  const routingConfig = ROUTING_EASY_SHARE[line.taskType];
  const cheapestAny = MODELS.map((model) => ({
    model,
    monthlyCost: calculateBaseMonthlyCost(model, line),
  })).sort((a, b) => a.monthlyCost - b.monthlyCost)[0];

  let routing = 0;
  let routingTarget = null;
  let routingEasyShareUsed = 0;

  if (realtimeShare > 0 && cheapestAny && cheapestAny.model.id !== recommendedModel.id) {
    const realtimeCost = costAfterCaching * realtimeShare;
    const smallRealtimeCost = cheapestAny.monthlyCost * realtimeShare;
    if (smallRealtimeCost < realtimeCost) {
      routing = (realtimeCost - smallRealtimeCost) * routingConfig.share;
      routingTarget = cheapestAny.model;
      routingEasyShareUsed = routingConfig.share;
    }
  }
  routing = Math.min(costAfterBatch, Math.max(0, routing));
  const costAfterRouting = Math.max(0, costAfterBatch - routing);

  // 5. Meterline committed capacity (20% off remaining optimized bill)
  const committedCapacity = costAfterRouting * METERLINE_COMMITTED_DISCOUNT;
  const optimizedMonthlyCost = Math.max(0, costAfterRouting - committedCapacity);

  const totalMonthlySavings = Math.max(0, currentMonthlyCost - optimizedMonthlyCost);
  const topOptions = eligible.slice(0, 3).map(({ model, monthlyCost }) => ({
    modelId: model.id,
    modelName: model.name,
    providerName: model.providerName,
    qualityTier: model.tiers[line.taskType],
    monthlyCost,
    deltaFromCurrent: monthlyCost - currentMonthlyCost,
    tradeOff: model.tradeOff,
    isCurrent: model.id === currentModel.id,
    isRecommended: model.id === recommendedModel.id,
  }));

  return {
    lineId: line.id,
    label: line.label,
    taskType: line.taskType,
    currentModelId: currentModel.id,
    currentModelName: currentModel.name,
    recommendedModelId: recommendedModel.id,
    recommendedModelName: recommendedModel.name,
    routingTargetModelId: routingTarget ? routingTarget.id : null,
    routingTargetModelName: routingTarget ? routingTarget.name : null,
    routingEasyShareUsed,
    routingReason: routingTarget
      ? routingConfig.reason
      : "Already on the lowest-cost model for real-time traffic.",
    currentMonthlyCost,
    costAfterDowngrade,
    costAfterCaching,
    costAfterBatch,
    costAfterRouting,
    optimizedMonthlyCost,
    savingsBeforeMeterline: Math.max(0, currentMonthlyCost - costAfterRouting),
    totalMonthlySavings,
    totalAnnualSavings: totalMonthlySavings * 12,
    levers: { downgrade, caching, batch, routing, committedCapacity },
    oneSentenceReason: buildReason({
      currentModel,
      recommendedModel,
      downgrade,
      caching,
      batch,
      routing,
      routingTarget,
      routingShare: routingEasyShareUsed,
    }),
    topOptions,
  };
}

export function calculateWorkloadReport(lines) {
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
        committedCapacity: acc.levers.committedCapacity + r.levers.committedCapacity,
      },
    }),
    {
      currentMonthlyCost: 0,
      optimizedWithoutMeterline: 0,
      optimizedMonthlyCost: 0,
      monthlySavings: 0,
      annualSavings: 0,
      levers: { downgrade: 0, caching: 0, batch: 0, routing: 0, committedCapacity: 0 },
    },
  );

  const savingsPercent =
    totals.currentMonthlyCost > 0 ? (totals.monthlySavings / totals.currentMonthlyCost) * 100 : 0;

  let savingsBand = "moderate";
  if (totals.monthlySavings > HIGH_SAVINGS_THRESHOLD_USD) savingsBand = "high";
  else if (totals.monthlySavings < LOW_SAVINGS_THRESHOLD_USD) savingsBand = "minimal";

  return {
    lines: lineResults,
    totals: { ...totals, savingsPercent },
    savingsBand,
    leverOrderExplanation: [
      "1. Model downgrade runs first so every pricing lever below applies to the recommended model, never the one you replaced.",
      "2. Prompt caching runs second on the recommended model's repeated prefix share (90% hit / 10% write or miss).",
      "3. Batch pricing runs third on post-cache cost for the share of requests that can wait 24 hours.",
      "4. Smart routing runs fourth strictly on remaining non-batched real-time traffic, using task-specific easy/complex splits.",
      "5. Meterline committed capacity assumes a flat 20% off the already-optimized bill — never off unoptimized list spend.",
    ],
    assumptions: [
      "Baseline current spend assumes standard on-demand list pricing without prompt caching or batch discounts.",
      "DeepSeek prices use Peak rates conservatively; shifting jobs to off-peak UTC cuts DeepSeek spend another 50%.",
      "Meterline committed capacity is modeled as a flat 20% discount on top of your optimized API spend.",
      "Output token counts are held constant across models; reasoning-heavy models may emit more internal tokens in practice.",
    ],
  };
}
