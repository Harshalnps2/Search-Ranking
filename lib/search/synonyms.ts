export const activitySynonyms: Record<string, string[]> = {
  Yoga: ["yoga", "hot yoga", "studio", "pilates", "flow", "vinyasa"],
  Running: ["running", "runner", "run", "runs", "jog", "marathon", "trail"],
  Training: ["training", "train", "gym", "hiit", "workout", "lift", "strength"],
  Work: ["work", "office", "workday", "business"],
  Travel: ["travel", "trip", "plane", "airport", "vacation", "packable"],
  Commute: ["commute", "commuter", "city", "bike to work"],
  Everyday: ["everyday", "casual", "lounge", "daily", "errands"],
  Warmup: ["warmup", "layer", "layering", "warm"]
};

export const categorySynonyms: Record<string, string[]> = {
  Bottoms: ["bottom", "bottoms", "pant", "pants", "legging", "leggings", "tight", "tights", "short", "shorts", "jogger", "joggers", "trouser", "trousers"],
  Tops: ["top", "tops", "shirt", "tee", "t-shirt", "long sleeve", "short sleeve", "tank"],
  Bras: ["bra", "sports bra"],
  Outerwear: ["hoodie", "jacket", "pullover", "half zip", "full zip", "layer"],
  Accessories: ["bag", "belt bag", "backpack", "carry", "sock", "socks", "mat", "bottle", "hat", "accessory", "gift"]
};

export const typeSynonyms: Record<string, string[]> = {
  Leggings: ["legging", "leggings", "tight", "tights"],
  Pants: ["pant", "pants", "trouser", "trousers", "pull-on", "wide leg", "flare"],
  Joggers: ["jogger", "joggers"],
  "Short Sleeve": ["short sleeve", "tee", "t-shirt"],
  "Long Sleeve": ["long sleeve"],
  Shorts: ["short", "shorts"],
  Tank: ["tank", "singlet"],
  Hoodie: ["hoodie", "pullover", "half zip", "full zip", "scuba"],
  Jacket: ["jacket", "define", "layer"],
  "Sports Bra": ["bra", "sports bra"],
  Bag: ["bag", "belt bag", "tote", "crossbody", "backpack", "carry"],
  Socks: ["sock", "socks"],
  "Yoga Mat": ["mat", "yoga mat"],
  "Water Bottle": ["bottle", "water bottle"]
};

export const collectionSynonyms: Record<string, string[]> = {
  Align: ["align"],
  "Wunder Train": ["wunder train", "wundertrain"],
  "Wunder Under": ["wunder under"],
  "Fast and Free": ["fast and free", "fast & free"],
  Swiftly: ["swiftly"],
  "Metal Vent Tech": ["metal vent", "metal vent tech", "mvt"],
  ABC: ["abc"],
  Commission: ["commission"],
  Scuba: ["scuba"],
  Define: ["define"],
  Everywhere: ["everywhere", "belt bag"],
  "Power Stride": ["power stride"],
  "The Mat": ["the mat", "reversible mat"]
};

export const colorSynonyms: Record<string, string[]> = {
  Black: ["black", "dark", "obsidian"],
  White: ["white", "bone", "cream", "ivory"],
  Blue: ["blue", "navy", "pool", "tidewater"],
  Grey: ["grey", "gray", "graphite", "riverstone", "obsidian"],
  Pink: ["pink", "rose", "raspberry", "strawberry"],
  Red: ["red", "raspberry"],
  Green: ["green", "mint", "forest", "teal"],
  Brown: ["brown", "espresso", "nomad"]
};

export const featureSynonyms: Record<string, string[]> = {
  pockets: ["pocket", "pockets", "phone pocket", "storage"],
  breathable: ["breathable", "ventilated", "airy", "hot"],
  "sweat-wicking": ["sweat", "sweaty", "sweat-wicking", "wicking", "quick dry", "fast-drying"],
  soft: ["soft", "buttery", "buttery-soft", "nulu", "cozy", "comfortable"],
  lightweight: ["lightweight", "light", "weightless"],
  stretchy: ["stretch", "stretchy", "four-way stretch"],
  supportive: ["support", "supportive", "secure", "held in"],
  compression: ["compression", "compressive", "compress"],
  travel: ["travel", "packable", "wrinkle-resistant", "wrinkle resistant"],
  work: ["work", "office", "polished", "commute"],
  gift: ["gift", "present", "for her", "for him", "one size"],
  sale: ["sale", "markdown", "discount", "deal", "we made too much"],
  "trending color": ["trending color", "new color", "seasonal color"]
};

export const supportOrder = ["Low", "Medium", "High"] as const;
