import type { Product } from "@/data/products";
import type { MerchRule } from "@/data/merchRules";

export function ruleMatchesProduct(rule: MerchRule, product: Product) {
  const target = rule.target;
  if (target.productIds?.length && !target.productIds.includes(product.id)) return false;
  if (target.collection && product.collection !== target.collection) return false;
  if (target.category && product.category !== target.category) return false;
  if (target.activity && !product.activity.includes(target.activity)) return false;
  if (target.colorFamily && product.colorFamily !== target.colorFamily) return false;
  if (target.launchStatus && product.launchStatus !== target.launchStatus) return false;
  if (target.inventoryStatus && product.inventoryStatus !== target.inventoryStatus) return false;
  return true;
}

export function guardrailBlocksRule(rule: MerchRule, relevanceScore: number, guardrailsEnabled: boolean) {
  return guardrailsEnabled && relevanceScore < rule.guardrail.minRelevanceScore;
}
