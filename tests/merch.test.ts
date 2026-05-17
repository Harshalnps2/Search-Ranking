import { describe, expect, it } from "vitest";
import type { MerchRule } from "@/data/merchRules";
import { products } from "@/data/products";
import { detectRuleConflicts, estimateMerchLift, buildViolationLog } from "@/lib/merch/analysis";
import { evaluateMerchRules, isRuleActiveForDate } from "@/lib/merch/rules";
import { parseIntent } from "@/lib/search/intent";
import { rankProducts } from "@/lib/search/ranking";

const pinRule = (id: string, productId: string): MerchRule => ({
  id,
  name: `Pin ${productId}`,
  enabled: true,
  target: { productIds: [productId] },
  action: "pin",
  weight: 0.1,
  startDate: "2026-05-01",
  endDate: "2026-05-31",
  guardrail: { minRelevanceScore: 0.6, maxRankPosition: 1 }
});

describe("merch rules", () => {
  it("respects scheduled rule windows", () => {
    const rule = pinRule("pin-bag", "everywhere-belt-bag-black");
    expect(isRuleActiveForDate(rule, "2026-05-16")).toBe(true);
    expect(isRuleActiveForDate(rule, "2026-06-16")).toBe(false);

    const product = products.find((item) => item.id === "everywhere-belt-bag-black")!;
    const active = evaluateMerchRules({ product, rules: [rule], relevanceScore: 1, guardrailsEnabled: true, now: "2026-05-16" });
    const inactive = evaluateMerchRules({ product, rules: [rule], relevanceScore: 1, guardrailsEnabled: true, now: "2026-06-16" });

    expect(active.merchElevation).toBeGreaterThan(0);
    expect(inactive.merchElevation).toBe(0);
  });

  it("detects competing pin rules", () => {
    const conflicts = detectRuleConflicts(
      [pinRule("pin-1", "everywhere-belt-bag-black"), pinRule("pin-2", "fast-free-running-hat-white")],
      "2026-05-16"
    );

    expect(conflicts).toHaveLength(1);
    expect(conflicts[0].severity).toBe("danger");
  });

  it("estimates merch movement and logs blocked guardrails", () => {
    const intent = parseIntent("black running shorts with pockets");
    const badRule: MerchRule = {
      id: "bad-mat-boost",
      name: "Boost mat for shorts",
      enabled: true,
      target: { collection: "The Mat" },
      action: "boost",
      weight: 0.16,
      startDate: "2026-05-01",
      endDate: "2026-05-31",
      guardrail: { minRelevanceScore: 0.95, maxRankPosition: 3 }
    };

    const before = rankProducts(products, "black running shorts with pockets", { intent, merchRules: [], now: "2026-05-16" });
    const after = rankProducts(products, "black running shorts with pockets", { intent, merchRules: [badRule], now: "2026-05-16" });
    const lift = estimateMerchLift(before, after);
    const violations = buildViolationLog([badRule], after, "2026-05-16");

    expect(lift).toHaveProperty("projectedConversionLift");
    expect(violations.some((violation) => violation.ruleName === badRule.name)).toBe(true);
  });
});
