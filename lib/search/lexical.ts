import type { Product } from "@/data/products";
import type { QueryIntent } from "./intent";
import { tokenize } from "@/lib/utils/normalize";
import { clamp, roundScore } from "@/lib/utils/score";

const weakTokens = new Set(["for", "with", "the", "and", "but", "more", "this", "look", "under", "like"]);

export function productSearchDocument(product: Product) {
  return [
    product.name,
    product.gender,
    product.category,
    product.type,
    product.collection,
    product.activity.join(" "),
    product.fabric.join(" "),
    product.feel.join(" "),
    product.fit,
    product.color,
    product.colorFamily,
    product.launchStatus,
    product.tags.join(" "),
    product.description
  ]
    .filter(Boolean)
    .join(" ");
}

export function lexicalRelevance(product: Product, intent: QueryIntent) {
  const queryTokens = tokenize(intent.normalizedQuery).filter((token) => !weakTokens.has(token));
  if (!queryTokens.length) return 0;
  const document = new Set(tokenize(productSearchDocument(product)));
  const weightedHits = queryTokens.reduce((score, token) => {
    if (document.has(token)) return score + 1;
    if ([...document].some((docToken) => docToken.startsWith(token) || token.startsWith(docToken))) return score + 0.45;
    return score;
  }, 0);

  return roundScore(clamp(weightedHits / Math.max(queryTokens.length, 1)));
}
