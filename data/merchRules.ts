export type MerchRule = {
  id: string;
  name: string;
  enabled: boolean;
  target: {
    productIds?: string[];
    collection?: string;
    category?: string;
    activity?: string;
    colorFamily?: string;
    launchStatus?: string;
    inventoryStatus?: string;
  };
  action: "boost" | "bury" | "pin";
  weight: number;
  startDate?: string;
  endDate?: string;
  guardrail: {
    minRelevanceScore: number;
    maxRankPosition?: number;
  };
};

export const defaultMerchRules: MerchRule[] = [
  {
    id: "summer-running-colors",
    name: "Boost new summer running colors",
    enabled: true,
    target: { activity: "Running", colorFamily: "Blue", launchStatus: "Seasonal" },
    action: "boost",
    weight: 0.08,
    startDate: "2026-05-01",
    endDate: "2026-06-30",
    guardrail: { minRelevanceScore: 0.6, maxRankPosition: 8 }
  },
  {
    id: "align-core-protect",
    name: "Protect core Align franchise",
    enabled: true,
    target: { collection: "Align", launchStatus: "Core" },
    action: "boost",
    weight: 0.04,
    startDate: "2026-01-01",
    endDate: "2026-12-31",
    guardrail: { minRelevanceScore: 0.55 }
  },
  {
    id: "bury-low-inventory-trail",
    name: "Bury low-inventory trail tight",
    enabled: true,
    target: { productIds: ["fast-free-trail-tight-25-graphite"] },
    action: "bury",
    weight: 0.06,
    startDate: "2026-05-01",
    endDate: "2026-05-31",
    guardrail: { minRelevanceScore: 0.35 }
  },
  {
    id: "pin-everywhere-gifts",
    name: "Pin belt bag for gift searches",
    enabled: false,
    target: { productIds: ["everywhere-belt-bag-black"] },
    action: "pin",
    weight: 0.1,
    startDate: "2026-11-20",
    endDate: "2026-12-15",
    guardrail: { minRelevanceScore: 0.62, maxRankPosition: 3 }
  },
  {
    id: "markdown-clearance",
    name: "Boost relevant markdowns",
    enabled: false,
    target: { launchStatus: "Markdown" },
    action: "boost",
    weight: 0.07,
    startDate: "2026-05-01",
    endDate: "2026-05-31",
    guardrail: { minRelevanceScore: 0.5 }
  }
];
