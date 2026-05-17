export type MockEvent = {
  id: string;
  type: "search" | "product_click" | "recommendation_click" | "merch_rule_toggle";
  label: string;
  timestamp: string;
  metadata?: Record<string, string | number | boolean>;
};

export const seedEvents: MockEvent[] = [
  {
    id: "evt-seed-1",
    type: "search",
    label: "leggings for hot yoga",
    timestamp: "2026-05-15T18:20:00.000Z",
    metadata: { profile: "New Yoga Guest", results: 12 }
  },
  {
    id: "evt-seed-2",
    type: "product_click",
    label: "Align High-Rise Pant 25",
    timestamp: "2026-05-15T18:20:10.000Z",
    metadata: { rank: 1, score: 0.87 }
  }
];
