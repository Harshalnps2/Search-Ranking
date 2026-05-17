import { describe, expect, it } from "vitest";
import { buildCatalogBiasAudit } from "@/lib/audit/catalogBias";
import { runAbTest } from "@/lib/experiments/abTest";
import { buildFailureModeExplorer } from "@/lib/evaluation/failureModes";
import { evaluationQueries } from "@/data/evaluationJudgments";
import { evaluateRanker } from "@/lib/evaluation/metrics";
import { products } from "@/data/products";
import { rankProducts } from "@/lib/search/ranking";
import { parseIntent } from "@/lib/search/intent";

describe("portfolio experiment and audit tools", () => {
  it("runs a deterministic paired bootstrap A/B simulation", () => {
    const result = runAbTest({ controlId: "baseline", variantId: "current", resamples: 200 });

    expect(result.control.summary.queryCount).toBe(52);
    expect(result.variant.summary.queryCount).toBe(52);
    expect(result.queryDeltas).toHaveLength(52);
    expect(result.ciLow).toBeLessThanOrEqual(result.ciHigh);
    expect(result.pValue).toBeGreaterThanOrEqual(0);
    expect(result.pValue).toBeLessThanOrEqual(1);
  });

  it("builds catalog versus surfaced distribution audit", () => {
    const audit = buildCatalogBiasAudit(5);

    expect(audit.queryCount).toBe(52);
    expect(audit.totalSurfaced).toBe(260);
    expect(audit.dimensions.map((dimension) => dimension.dimension)).toEqual(["gender", "category", "priceBand"]);
    expect(audit.dimensions.every((dimension) => dimension.coverage > 0 && dimension.coverage <= 1)).toBe(true);
    expect(audit.concentration.length).toBeGreaterThan(0);
  });

  it("classifies low-performing evaluation queries into failure modes", () => {
    const run = evaluateRanker("current", evaluationQueries, (query) => {
      const intent = parseIntent(query.query);
      return rankProducts(products, query.query, { intent });
    });
    const failures = buildFailureModeExplorer(run.results, 0.75);

    expect(failures.length).toBeGreaterThan(0);
    expect(failures.every((failure) => failure.suggestedFix.length > 0)).toBe(true);
  });
});
