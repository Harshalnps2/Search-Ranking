import type { Product } from "@/data/products";
import type { MerchRule } from "@/data/merchRules";
import { clamp, roundScore } from "@/lib/utils/score";
import { guardrailBlocksRule, ruleMatchesProduct } from "./guardrails";

export type MerchEvaluation = {
  merchElevation: number;
  penalty: number;
  appliedRules: string[];
  blockedRules: string[];
};

export function isRuleActiveForDate(rule: MerchRule, now: Date | string = new Date()) {
  const current = typeof now === "string" ? new Date(now) : now;
  if (Number.isNaN(current.getTime())) return true;
  if (rule.startDate && current < new Date(`${rule.startDate}T00:00:00`)) return false;
  if (rule.endDate && current > new Date(`${rule.endDate}T23:59:59`)) return false;
  return true;
}

export function evaluateMerchRules({
  product,
  rules,
  relevanceScore,
  guardrailsEnabled,
  now
}: {
  product: Product;
  rules: MerchRule[];
  relevanceScore: number;
  guardrailsEnabled: boolean;
  now?: Date | string;
}): MerchEvaluation {
  let elevation = 0;
  let penalty = 0;
  const appliedRules: string[] = [];
  const blockedRules: string[] = [];

  rules.filter((rule) => rule.enabled && isRuleActiveForDate(rule, now)).forEach((rule) => {
    if (!ruleMatchesProduct(rule, product)) return;

    if (guardrailBlocksRule(rule, relevanceScore, guardrailsEnabled) && rule.action !== "bury") {
      blockedRules.push(rule.name);
      penalty += 0.08;
      return;
    }

    const normalizedWeight = clamp(rule.weight / 0.1);
    if (rule.action === "boost") elevation += normalizedWeight;
    if (rule.action === "pin") elevation += Math.max(0.9, normalizedWeight);
    if (rule.action === "bury") elevation -= normalizedWeight;
    appliedRules.push(rule.name);
  });

  if (guardrailsEnabled && relevanceScore < 0.35 && elevation > 0.2) {
    penalty += 0.25;
  }

  return {
    merchElevation: roundScore(clamp(elevation, -1, 1)),
    penalty: roundScore(clamp(penalty, 0, 0.5)),
    appliedRules,
    blockedRules
  };
}
