import { z } from "zod";
import { MODEL_BY_ID } from "../data/models.js";

export const ProviderIdSchema = z.enum([
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "groq",
]);

export const TaskTypeSchema = z.enum([
  "chat",
  "classification",
  "summarisation",
  "code_generation",
  "rag_qa",
  "agentic",
]);

export const QualityRequirementSchema = z.enum([
  "frontier",
  "good_enough",
  "cheapest",
]);

export const WorkloadLineSchema = z.object({
  id: z.string().min(1).max(64),
  label: z.string().trim().min(1).max(80),
  provider: ProviderIdSchema,
  modelId: z.string().min(1).refine((id) => MODEL_BY_ID.has(id), {
    message: "Unknown model ID",
  }),
  requestsPerMonth: z.number().finite().int().min(1).max(1_000_000_000),
  avgInputTokens: z.number().finite().int().min(1).max(1_000_000),
  avgOutputTokens: z.number().finite().int().min(1).max(128_000),
  taskType: TaskTypeSchema,
  qualityRequirement: QualityRequirementSchema,
  repeatedPrefixShare: z.number().finite().min(0).max(1),
  batchableShare: z.number().finite().min(0).max(1),
});

export const WorkloadInputSchema = z.object({
  lines: z.array(WorkloadLineSchema).min(1).max(20),
});

export const InferableFieldSchema = z.enum([
  "provider",
  "modelId",
  "requestsPerMonth",
  "avgInputTokens",
  "avgOutputTokens",
  "taskType",
  "qualityRequirement",
  "repeatedPrefixShare",
  "batchableShare",
]);

export const IntakeLineSchema = z
  .object({
    label: z.string().trim().min(1).max(80),
    provider: ProviderIdSchema,
    modelId: z.string().min(1),
    requestsPerMonth: z.number().finite().int().min(1).max(1_000_000_000),
    avgInputTokens: z.number().finite().int().min(1).max(1_000_000),
    avgOutputTokens: z.number().finite().int().min(1).max(128_000),
    taskType: TaskTypeSchema,
    qualityRequirement: QualityRequirementSchema,
    repeatedPrefixShare: z.number().finite().min(0).max(1),
    batchableShare: z.number().finite().min(0).max(1),
    inferredFields: z.array(InferableFieldSchema).default([]),
    confidenceNote: z.string().trim().max(240).optional(),
  })
  .superRefine((line, ctx) => {
    const model = MODEL_BY_ID.get(line.modelId);
    if (!model) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["modelId"],
        message: `Model "${line.modelId}" is not in the supported catalog`,
      });
      return;
    }
    if (model.provider !== line.provider) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["provider"],
        message: `Model "${line.modelId}" belongs to "${model.provider}", not "${line.provider}"`,
      });
    }
  });

export const IntakeResponseSchema = z.object({
  lines: z.array(IntakeLineSchema).min(1).max(10),
  assumptions: z.array(z.string().trim().max(240)).max(6).default([]),
});

export function parseIntakeResponse(rawText) {
  if (!rawText || typeof rawText !== "string") {
    return { ok: false, error: "Empty response from intake model." };
  }

  const unfenced = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  let json;
  try {
    json = JSON.parse(unfenced);
  } catch {
    return {
      ok: false,
      error: "Intake model returned malformed JSON. Please enter your workload manually.",
    };
  }

  const parsed = IntakeResponseSchema.safeParse(json);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    const path = first?.path?.join(".") || "payload";
    const msg = first?.message || "Invalid schema";
    return { ok: false, error: `Intake output failed validation at "${path}": ${msg}.` };
  }

  return { ok: true, data: parsed.data };
}

export function createDefaultWorkloadLine(id, overrides = {}) {
  return {
    id,
    label: "Main LLM workload",
    provider: "openai",
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 40000,
    avgInputTokens: 2000,
    avgOutputTokens: 400,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.4,
    batchableShare: 0,
    ...overrides,
  };
}
