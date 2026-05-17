import { describe, expect, it } from "vitest";
import { evaluationQueries } from "@/data/evaluationJudgments";
import { products } from "@/data/products";
import type { MerchRule } from "@/data/merchRules";
import { evaluateRanker, gradeForProduct } from "@/lib/evaluation/metrics";
import { parseIntent } from "@/lib/search/intent";
import { baselineRankingWeights, rankProducts, resolveRankingWeights } from "@/lib/search/ranking";

describe("rankProducts", () => {
  it("returns yoga leggings first for hot yoga", () => {
    const ranked = rankProducts(products, "leggings for hot yoga");
    expect(ranked[0].product.activity).toContain("Yoga");
    expect(["Leggings", "Shorts"]).toContain(ranked[0].product.type);
    expect(ranked[0].product.tags.join(" ")).toMatch(/yoga|hot yoga|soft/);
  });

  it("returns higher-support alternatives for Align comparison", () => {
    const ranked = rankProducts(products, "pants like Align but more supportive");
    expect(ranked[0].product.collection).not.toBe("Align");
    expect(["Medium", "High"]).toContain(ranked[0].product.support);
  });

  it("keeps non-bottoms out of Align comparison results even with typo noise", () => {
    const ranked = rankProducts(products, "pants bike align but more supportive");
    expect(ranked.slice(0, 5).every((item) => ["Pants", "Leggings", "Tights"].includes(item.product.type))).toBe(true);
    expect(ranked[0].product.collection).not.toBe("Define");
  });

  it("prioritizes black running shorts with pockets", () => {
    const ranked = rankProducts(products, "black running shorts with pockets");
    expect(ranked[0].product.type).toBe("Shorts");
    expect(ranked[0].product.activity).toContain("Running");
    expect(ranked[0].product.colorFamily).toBe("Black");
    expect(ranked[0].product.tags).toContain("pockets");
  });

  it("keeps irrelevant merch boosts out of top results when guardrails are enabled", () => {
    const irrelevantRule: MerchRule = {
      id: "bad-boost",
      name: "Boost yoga mats for running shorts",
      enabled: true,
      target: { collection: "The Mat" },
      action: "boost",
      weight: 0.16,
      guardrail: { minRelevanceScore: 0.7, maxRankPosition: 3 }
    };

    const ranked = rankProducts(products, "black running shorts with pockets", {
      merchRules: [irrelevantRule],
      guardrailsEnabled: true
    });

    expect(ranked[0].product.type).toBe("Shorts");
    expect(ranked.slice(0, 5).some((item) => item.product.type === "Yoga Mat")).toBe(false);
  });

  it("normalizes configurable ranker weights", () => {
    const weights = resolveRankingWeights({ lexicalRelevance: 0.7, semanticRelevance: 0.3, merchElevation: 0 });
    const total = Object.values(weights).reduce((sum, value) => sum + value, 0);
    expect(total).toBeCloseTo(1, 2);
  });

  it("supports baseline and session-personalized rank variants", () => {
    const baseline = rankProducts(products, "soft yoga top", { weights: baselineRankingWeights });
    const personalized = rankProducts(products, "soft yoga top", {
      sessionProductIds: ["align-hr-pant-25-black", "align-v-neck-bra-twilight"]
    });

    expect(baseline).toHaveLength(products.length);
    expect(personalized).toHaveLength(products.length);
    expect(personalized[0].breakdown.personalization).toBeGreaterThanOrEqual(0);
  });

  it("supports optional MMR diversity reranking", () => {
    const standard = rankProducts(products, "soft yoga gear", { diversityEnabled: false });
    const diversified = rankProducts(products, "soft yoga gear", { diversityEnabled: true, diversityLambda: 0.82 });

    expect(diversified).toHaveLength(standard.length);
    expect(new Set(diversified.map((item) => item.product.id)).size).toBe(products.length);
    expect(diversified[0].breakdown.finalScore).toBeGreaterThan(0.2);
  });

  it("returns judged relevant products across the full evaluation set", () => {
    const run = evaluateRanker("current", evaluationQueries, (evaluationQuery) => {
      const intent = parseIntent(evaluationQuery.query);
      return rankProducts(products, evaluationQuery.query, { intent });
    });

    expect(run.summary.ndcgAt5).toBeGreaterThanOrEqual(0.58);
    expect(run.summary.mrr).toBeGreaterThanOrEqual(0.85);
    expect(run.summary.recallAt10).toBeGreaterThanOrEqual(0.55);
    const topResultMisses = run.results
      .filter((result) => gradeForProduct(result.query, result.ranked[0].product.id) === 0)
      .map((result) => ({
        query: result.query.query,
        topResult: result.ranked[0].product.id,
        topType: result.ranked[0].product.type,
        topScore: result.ranked[0].breakdown.finalScore
      }));
    expect(topResultMisses).toEqual([]);
  });
});
