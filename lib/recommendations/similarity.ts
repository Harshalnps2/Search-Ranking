import type { Product } from "@/data/products";
import { overlapScore, priceProximity, roundScore } from "@/lib/utils/score";

export function productSimilarity(a: Product, b: Product) {
  if (a.id === b.id) return 0;
  let score = 0;
  if (a.category === b.category) score += 0.18;
  if (a.type === b.type) score += 0.16;
  if (a.collection && a.collection === b.collection) score += 0.18;
  score += overlapScore(a.activity, b.activity) * 0.16;
  score += overlapScore(a.fabric, b.fabric) * 0.1;
  score += overlapScore(a.feel, b.feel) * 0.1;
  if (a.support === b.support) score += 0.06;
  if (a.compression === b.compression) score += 0.04;
  score += priceProximity(a.price, b.price) * 0.08;
  if (b.inventoryStatus === "High") score += 0.04;
  return roundScore(score);
}

export function colorCompatibility(a: Product, b: Product) {
  if (a.colorFamily === b.colorFamily) return 1;
  if (["Black", "White", "Grey"].includes(a.colorFamily) || ["Black", "White", "Grey"].includes(b.colorFamily)) return 0.82;
  if (a.colorFamily === "Blue" && ["Green", "Grey", "White"].includes(b.colorFamily)) return 0.65;
  if (a.colorFamily === "Pink" && ["White", "Grey", "Brown"].includes(b.colorFamily)) return 0.65;
  return 0.42;
}
