import type { MerchRule } from "@/data/merchRules";
import type { RankedProduct } from "@/lib/search/ranking";
import { ruleMatchesProduct } from "@/lib/merch/guardrails";
import { isRuleActiveForDate } from "@/lib/merch/rules";
import { roundScore } from "@/lib/utils/score";

export type RuleConflict = {
  id: string;
  severity: "warning" | "danger";
  message: string;
};

export function detectRuleConflicts(rules: MerchRule[], now: Date | string = new Date()): RuleConflict[] {
  const active = rules.filter((rule) => rule.enabled && isRuleActiveForDate(rule, now));
  const conflicts: RuleConflict[] = [];
  const pins = active.filter((rule) => rule.action === "pin");

  pins.forEach((rule, index) => {
    pins.slice(index + 1).forEach((other) => {
      const samePosition = (rule.guardrail.maxRankPosition ?? 1) === (other.guardrail.maxRankPosition ?? 1);
      if (samePosition) {
        conflicts.push({
          id: `${rule.id}-${other.id}`,
          severity: "danger",
          message: `${rule.name} and ${other.name} both compete for rank ${rule.guardrail.maxRankPosition ?? 1}.`
        });
      }
    });
  });

  active.forEach((rule, index) => {
    active.slice(index + 1).forEach((other) => {
      const oppositeAction =
        (rule.action === "boost" && other.action === "bury") ||
        (rule.action === "bury" && other.action === "boost") ||
        (rule.action === "pin" && other.action === "bury") ||
        (rule.action === "bury" && other.action === "pin");

      if (!oppositeAction) return;
      const overlaps =
        JSON.stringify(rule.target) === JSON.stringify(other.target) ||
        Boolean(rule.target.productIds?.some((id) => other.target.productIds?.includes(id)));

      if (overlaps) {
        conflicts.push({
          id: `${rule.id}-${other.id}`,
          severity: "warning",
          message: `${rule.name} and ${other.name} target the same products with opposing actions.`
        });
      }
    });
  });

  return conflicts;
}

export function estimateMerchLift(before: RankedProduct[], after: RankedProduct[]) {
  const topBefore = before.slice(0, 10);
  const topAfter = after.slice(0, 10);
  const movedItems = topAfter
    .map((item) => {
      const previousRank = topBefore.find((beforeItem) => beforeItem.product.id === item.product.id)?.rank ?? 30;
      return {
        productId: item.product.id,
        name: item.product.name,
        delta: previousRank - item.rank,
        qualityRisk: item.breakdown.productQuality < 0.55 || item.breakdown.availability < 0.4
      };
    })
    .filter((item) => item.delta !== 0);

  const promoted = movedItems.filter((item) => item.delta > 0).length;
  const demotedHighCtr = topBefore.filter((item) => {
    const nextRank = topAfter.find((afterItem) => afterItem.product.id === item.product.id)?.rank ?? 30;
    return item.rank <= 5 && nextRank > item.rank && item.product.rating >= 4.5;
  }).length;
  const riskPenalty = movedItems.filter((item) => item.qualityRisk && item.delta > 0).length * 0.012 + demotedHighCtr * 0.009;
  const lift = promoted * 0.006 - riskPenalty;

  return {
    projectedConversionLift: roundScore(lift, 3),
    promoted,
    demotedHighCtr,
    riskPenalty: roundScore(riskPenalty, 3),
    movedItems: movedItems.slice(0, 6)
  };
}

export function buildViolationLog(rules: MerchRule[], ranked: RankedProduct[], now: Date | string = new Date()) {
  const activeRules = rules.filter((rule) => rule.enabled && isRuleActiveForDate(rule, now));
  return activeRules.flatMap((rule) => {
    return ranked
      .filter((item) => ruleMatchesProduct(rule, item.product))
      .filter((item) => item.breakdown.blockedMerchRules.includes(rule.name) || item.breakdown.guardrailPenalty > 0)
      .map((item) => ({
        id: `${rule.id}-${item.product.id}`,
        ruleName: rule.name,
        productName: item.product.name,
        rank: item.rank,
        minRelevance: rule.guardrail.minRelevanceScore,
        score: item.breakdown.finalScore
      }));
  });
}
