import { describe, expect, it } from "vitest";
import { products, productById } from "@/data/products";
import { parseIntent } from "@/lib/search/intent";
import {
  getAlternativeRecommendations,
  getCompleteTheLook,
  getGiftRecommendations,
  getSimilarProducts
} from "@/lib/recommendations/recommender";

describe("recommender", () => {
  const align = productById.get("align-hr-pant-25-black")!;

  it("returns similar products with why copy", () => {
    const similar = getSimilarProducts(align, products, 3);
    expect(similar).toHaveLength(3);
    expect(similar[0].product.id).not.toBe(align.id);
    expect(similar[0].why.length).toBeGreaterThan(10);
  });

  it("completes the look with complementary categories", () => {
    const look = getCompleteTheLook(align, products, 5);
    expect(look.some((item) => item.product.category !== align.category)).toBe(true);
    expect(look[0].why).toMatch(/Completes|Adds|Pairs|Complements/);
  });

  it("prefers giftable items under budget", () => {
    const gifts = getGiftRecommendations(parseIntent("gift for runner under $100"), products, 5);
    expect(gifts.length).toBeGreaterThan(0);
    expect(gifts[0].product.price).toBeLessThanOrEqual(100);
    expect(gifts[0].why).toMatch(/gift/i);
  });

  it("returns higher support alternatives for comparison query", () => {
    const alternatives = getAlternativeRecommendations(align, parseIntent("pants like Align but more supportive"), products, 5);
    expect(alternatives.some((item) => item.product.support !== "Low")).toBe(true);
  });
});
