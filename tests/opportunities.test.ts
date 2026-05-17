import { describe, expect, it } from "vitest";
import { buildDiscoveryOpportunityReport } from "@/lib/opportunities/report";

describe("discovery opportunity report", () => {
  it("summarizes the full relevance judgment set", () => {
    const report = buildDiscoveryOpportunityReport();

    expect(report.evaluationRun.summary.queryCount).toBe(52);
    expect(report.evaluationRun.summary.ndcgAt5).toBeGreaterThan(0.58);
    expect(report.clusters.length).toBeGreaterThanOrEqual(6);
  });

  it("audits catalog attributes that matter for discovery quality", () => {
    const report = buildDiscoveryOpportunityReport();
    const fields = report.attributeAudit.map((row) => row.field);

    expect(fields).toContain("Product images");
    expect(fields).toContain("Run storage signals");
    expect(fields).toContain("Gift-risk signals");
    expect(report.attributeAudit.every((row) => row.coverage >= 0 && row.coverage <= 1)).toBe(true);
    expect(report.attributeAudit.find((row) => row.field === "Product images")?.coverage).toBeGreaterThan(0.95);
  });

  it("builds a sorted PM backlog with experiments and guardrails", () => {
    const report = buildDiscoveryOpportunityReport();
    const titles = report.backlog.map((item) => item.title);

    expect(titles).toContain("Normalize high-intent product attributes");
    expect(titles).toContain("Use PDP and cart context for outfit intent");
    expect(titles).toContain("Build a gift decision model");
    expect(report.backlog[0].priorityScore).toBeGreaterThanOrEqual(report.backlog[1].priorityScore);
    expect(report.experiments.every((experiment) => experiment.guardrailMetric.length > 0)).toBe(true);
  });
});
