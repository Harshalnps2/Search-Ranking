export type GuestProfile = {
  id: string;
  name: string;
  description: string;
  preferredActivities: string[];
  preferredCategories: string[];
  preferredCollections: string[];
  priceSensitivity: "Low" | "Medium" | "High";
  colorFamilies: string[];
  featurePreferences: string[];
};

export const guestProfiles: GuestProfile[] = [
  {
    id: "new-yoga-guest",
    name: "New Yoga Guest",
    description: "Low-impact studio shopper looking for soft, approachable essentials.",
    preferredActivities: ["Yoga", "Studio"],
    preferredCategories: ["Bottoms", "Tops", "Bras", "Accessories"],
    preferredCollections: ["Align", "Like a Cloud", "The Mat"],
    priceSensitivity: "Medium",
    colorFamilies: ["Black", "Pink", "White"],
    featurePreferences: ["soft", "buttery-soft", "hot yoga", "light support"]
  },
  {
    id: "runner",
    name: "Runner",
    description: "Run-first guest who values pocketing, breathability, and lightweight fabric.",
    preferredActivities: ["Running", "Training"],
    preferredCategories: ["Bottoms", "Tops", "Accessories"],
    preferredCollections: ["Fast and Free", "Swiftly", "Pace Breaker", "Metal Vent Tech"],
    priceSensitivity: "Medium",
    colorFamilies: ["Black", "Blue", "Grey"],
    featurePreferences: ["pockets", "breathable", "sweat-wicking", "reflective", "lightweight"]
  },
  {
    id: "work-travel",
    name: "Work/Travel Guest",
    description: "Guest seeking technical polish for commute, office, and travel days.",
    preferredActivities: ["Work", "Travel", "Commute"],
    preferredCategories: ["Bottoms", "Accessories", "Outerwear"],
    preferredCollections: ["ABC", "Smooth Fit", "City Sleek", "Daily"],
    priceSensitivity: "Low",
    colorFamilies: ["Black", "Grey", "Blue", "Brown"],
    featurePreferences: ["wrinkle-resistant", "pockets", "polished", "stretchy", "versatile"]
  },
  {
    id: "gift-shopper",
    name: "Gift Shopper",
    description: "Broad-appeal shopper preferring low-risk, high-rated, size-flexible items.",
    preferredActivities: ["Everyday", "Travel", "Running", "Yoga"],
    preferredCategories: ["Accessories", "Outerwear", "Tops"],
    preferredCollections: ["Everywhere", "Scuba", "Back to Life", "Power Stride"],
    priceSensitivity: "High",
    colorFamilies: ["Black", "White", "Grey"],
    featurePreferences: ["gift", "under 100", "one size", "soft", "low return risk"]
  },
  {
    id: "sale-shopper",
    name: "Sale Shopper",
    description: "Value-focused guest open to markdowns if relevance is still strong.",
    preferredActivities: ["Training", "Running", "Everyday"],
    preferredCategories: ["Bottoms", "Tops", "Accessories"],
    preferredCollections: ["THE", "Wunder Train", "Swiftly"],
    priceSensitivity: "High",
    colorFamilies: ["Blue", "Grey", "Black"],
    featurePreferences: ["sale", "markdown", "under 100", "versatile"]
  }
];

export const defaultGuestProfile = guestProfiles[0];
