import { describe, expect, it } from "vitest";
import { parseIntent } from "@/lib/search/intent";
import { buildQueryAssistance, suggestSpellingCorrection } from "@/lib/search/queryAssistance";

describe("query assistance", () => {
  it("suggests spelling corrections from catalog vocabulary", () => {
    expect(suggestSpellingCorrection("allign legings")).toBe("align leggings");
  });

  it("exposes synonym expansions and low-confidence state", () => {
    const intent = parseIntent("black running shorts with pockets");
    const assistance = buildQueryAssistance({
      query: "black running shorts with pockets",
      intent,
      exactResultCount: 0,
      topScore: 0.1
    });

    expect(assistance.lowConfidence).toBe(true);
    expect(assistance.synonymExpansions).toEqual(expect.arrayContaining(["runner"]));
    expect(assistance.synonymExpansions).not.toContain("run");
    expect(assistance.headline).toBe("No exact matches after filters");
  });
});
