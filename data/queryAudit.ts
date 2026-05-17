export type QueryAuditRow = {
  query: string;
  intentParsed: string;
  topResult: string;
  relevanceScore: number;
  gap: string;
  opportunity: string;
};

export const queryAuditRows: QueryAuditRow[] = [
  {
    query: "leggings for hot yoga",
    intentParsed: "Yoga + leggings + breathable/soft",
    topResult: "Align High-Rise Pant 25",
    relevanceScore: 0.89,
    gap: "Hot-yoga breathability not always explicit",
    opportunity: "Add studio temperature and sweat profile attributes"
  },
  {
    query: "pants like Align but more supportive",
    intentParsed: "Comparison + Align + higher support",
    topResult: "Wunder Train High-Rise Tight 25",
    relevanceScore: 0.86,
    gap: "Needs clearer tradeoff language",
    opportunity: "Show support delta and fabric difference inline"
  },
  {
    query: "gift for runner under $100",
    intentParsed: "Gift + running + price ceiling",
    topResult: "Everywhere Belt Bag 1L",
    relevanceScore: 0.82,
    gap: "Accessory fit is strong but run-specific could improve",
    opportunity: "Blend runner accessory bundles"
  },
  {
    query: "black running shorts with pockets",
    intentParsed: "Running + shorts + black + pockets",
    topResult: "Pace Breaker Linerless Short 7",
    relevanceScore: 0.91,
    gap: "Gender preference ambiguous",
    opportunity: "Ask lightweight gender/fit clarification"
  },
  {
    query: "travel pants for work",
    intentParsed: "Travel + work + pants",
    topResult: "ABC Classic-Fit Pant 32",
    relevanceScore: 0.88,
    gap: "Women's options may be underexposed",
    opportunity: "Personalize by guest profile and fit preference"
  },
  {
    query: "soft hoodie in trending color",
    intentParsed: "Hoodie + soft + trending color",
    topResult: "Scuba Oversized Half-Zip Hoodie",
    relevanceScore: 0.84,
    gap: "Trend signal is synthetic",
    opportunity: "Use real demand and social trend signals"
  },
  {
    query: "training tank with support",
    intentParsed: "Training + tank + support",
    topResult: "Wunder Train Tank Top",
    relevanceScore: 0.81,
    gap: "Built-in support detail missing for some tops",
    opportunity: "Normalize support taxonomy"
  },
  {
    query: "complete this look",
    intentParsed: "Outfit completion",
    topResult: "Align Tank Top",
    relevanceScore: 0.74,
    gap: "Needs selected anchor product",
    opportunity: "Use PDP context or cart context"
  },
  {
    query: "men's gym shorts under 90",
    intentParsed: "Men + training shorts + price ceiling",
    topResult: "License to Train Short 7",
    relevanceScore: 0.85,
    gap: "Gym means training but may include running",
    opportunity: "Split lifting vs cardio intent"
  },
  {
    query: "lightweight running shirt",
    intentParsed: "Running + top + lightweight",
    topResult: "Swiftly Tech Short-Sleeve Shirt 2.0",
    relevanceScore: 0.87,
    gap: "Gender unclear",
    opportunity: "Show men's and women's tabs"
  },
  {
    query: "yoga mat for hot yoga",
    intentParsed: "Yoga + mat + hot yoga",
    topResult: "The Reversible Mat 5mm",
    relevanceScore: 0.83,
    gap: "Grip claims need more nuance",
    opportunity: "Add surface/grip preference filters"
  },
  {
    query: "commuter joggers",
    intentParsed: "Commute + joggers",
    topResult: "ABC Jogger 30",
    relevanceScore: 0.82,
    gap: "Jogger style can be casual",
    opportunity: "Add workplace formality filter"
  },
  {
    query: "supportive yoga bra",
    intentParsed: "Yoga + bra + support",
    topResult: "Energy Bra Medium Support",
    relevanceScore: 0.78,
    gap: "Energy is stronger for training than yoga",
    opportunity: "Blend comfort and support dimensions"
  },
  {
    query: "new blue running gear",
    intentParsed: "Running + blue + new",
    topResult: "Pace Breaker Lined Short 7",
    relevanceScore: 0.8,
    gap: "Campaign boosts can dominate",
    opportunity: "Keep relevance guardrail visible"
  },
  {
    query: "sale shorts",
    intentParsed: "Sale + shorts",
    topResult: "THE Lined Short 9",
    relevanceScore: 0.79,
    gap: "Markdown inventory may be size-constrained",
    opportunity: "Add size availability gate"
  },
  {
    query: "one size gift",
    intentParsed: "Gift + one size",
    topResult: "Everywhere Belt Bag 1L",
    relevanceScore: 0.9,
    gap: "Could over-repeat belt bag",
    opportunity: "Diversify gift carousels"
  },
  {
    query: "soft travel pants",
    intentParsed: "Travel + pants + soft",
    topResult: "Softstreme High-Rise Pant",
    relevanceScore: 0.82,
    gap: "Soft vs polished tradeoff",
    opportunity: "Expose occasion selector"
  },
  {
    query: "black tank for hot workouts",
    intentParsed: "Training + tank + black + breathable",
    topResult: "License to Train Tank Top",
    relevanceScore: 0.84,
    gap: "Hot workouts can mean yoga or gym",
    opportunity: "Rank by selected profile"
  },
  {
    query: "running socks gift",
    intentParsed: "Running + socks + gift",
    topResult: "Power Stride Tab Sock",
    relevanceScore: 0.88,
    gap: "Size still needed",
    opportunity: "Suggest size-flexible packs"
  },
  {
    query: "jacket for yoga layering",
    intentParsed: "Yoga + jacket + layering",
    topResult: "Define Jacket Luon",
    relevanceScore: 0.86,
    gap: "Temperature not captured",
    opportunity: "Add weather and warmth signals"
  }
];
