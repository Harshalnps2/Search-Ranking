import { describe, expect, it } from "vitest";
import { parseIntent } from "@/lib/search/intent";

describe("parseIntent", () => {
  it("parses leggings for hot yoga", () => {
    const intent = parseIntent("leggings for hot yoga");
    expect(intent.productType).toBe("Leggings");
    expect(intent.activity).toContain("Yoga");
    expect(intent.featureIntent).toContain("breathable");
  });

  it("parses Align comparison with higher support", () => {
    const intent = parseIntent("pants like Align but more supportive");
    expect(intent.category).toBe("pants_or_leggings");
    expect(intent.referenceCollection).toBe("Align");
    expect(intent.desiredSupport).toBe("higher");
    expect(intent.intentType).toBe("comparison");
    expect(intent.attributes).toContain("supportive");
  });

  it("parses gift runner budget", () => {
    const intent = parseIntent("gift for runner under $100");
    expect(intent.intentType).toBe("gift");
    expect(intent.activity).toContain("Running");
    expect(intent.priceCeiling).toBe(100);
  });

  it("parses black running shorts with pockets", () => {
    const intent = parseIntent("black running shorts with pockets");
    expect(intent.productType).toBe("Shorts");
    expect(intent.activity).toContain("Running");
    expect(intent.colorFamily).toBe("Black");
    expect(intent.featureIntent).toContain("pockets");
  });

  it("parses travel pants for work", () => {
    const intent = parseIntent("travel pants for work");
    expect(intent.productType).toBe("Pants");
    expect(intent.activity).toEqual(expect.arrayContaining(["Travel", "Work"]));
  });

  it("parses outfit intent", () => {
    const intent = parseIntent("complete this look");
    expect(intent.intentType).toBe("outfit");
    expect(intent.outfitIntent).toBe(true);
  });

  it("does not confuse women's with men's or workout with work", () => {
    const intent = parseIntent("women's high support training tight");
    expect(intent.gender).toBe("Women");
    expect(intent.activity).toContain("Training");
    expect(intent.activity).not.toContain("Work");
  });

  it("handles common comparison typo for Align alternatives", () => {
    const intent = parseIntent("pants bike align but more supportive");
    expect(intent.intentType).toBe("comparison");
    expect(intent.referenceCollection).toBe("Align");
    expect(intent.category).toBe("pants_or_leggings");
  });
});
