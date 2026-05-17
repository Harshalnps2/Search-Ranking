import { describe, expect, it } from "vitest";
import { catalogStats, products } from "@/data/products";
import { catalogIndex } from "@/lib/search/catalogIndex";

describe("catalog index", () => {
  it("indexes the expanded 100+ product catalog", () => {
    expect(products.length).toBeGreaterThanOrEqual(100);
    expect(catalogStats.productCount).toBe(products.length);
    expect(catalogIndex).toHaveLength(products.length);
  });

  it("attaches public product imagery to every catalog item", () => {
    expect(catalogStats.imageCount).toBe(products.length);
    expect(products.every((product) => product.image?.startsWith("https://images.lululemon.com/is/image/lululemon/"))).toBe(true);
  });
});
