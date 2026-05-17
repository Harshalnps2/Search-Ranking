import type { Product } from "@/data/products";
import type { EvaluationQuery } from "@/data/evaluationJudgments";
import type { EvaluationQueryResult } from "@/lib/evaluation/metrics";
import { gradeForProduct } from "@/lib/evaluation/metrics";
import { parseIntent, type QueryIntent } from "@/lib/search/intent";

export type FailureModeType =
  | "category_leak"
  | "activity_leak"
  | "color_leak"
  | "price_leak"
  | "support_mismatch"
  | "recall_miss"
  | "diversity_concentration"
  | "semantic_gap";

export type FailureMode = {
  query: EvaluationQuery;
  type: FailureModeType;
  label: string;
  severity: "Low" | "Medium" | "High";
  ndcgAt5: number;
  topResult: string;
  suggestedFix: string;
};

const labels: Record<FailureModeType, string> = {
  category_leak: "Category leak",
  activity_leak: "Activity leak",
  color_leak: "Color leak",
  price_leak: "Price leak",
  support_mismatch: "Support/compression mismatch",
  recall_miss: "Recall miss",
  diversity_concentration: "Diversity concentration",
  semantic_gap: "Semantic gap"
};

const fixes: Record<FailureModeType, string> = {
  category_leak: "Tighten type/category dampeners and add category-scoped synonym tests.",
  activity_leak: "Strengthen activity matching and add feature tags that distinguish adjacent activities.",
  color_leak: "Treat explicit color as a stronger hard constraint for top-5 results.",
  price_leak: "Increase the price-ceiling penalty for gift and value queries.",
  support_mismatch: "Normalize support and compression labels across tights, tanks, bras, and pants.",
  recall_miss: "Add missing relevant products to the candidate pool or improve synonyms for the query language.",
  diversity_concentration: "Apply MMR diversity after relevance scoring to avoid one collection dominating the shelf.",
  semantic_gap: "Add product attribute enrichment for feature, fabric, occasion, and problem-solution language."
};

function typeCompatible(product: Product, intent: QueryIntent) {
  if (!intent.productType) return true;
  if (intent.productType === "Pants") return ["Pants", "Trousers"].includes(product.type);
  if (intent.productType === "Leggings") return ["Leggings", "Tights"].includes(product.type);
  if (intent.productType === "Bag") return ["Bag", "Wristlet"].includes(product.type);
  return product.type === intent.productType;
}

function categoryCompatible(product: Product, intent: QueryIntent) {
  if (!intent.category) return true;
  if (intent.category === "pants_or_leggings") return ["Pants", "Leggings", "Tights"].includes(product.type);
  return product.category === intent.category || product.type === intent.category;
}

function concentrated(products: Product[]) {
  if (products.length < 4) return false;
  const collections = products.map((product) => product.collection ?? product.category);
  const topCount = Math.max(
    ...Array.from(new Set(collections)).map((value) => collections.filter((collection) => collection === value).length)
  );
  return topCount / products.length >= 0.8;
}

function classify(result: EvaluationQueryResult, threshold: number): FailureModeType | undefined {
  if (result.ndcgAt5 >= threshold) return undefined;
  const intent = parseIntent(result.query.query);
  const top = result.ranked[0]?.product;
  const topFive = result.ranked.slice(0, 5).map((item) => item.product);
  if (!top) return "recall_miss";

  if ((!typeCompatible(top, intent) || !categoryCompatible(top, intent)) && gradeForProduct(result.query, top.id) === 0) {
    return "category_leak";
  }

  if (intent.activity?.length && !intent.activity.some((activity) => top.activity.includes(activity))) {
    return "activity_leak";
  }

  if (intent.colorFamily && top.colorFamily !== intent.colorFamily) {
    return "color_leak";
  }

  if (intent.priceCeiling && top.price > intent.priceCeiling * 1.15) {
    return "price_leak";
  }

  if (
    (intent.desiredSupport === "higher" && top.support === "Low") ||
    (intent.desiredCompression === "higher" && ["None", "Light"].includes(top.compression))
  ) {
    return "support_mismatch";
  }

  if (result.recallAt10 < 0.5) {
    return "recall_miss";
  }

  if (concentrated(topFive)) {
    return "diversity_concentration";
  }

  return "semantic_gap";
}

function severity(ndcgAt5: number): FailureMode["severity"] {
  if (ndcgAt5 < 0.45) return "High";
  if (ndcgAt5 < 0.65) return "Medium";
  return "Low";
}

export function buildFailureModeExplorer(results: EvaluationQueryResult[], threshold = 0.75): FailureMode[] {
  return results
    .map((result) => {
      const type = classify(result, threshold);
      if (!type) return undefined;
      return {
        query: result.query,
        type,
        label: labels[type],
        severity: severity(result.ndcgAt5),
        ndcgAt5: result.ndcgAt5,
        topResult: result.ranked[0]?.product.name ?? "No result",
        suggestedFix: fixes[type]
      } satisfies FailureMode;
    })
    .filter((item): item is FailureMode => Boolean(item))
    .sort((a, b) => a.ndcgAt5 - b.ndcgAt5 || a.query.query.localeCompare(b.query.query));
}
