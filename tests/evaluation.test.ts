import { describe, expect, it } from "vitest";
import { evaluationQueries } from "@/data/evaluationJudgments";
import { products, productById } from "@/data/products";
import { evaluateRanker } from "@/lib/evaluation/metrics";
import { parseIntent } from "@/lib/search/intent";
import { rankProducts, type RankedProduct } from "@/lib/search/ranking";

function rankedProduct(productId: string, rank: number): RankedProduct {
  const product = productById.get(productId)!;
  return {
    product,
    rank,
    breakdown: {
      lexicalRelevance: 1,
      semanticRelevance: 1,
      attributeMatch: 1,
      intentMatch: 1,
      productQuality: 1,
      availability: 1,
      personalization: 0,
      merchElevation: 0,
      guardrailPenalty: 0,
      finalScore: 1,
      appliedMerchRules: [],
      blockedMerchRules: [],
      explanation: ["test"]
    }
  };
}

describe("evaluation metrics", () => {
  it("scores a perfect ranking as NDCG@5 and MRR of 1", () => {
    const query = {
      id: "perfect",
      query: "black running shorts with pockets",
      intent: "test",
      judgments: [
        { productId: "fast-free-hr-short-6-black", grade: 3 as const },
        { productId: "hotty-hot-hr-short-4-black", grade: 2 as const },
        { productId: "pace-breaker-linerless-short-7-black", grade: 1 as const }
      ]
    };

    const run = evaluateRanker("perfect", [query], () => [
      rankedProduct("fast-free-hr-short-6-black", 1),
      rankedProduct("hotty-hot-hr-short-4-black", 2),
      rankedProduct("pace-breaker-linerless-short-7-black", 3)
    ]);

    expect(run.summary.ndcgAt5).toBe(1);
    expect(run.summary.mrr).toBe(1);
    expect(run.summary.recallAt10).toBe(1);
    expect(run.summary.zeroResultRate).toBe(0);
  });

  it("runs the catalog judgment set against the ranker", () => {
    const subset = evaluationQueries.slice(0, 5);
    const run = evaluateRanker("current", subset, (query) => {
      const intent = parseIntent(query.query);
      return rankProducts(products, query.query, { intent });
    });

    expect(run.summary.queryCount).toBe(5);
    expect(run.summary.ndcgAt5).toBeGreaterThan(0.2);
    expect(run.results.every((result) => result.ranked.length === products.length)).toBe(true);
  });
});
