export type JudgmentGrade = 0 | 1 | 2 | 3;

export type EvaluationJudgment = {
  productId: string;
  grade: JudgmentGrade;
  note?: string;
};

export type EvaluationQuery = {
  id: string;
  query: string;
  profileId?: string;
  intent: string;
  judgments: EvaluationJudgment[];
};

export const evaluationQueries: EvaluationQuery[] = [
  {
    id: "q001",
    query: "leggings for hot yoga",
    profileId: "new-yoga-guest",
    intent: "Studio leggings with soft fabric",
    judgments: [
      { productId: "align-hr-pant-25-black", grade: 3 },
      { productId: "align-hr-pant-25-espresso", grade: 3 },
      { productId: "wunder-under-smoothcover-tight-28-black", grade: 2 },
      { productId: "wunder-train-hr-tight-25-black", grade: 2 },
      { productId: "reversible-mat-5mm-black", grade: 1 }
    ]
  },
  {
    id: "q002",
    query: "pants like Align but more supportive",
    profileId: "new-yoga-guest",
    intent: "Comparison search for higher support bottoms",
    judgments: [
      { productId: "wunder-train-hr-tight-25-black", grade: 3 },
      { productId: "wunder-under-smoothcover-tight-28-black", grade: 3 },
      { productId: "wunder-train-contour-25-navy", grade: 3 },
      { productId: "align-wide-leg-pant-black", grade: 1 },
      { productId: "align-mini-flare-regular-black", grade: 1 }
    ]
  },
  {
    id: "q003",
    query: "black running shorts with pockets",
    profileId: "runner",
    intent: "Run shorts with storage",
    judgments: [
      { productId: "fast-free-hr-short-6-black", grade: 3 },
      { productId: "fast-free-hr-short-8-black", grade: 3 },
      { productId: "hotty-hot-hr-short-4-black", grade: 2 },
      { productId: "pace-breaker-linerless-short-7-black", grade: 2 },
      { productId: "license-to-train-short-7-graphite", grade: 1 }
    ]
  },
  {
    id: "q004",
    query: "gift for runner under $100",
    profileId: "gift-shopper",
    intent: "Size-flexible running gift",
    judgments: [
      { productId: "fast-free-running-hat-white", grade: 3 },
      { productId: "power-stride-tab-sock-black", grade: 3 },
      { productId: "power-stride-tab-sock-white", grade: 3 },
      { productId: "swiftly-tech-ss-race-white", grade: 2 },
      { productId: "metal-vent-tech-ss-black", grade: 2 }
    ]
  },
  {
    id: "q005",
    query: "travel pants for work",
    profileId: "work-travel",
    intent: "Polished technical pants",
    judgments: [
      { productId: "abc-classic-pant-32-obsidian", grade: 3 },
      { productId: "abc-slim-trouser-30-black", grade: 3 },
      { productId: "workday-performance-trouser-navy", grade: 3 },
      { productId: "abc-pull-on-pant-nomad", grade: 2 },
      { productId: "smooth-fit-pull-on-pant-black", grade: 2 }
    ]
  },
  {
    id: "q006",
    query: "soft hoodie in trending color",
    profileId: "gift-shopper",
    intent: "Soft layer with style signal",
    judgments: [
      { productId: "scuba-oversized-half-zip-dahlia", grade: 3 },
      { productId: "scuba-oversized-half-zip-bone", grade: 3 },
      { productId: "scuba-full-zip-black", grade: 2 },
      { productId: "steady-state-hoodie-forest", grade: 2 },
      { productId: "city-sweat-pullover-heather-grey", grade: 1 }
    ]
  },
  {
    id: "q007",
    query: "training tank with support",
    profileId: "runner",
    intent: "Training top with support",
    judgments: [
      { productId: "wunder-train-tank-black", grade: 3 },
      { productId: "wunder-train-sweetheart-tank-navy", grade: 3 },
      { productId: "license-to-train-tank-black", grade: 2 },
      { productId: "energy-bra-medium-support-black", grade: 2 },
      { productId: "wunder-train-racerback-tank-true-navy", grade: 1 }
    ]
  },
  {
    id: "q008",
    query: "complete this look for Align leggings",
    profileId: "new-yoga-guest",
    intent: "Complementary studio items",
    judgments: [
      { productId: "align-tank-white", grade: 3 },
      { productId: "align-tank-black", grade: 3 },
      { productId: "align-v-neck-bra-twilight", grade: 3 },
      { productId: "like-a-cloud-bra-white", grade: 2 },
      { productId: "define-cropped-jacket-nulu-pink", grade: 2 }
    ]
  },
  {
    id: "q009",
    query: "men's breathable running shirt",
    profileId: "runner",
    intent: "Men's run top",
    judgments: [
      { productId: "metal-vent-tech-ss-black", grade: 3 },
      { productId: "metal-vent-tech-ss-true-navy", grade: 3 },
      { productId: "metal-vent-tech-ls-graphite", grade: 2 },
      { productId: "metal-vent-tech-sleeveless-pool", grade: 2 },
      { productId: "swiftly-tech-ss-race-white", grade: 1 }
    ]
  },
  {
    id: "q010",
    query: "women's high support training tight",
    profileId: "runner",
    intent: "High support women's training leggings",
    judgments: [
      { productId: "wunder-train-hr-tight-25-black", grade: 3 },
      { productId: "wunder-train-contour-25-navy", grade: 3 },
      { productId: "wunder-train-contour-25-black", grade: 3 },
      { productId: "wunder-under-smoothcover-tight-28-black", grade: 2 },
      { productId: "fast-free-hr-tight-25-black", grade: 1 }
    ]
  },
  {
    id: "q011",
    query: "blue tank for summer runs",
    profileId: "runner",
    intent: "Seasonal blue run tank",
    judgments: [
      { productId: "metal-vent-tech-sleeveless-pool", grade: 3 },
      { productId: "wunder-train-racerback-wild-mint", grade: 2 },
      { productId: "wunder-train-racerback-tank-true-navy", grade: 2 },
      { productId: "swiftly-tech-relaxed-ss-blue", grade: 2 },
      { productId: "license-to-train-tank-black", grade: 1 }
    ]
  },
  {
    id: "q012",
    query: "pink yoga bra",
    profileId: "new-yoga-guest",
    intent: "Pink low-impact bra",
    judgments: [
      { productId: "align-v-neck-bra-twilight", grade: 3 },
      { productId: "like-a-cloud-bra-blue", grade: 2 },
      { productId: "like-a-cloud-bra-white", grade: 2 },
      { productId: "energy-bra-medium-support-black", grade: 1 },
      { productId: "align-tank-dusty-lilac", grade: 1 }
    ]
  },
  {
    id: "q013",
    query: "black belt bag gift",
    profileId: "gift-shopper",
    intent: "Black size-flexible accessory",
    judgments: [
      { productId: "everywhere-belt-bag-black", grade: 3 },
      { productId: "everywhere-belt-bag-ivory", grade: 2 },
      { productId: "dual-pouch-wristlet-bone-gold", grade: 2 },
      { productId: "daily-multipocket-tote-20-black", grade: 1 },
      { productId: "power-stride-tab-sock-black", grade: 1 }
    ]
  },
  {
    id: "q014",
    query: "office pants with stretch",
    profileId: "work-travel",
    intent: "Work-ready stretch pants",
    judgments: [
      { productId: "abc-slim-trouser-30-black", grade: 3 },
      { productId: "abc-classic-pant-32-obsidian", grade: 3 },
      { productId: "workday-performance-trouser-navy", grade: 3 },
      { productId: "city-sleek-5-pocket-wide-leg-black", grade: 2 },
      { productId: "abc-pull-on-pant-nomad", grade: 2 },
      { productId: "abc-jogger-30-black", grade: 1 }
    ]
  },
  {
    id: "q015",
    query: "lightweight trail running tight",
    profileId: "runner",
    intent: "Trail run leggings",
    judgments: [
      { productId: "fast-free-trail-tight-25-graphite", grade: 3 },
      { productId: "fast-free-hr-tight-25-black", grade: 2 },
      { productId: "fast-free-hr-crop-23-graphite", grade: 2 },
      { productId: "senseknit-running-tight-28-obsidian", grade: 2 },
      { productId: "wunder-train-hr-tight-25-black", grade: 1 }
    ]
  },
  {
    id: "q016",
    query: "soft wide leg pant",
    profileId: "new-yoga-guest",
    intent: "Soft relaxed bottom",
    judgments: [
      { productId: "align-wide-leg-pant-black", grade: 3 },
      { productId: "softstreme-hr-pant-riverstone", grade: 3 },
      { productId: "scuba-wide-leg-pant-heather-grey", grade: 2 },
      { productId: "city-sleek-5-pocket-wide-leg-black", grade: 1 },
      { productId: "align-mini-flare-regular-black", grade: 1 }
    ]
  },
  {
    id: "q017",
    query: "markdown training top",
    profileId: "sale-shopper",
    intent: "Sale-oriented training top",
    judgments: [
      { productId: "swiftly-tech-relaxed-ss-blue", grade: 3 },
      { productId: "metal-vent-tech-ss-lilac", grade: 2 },
      { productId: "license-to-train-tank-black", grade: 2 },
      { productId: "wunder-train-racerback-wild-mint", grade: 1 },
      { productId: "swiftly-tech-ss-race-strawberry", grade: 1 }
    ]
  },
  {
    id: "q018",
    query: "high rise 28 inch leggings",
    profileId: "new-yoga-guest",
    intent: "High-rise long leggings",
    judgments: [
      { productId: "align-hr-pant-28-black", grade: 3 },
      { productId: "wunder-train-hr-tight-28-black", grade: 3 },
      { productId: "wunder-under-smoothcover-tight-28-black", grade: 3 },
      { productId: "senseknit-running-tight-28-obsidian", grade: 2 },
      { productId: "fast-free-hr-tight-28-black", grade: 2 }
    ]
  },
  {
    id: "q019",
    query: "short sleeve race length shirt",
    profileId: "runner",
    intent: "Race length tee",
    judgments: [
      { productId: "swiftly-tech-ss-race-white", grade: 3 },
      { productId: "swiftly-tech-ss-race-black", grade: 3 },
      { productId: "swiftly-tech-ss-race-strawberry", grade: 3 },
      { productId: "metal-vent-tech-ss-black", grade: 2 },
      { productId: "swiftly-tech-relaxed-ss-blue", grade: 1 }
    ]
  },
  {
    id: "q020",
    query: "cozy half zip",
    profileId: "gift-shopper",
    intent: "Cozy half zip layer",
    judgments: [
      { productId: "scuba-oversized-half-zip-bone", grade: 3 },
      { productId: "scuba-oversized-half-zip-black", grade: 3 },
      { productId: "scuba-oversized-half-zip-dahlia", grade: 3 },
      { productId: "scuba-oversized-funnel-neck-heather-grey", grade: 2 },
      { productId: "city-sweat-pullover-heather-grey", grade: 1 }
    ]
  },
  {
    id: "q021",
    query: "water bottle under $50",
    profileId: "gift-shopper",
    intent: "Low-price accessory gift",
    judgments: [
      { productId: "back-to-life-bottle-24-black", grade: 3 },
      { productId: "back-to-life-bottle-24-white", grade: 3 },
      { productId: "back-to-life-bottle-24-rainforest", grade: 3 },
      { productId: "fast-free-running-hat-white", grade: 1 },
      { productId: "power-stride-tab-sock-white", grade: 1 }
    ]
  },
  {
    id: "q022",
    query: "yoga mat for hot yoga",
    profileId: "new-yoga-guest",
    intent: "Studio mat",
    judgments: [
      { productId: "reversible-mat-5mm-black", grade: 3 },
      { productId: "reversible-mat-5mm-green", grade: 3 },
      { productId: "take-form-yoga-mat-5mm-tidewater", grade: 3 },
      { productId: "align-hr-pant-25-black", grade: 1 },
      { productId: "lightweight-high-neck-tank-bone", grade: 1 }
    ]
  },
  {
    id: "q023",
    query: "men's joggers for travel",
    profileId: "work-travel",
    intent: "Men's technical joggers",
    judgments: [
      { productId: "surge-jogger-29-black", grade: 3 },
      { productId: "abc-jogger-30-black", grade: 3 },
      { productId: "abc-jogger-30-true-navy", grade: 2 },
      { productId: "abc-jogger-28-black", grade: 2 },
      { productId: "city-sweat-pullover-heather-grey", grade: 1 }
    ]
  },
  {
    id: "q024",
    query: "low compression yoga short",
    profileId: "new-yoga-guest",
    intent: "Soft low-compression shorts",
    judgments: [
      { productId: "align-hr-short-6-black", grade: 3 },
      { productId: "align-hr-short-8-black", grade: 3 },
      { productId: "align-hr-short-4-espresso", grade: 3 },
      { productId: "align-hr-short-6-powder-blue", grade: 2 },
      { productId: "wunder-train-hr-short-6-black", grade: 1 }
    ]
  },
  {
    id: "q025",
    query: "running socks gift",
    profileId: "gift-shopper",
    intent: "Runner sock gift",
    judgments: [
      { productId: "power-stride-tab-sock-black", grade: 3 },
      { productId: "power-stride-tab-sock-white", grade: 3 },
      { productId: "macropillow-running-sock-pink", grade: 3 },
      { productId: "mens-power-stride-crew-sock-grey", grade: 2 },
      { productId: "daily-stride-crew-sock-white", grade: 1 }
    ]
  },
  {
    id: "q026",
    query: "black define jacket",
    profileId: "new-yoga-guest",
    intent: "Black Define layer",
    judgments: [
      { productId: "define-jacket-luon-black", grade: 3 },
      { productId: "hooded-define-jacket-nulu-navy", grade: 2 },
      { productId: "define-jacket-luon-espresso", grade: 2 },
      { productId: "define-jacket-luon-white", grade: 2 },
      { productId: "scuba-full-zip-black", grade: 1 }
    ]
  },
  {
    id: "q027",
    query: "pink seasonal tank",
    profileId: "new-yoga-guest",
    intent: "Pink seasonal top",
    judgments: [
      { productId: "swiftly-racerback-tank-ripened-raspberry", grade: 3 },
      { productId: "align-tank-dusty-lilac", grade: 2 },
      { productId: "wunder-train-hr-short-6-pow-pink", grade: 1 },
      { productId: "align-v-neck-bra-twilight", grade: 1 },
      { productId: "power-stride-tab-sock-pink", grade: 1 }
    ]
  },
  {
    id: "q028",
    query: "training shorts for men",
    profileId: "runner",
    intent: "Men's training shorts",
    judgments: [
      { productId: "pace-breaker-linerless-short-7-black", grade: 3 },
      { productId: "pace-breaker-lined-short-7-pool", grade: 3 },
      { productId: "license-to-train-short-7-graphite", grade: 3 },
      { productId: "the-short-lined-9-navy", grade: 2 },
      { productId: "fast-free-hr-short-6-black", grade: 1 }
    ]
  },
  {
    id: "q029",
    query: "nulu jacket for yoga",
    profileId: "new-yoga-guest",
    intent: "Soft Nulu yoga layer",
    judgments: [
      { productId: "define-cropped-jacket-nulu-pink", grade: 3 },
      { productId: "hooded-define-jacket-nulu-navy", grade: 3 },
      { productId: "define-jacket-luon-black", grade: 2 },
      { productId: "align-tank-white", grade: 1 },
      { productId: "scuba-full-zip-black", grade: 1 }
    ]
  },
  {
    id: "q030",
    query: "lightweight black long sleeve for running",
    profileId: "runner",
    intent: "Black run long sleeve",
    judgments: [
      { productId: "swiftly-tech-ls-race-black", grade: 3 },
      { productId: "metal-vent-tech-ls-graphite", grade: 2 },
      { productId: "swiftly-tech-ls-race-bone", grade: 2 },
      { productId: "metal-vent-tech-ss-black", grade: 1 },
      { productId: "swiftly-tech-ss-race-black", grade: 1 }
    ]
  },
  {
    id: "q031",
    query: "everyday tote black",
    profileId: "work-travel",
    intent: "Black everyday bag",
    judgments: [
      { productId: "daily-multipocket-tote-20-black", grade: 3 },
      { productId: "daily-multipocket-tote-20-foam-cloud", grade: 2 },
      { productId: "everywhere-belt-bag-black", grade: 2 },
      { productId: "dual-pouch-wristlet-bone-gold", grade: 1 },
      { productId: "abc-classic-pant-32-obsidian", grade: 1 }
    ]
  },
  {
    id: "q032",
    query: "supportive sports bra for training",
    profileId: "runner",
    intent: "Training bra",
    judgments: [
      { productId: "energy-bra-medium-support-black", grade: 3 },
      { productId: "energy-bra-medium-support-true-navy", grade: 3 },
      { productId: "like-a-cloud-bra-blue", grade: 2 },
      { productId: "wunder-train-sweetheart-tank-navy", grade: 1 },
      { productId: "align-v-neck-bra-twilight", grade: 1 }
    ]
  },
  {
    id: "q033",
    query: "black casual hoodie",
    profileId: "gift-shopper",
    intent: "Black casual layer",
    judgments: [
      { productId: "scuba-full-zip-black", grade: 3 },
      { productId: "scuba-oversized-half-zip-black", grade: 3 },
      { productId: "steady-state-hoodie-forest", grade: 2 },
      { productId: "city-sweat-pullover-heather-grey", grade: 1 },
      { productId: "define-jacket-luon-black", grade: 1 }
    ]
  },
  {
    id: "q034",
    query: "blue running shorts",
    profileId: "runner",
    intent: "Blue run shorts",
    judgments: [
      { productId: "fast-free-hr-short-6-utility-blue", grade: 3 },
      { productId: "hotty-hot-hr-short-4-clubhouse-blue", grade: 3 },
      { productId: "pace-breaker-lined-short-7-pool", grade: 2 },
      { productId: "fast-free-hr-short-6-black", grade: 1 },
      { productId: "hotty-hot-hr-short-4-black", grade: 1 }
    ]
  },
  {
    id: "q035",
    query: "espresso leggings",
    profileId: "new-yoga-guest",
    intent: "Brown Align leggings",
    judgments: [
      { productId: "align-hr-pant-25-espresso", grade: 3 },
      { productId: "align-hr-short-4-espresso", grade: 2 },
      { productId: "define-jacket-luon-espresso", grade: 1 },
      { productId: "align-hr-pant-25-black", grade: 1 },
      { productId: "align-mini-flare-regular-black", grade: 1 }
    ]
  },
  {
    id: "q036",
    query: "work pants nomad color",
    profileId: "work-travel",
    intent: "Brown work pant",
    judgments: [
      { productId: "abc-pull-on-pant-nomad", grade: 3 },
      { productId: "abc-classic-pant-30-nomad", grade: 3 },
      { productId: "abc-classic-pant-32-obsidian", grade: 1 },
      { productId: "workday-performance-trouser-navy", grade: 1 },
      { productId: "smooth-fit-pull-on-pant-black", grade: 1 }
    ]
  },
  {
    id: "q037",
    query: "green running accessory",
    profileId: "runner",
    intent: "Green run-friendly accessory",
    judgments: [
      { productId: "back-to-life-bottle-24-rainforest", grade: 3 },
      { productId: "reversible-mat-5mm-green", grade: 1 },
      { productId: "fast-free-running-hat-white", grade: 1 },
      { productId: "power-stride-tab-sock-white", grade: 1 },
      { productId: "wunder-train-racerback-wild-mint", grade: 1 }
    ]
  },
  {
    id: "q038",
    query: "high support navy training leggings",
    profileId: "runner",
    intent: "Navy supportive training tight",
    judgments: [
      { productId: "wunder-train-contour-25-navy", grade: 3 },
      { productId: "wunder-train-hr-tight-25-oil-grey", grade: 1 },
      { productId: "wunder-train-hr-tight-25-black", grade: 1 },
      { productId: "fast-free-hr-tight-25-true-navy", grade: 1 },
      { productId: "senseknit-running-tight-28-obsidian", grade: 1 }
    ]
  },
  {
    id: "q039",
    query: "black tank for weight training",
    profileId: "runner",
    intent: "Black training tank",
    judgments: [
      { productId: "license-to-train-tank-black", grade: 3 },
      { productId: "wunder-train-tank-black", grade: 3 },
      { productId: "align-tank-black", grade: 1 },
      { productId: "metal-vent-tech-sleeveless-pool", grade: 1 },
      { productId: "wunder-train-racerback-tank-true-navy", grade: 1 }
    ]
  },
  {
    id: "q040",
    query: "gift under $30",
    profileId: "gift-shopper",
    intent: "Low-cost gift",
    judgments: [
      { productId: "power-stride-tab-sock-black", grade: 3 },
      { productId: "daily-stride-crew-sock-white", grade: 3 },
      { productId: "macropillow-running-sock-pink", grade: 3 },
      { productId: "mens-power-stride-crew-sock-grey", grade: 2 },
      { productId: "back-to-life-bottle-24-white", grade: 1 },
      { productId: "fast-free-running-hat-white", grade: 1 }
    ]
  },
  {
    id: "q041",
    query: "soft white yoga top",
    profileId: "new-yoga-guest",
    intent: "White soft studio top",
    judgments: [
      { productId: "align-tank-white", grade: 3 },
      { productId: "lightweight-high-neck-tank-bone", grade: 3 },
      { productId: "align-tank-dusty-lilac", grade: 1 },
      { productId: "like-a-cloud-bra-white", grade: 1 },
      { productId: "swiftly-tech-ss-race-white", grade: 1 }
    ]
  },
  {
    id: "q042",
    query: "reflective running tight",
    profileId: "runner",
    intent: "Run tight with reflective cue",
    judgments: [
      { productId: "fast-free-hr-tight-25-black", grade: 3 },
      { productId: "fast-free-hr-tight-28-black", grade: 3 },
      { productId: "fast-free-trail-tight-25-graphite", grade: 2 },
      { productId: "senseknit-running-tight-28-obsidian", grade: 2 },
      { productId: "wunder-train-hr-tight-25-black", grade: 1 }
    ]
  },
  {
    id: "q043",
    query: "relaxed fit yoga tank",
    profileId: "new-yoga-guest",
    intent: "Relaxed yoga tank",
    judgments: [
      { productId: "lightweight-high-neck-tank-bone", grade: 3 },
      { productId: "align-waist-length-racerback-tank-black", grade: 2 },
      { productId: "align-tank-white", grade: 1 },
      { productId: "wunder-train-racerback-wild-mint", grade: 1 },
      { productId: "swiftly-racerback-tank-ripened-raspberry", grade: 1 }
    ]
  },
  {
    id: "q044",
    query: "slim trouser black",
    profileId: "work-travel",
    intent: "Black slim trouser",
    judgments: [
      { productId: "abc-slim-trouser-30-black", grade: 3 },
      { productId: "abc-slim-trouser-32-black", grade: 3 },
      { productId: "abc-classic-pant-32-black", grade: 2 },
      { productId: "workday-performance-trouser-navy", grade: 1 },
      { productId: "city-sleek-5-pocket-wide-leg-black", grade: 1 }
    ]
  },
  {
    id: "q045",
    query: "black high rise shorts",
    profileId: "new-yoga-guest",
    intent: "Black high-rise shorts",
    judgments: [
      { productId: "align-hr-short-6-black", grade: 3 },
      { productId: "wunder-train-hr-short-6-black", grade: 3 },
      { productId: "hotty-hot-hr-short-4-black", grade: 3 },
      { productId: "fast-free-hr-short-6-black", grade: 2 },
      { productId: "align-hr-short-8-black", grade: 2 }
    ]
  },
  {
    id: "q046",
    query: "bone color half zip",
    profileId: "gift-shopper",
    intent: "Bone Scuba layer",
    judgments: [
      { productId: "scuba-oversized-half-zip-bone", grade: 3 },
      { productId: "scuba-oversized-half-zip-black", grade: 1 },
      { productId: "scuba-oversized-funnel-neck-heather-grey", grade: 1 },
      { productId: "define-jacket-luon-white", grade: 1 },
      { productId: "lightweight-high-neck-tank-bone", grade: 1 }
    ]
  },
  {
    id: "q047",
    query: "pocket leggings for marathon training",
    profileId: "runner",
    intent: "Running leggings with pockets",
    judgments: [
      { productId: "fast-free-hr-tight-25-black", grade: 3 },
      { productId: "fast-free-hr-tight-28-black", grade: 3 },
      { productId: "fast-free-hr-tight-25-true-navy", grade: 2 },
      { productId: "fast-free-trail-tight-25-graphite", grade: 2 },
      { productId: "wunder-train-hr-tight-25-black", grade: 1 }
    ]
  },
  {
    id: "q048",
    query: "white running shirt",
    profileId: "runner",
    intent: "White performance shirt",
    judgments: [
      { productId: "swiftly-tech-ss-race-white", grade: 3 },
      { productId: "metal-vent-tech-ss-white", grade: 3 },
      { productId: "swiftly-tech-ls-race-bone", grade: 2 },
      { productId: "fast-free-running-hat-white", grade: 1 },
      { productId: "align-tank-white", grade: 1 }
    ]
  },
  {
    id: "q049",
    query: "soft pants for lounging",
    profileId: "new-yoga-guest",
    intent: "Soft everyday bottom",
    judgments: [
      { productId: "softstreme-hr-pant-riverstone", grade: 3 },
      { productId: "scuba-wide-leg-pant-heather-grey", grade: 3 },
      { productId: "align-wide-leg-pant-black", grade: 3 },
      { productId: "align-mini-flare-regular-black", grade: 2 },
      { productId: "abc-jogger-30-black", grade: 1 }
    ]
  },
  {
    id: "q050",
    query: "blue men's tee",
    profileId: "runner",
    intent: "Blue men's shirt",
    judgments: [
      { productId: "metal-vent-tech-ss-true-navy", grade: 3 },
      { productId: "metal-vent-tech-sleeveless-pool", grade: 2 },
      { productId: "swiftly-tech-relaxed-ss-blue", grade: 1 },
      { productId: "metal-vent-tech-ss-black", grade: 1 },
      { productId: "metal-vent-tech-ls-graphite", grade: 1 }
    ]
  },
  {
    id: "q051",
    query: "medium support bra navy",
    profileId: "runner",
    intent: "Navy medium support bra",
    judgments: [
      { productId: "energy-bra-medium-support-true-navy", grade: 3 },
      { productId: "energy-bra-medium-support-black", grade: 2 },
      { productId: "like-a-cloud-bra-blue", grade: 1 },
      { productId: "wunder-train-sweetheart-tank-navy", grade: 1 },
      { productId: "align-v-neck-bra-twilight", grade: 1 }
    ]
  },
  {
    id: "q052",
    query: "city commute backpack alternative",
    profileId: "work-travel",
    intent: "Commute carry option",
    judgments: [
      { productId: "daily-multipocket-tote-20-black", grade: 3 },
      { productId: "daily-multipocket-tote-20-foam-cloud", grade: 3 },
      { productId: "everywhere-belt-bag-black", grade: 2 },
      { productId: "dual-pouch-wristlet-bone-gold", grade: 1 },
      { productId: "abc-classic-pant-32-obsidian", grade: 1 }
    ]
  }
];
