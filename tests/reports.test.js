import { describe, expect, it } from "vitest";
import { calculateWorkloadReport } from "../server/src/utils/costCalculator.js";
import { createDefaultWorkloadLine } from "../server/src/utils/intakeSchema.js";
import { renderReportOgSvg } from "../server/src/utils/ogImage.js";
import { renderPublicReportHtml } from "../server/src/utils/reportHtml.js";
import { buildPublicReportPayload } from "../server/src/utils/reportStore.js";

describe("public reports & Open Graph preview", () => {
  const sampleLine = createDefaultWorkloadLine("line-1", {
    label: "Support bot <v2>",
    provider: "openai",
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 40000,
    avgInputTokens: 3500,
    avgOutputTokens: 400,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.6,
    batchableShare: 0,
  });
  const sampleResult = calculateWorkloadReport([sampleLine]);

  it("strips email, company, and unexpected fields from public report payload", () => {
    const payload = buildPublicReportPayload({
      id: "abc12345",
      createdAt: "2026-12-19T12:00:00.000Z",
      workloads: [
        {
          ...sampleLine,
          email: "founder@secret.co",
          company: "SecretCorp",
        },
      ],
      result: sampleResult,
    });

    const serialized = JSON.stringify(payload);
    expect(serialized).not.toContain("founder@secret.co");
    expect(serialized).not.toContain("SecretCorp");
    expect(payload.workloads[0].modelId).toBe("gpt-6.3-astra");
  });

  it("renders OG SVG containing savings figure and escapes XML characters", () => {
    const payload = buildPublicReportPayload({
      id: "abc12345",
      createdAt: "2026-12-19T12:00:00.000Z",
      workloads: [sampleLine],
      result: sampleResult,
    });

    const svg = renderReportOgSvg(payload);
    expect(svg).toContain("<svg");
    expect(svg).toContain("TrimLine");
    expect(svg).toContain("ESTIMATED ANNUAL LLM SAVINGS");
    expect(svg).toContain("$");
    expect(svg).not.toContain("undefined");
  });

  it("renders shareable HTML with OG + Twitter card tags and escapes user labels", () => {
    const payload = buildPublicReportPayload({
      id: "abc12345",
      createdAt: "2026-12-19T12:00:00.000Z",
      workloads: [sampleLine],
      result: sampleResult,
    });

    const html = renderPublicReportHtml({
      publicReport: payload,
      shareUrl: "https://api.trimline.example/r/abc12345",
      ogImageUrl: "https://api.trimline.example/r/abc12345/og.png",
      appUrl: "https://trimline.example",
    });

    expect(html).toContain('property="og:image"');
    expect(html).toContain('name="twitter:card" content="summary_large_image"');
    expect(html).toContain("Support bot &lt;v2&gt;");
    expect(html).not.toContain("Support bot <v2>");
  });
});
