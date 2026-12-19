import { Router } from "express";
import { MODELS, PROVIDER_LABELS, TASK_TYPE_LABELS, QUALITY_REQUIREMENT_LABELS } from "../data/models.js";
import { calculateWorkloadReport } from "../utils/costCalculator.js";
import { WorkloadInputSchema } from "../utils/intakeSchema.js";

const router = Router();

router.get("/models", (_req, res) => {
  res.json({
    models: MODELS,
    providers: PROVIDER_LABELS,
    taskTypes: TASK_TYPE_LABELS,
    qualityRequirements: QUALITY_REQUIREMENT_LABELS,
  });
});

router.post("/calculate", (req, res) => {
  const parsed = WorkloadInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: "Invalid workload payload",
      details: parsed.error.issues.slice(0, 5),
    });
  }

  const report = calculateWorkloadReport(parsed.data.lines);
  return res.json(report);
});

export default router;
