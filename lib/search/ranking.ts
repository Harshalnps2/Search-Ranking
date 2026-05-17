import type { Product } from "@/data/products";
import type { GuestProfile } from "@/data/guestProfiles";
import type { MerchRule } from "@/data/merchRules";
import { defaultGuestProfile } from "@/data/guestProfiles";
import { parseIntent, type QueryIntent } from "./intent";
import { lexicalRelevance } from "./lexical";
import { semanticRelevance } from "./semantic";
import { supportOrder } from "./synonyms";
import { evaluateMerchRules } from "@/lib/merch/rules";
import { productSimilarity } from "@/lib/recommendations/similarity";
import { clamp, overlapScore, roundScore } from "@/lib/utils/score";

export type RankingBreakdown = {
  lexicalRelevance: number;
  semanticRelevance: number;
  attributeMatch: number;
  intentMatch: number;
  productQuality: number;
  availability: number;
  personalization: number;
  merchElevation: number;
  guardrailPenalty: number;
  finalScore: number;
  appliedMerchRules: string[];
  blockedMerchRules: string[];
  explanation: string[];
};

export type RankedProduct = {
  product: Product;
  rank: number;
  breakdown: RankingBreakdown;
};

export type RankingOptions = {
  intent?: QueryIntent;
  guestProfile?: GuestProfile;
  merchRules?: MerchRule[];
  guardrailsEnabled?: boolean;
  weights?: Partial<RankingWeights>;
  sessionProductIds?: string[];
  diversityEnabled?: boolean;
  diversityLambda?: number;
  diversityWindow?: number;
  now?: Date | string;
};

export type RankingSignalKey =
  | "lexicalRelevance"
  | "semanticRelevance"
  | "attributeMatch"
  | "intentMatch"
  | "productQuality"
  | "availability"
  | "personalization"
  | "merchElevation";

export type RankingWeights = Record<RankingSignalKey, number>;

export const defaultRankingWeights: RankingWeights = {
  lexicalRelevance: 0.25,
  semanticRelevance: 0.2,
  attributeMatch: 0.2,
  intentMatch: 0.1,
  productQuality: 0.1,
  availability: 0.05,
  personalization: 0.05,
  merchElevation: 0.05
};

export const baselineRankingWeights: RankingWeights = {
  lexicalRelevance: 0.45,
  semanticRelevance: 0.05,
  attributeMatch: 0.25,
  intentMatch: 0.1,
  productQuality: 0.05,
  availability: 0.05,
  personalization: 0.05,
  merchElevation: 0
};

export const rankingSignalLabels: Record<RankingSignalKey, string> = {
  lexicalRelevance: "Lexical",
  semanticRelevance: "Attribute vector",
  attributeMatch: "Attributes",
  intentMatch: "Intent",
  productQuality: "Quality",
  availability: "Availability",
  personalization: "Personalization",
  merchElevation: "Merch"
};

export function resolveRankingWeights(weights?: Partial<RankingWeights>): RankingWeights {
  const merged = { ...defaultRankingWeights, ...weights };
  const total = Object.values(merged).reduce((sum, value) => sum + Math.max(0, value), 0);
  if (!total) return defaultRankingWeights;

  return Object.fromEntries(
    Object.entries(merged).map(([key, value]) => [key, roundScore(Math.max(0, value) / total)])
  ) as RankingWeights;
}

const supportIndex = (support: Product["support"]) => supportOrder.indexOf(support);
const compressionIndex = (compression: Product["compression"]) =>
  ["None", "Light", "Medium", "High"].indexOf(compression);

function categoryMatches(product: Product, intent: QueryIntent) {
  if (!intent.category) return false;
  if (intent.category === "pants_or_leggings") return ["Pants", "Leggings", "Tights"].includes(product.type);
  return product.category === intent.category || product.type === intent.category;
}

function productTypeCompatible(product: Product, intent: QueryIntent) {
  if (!intent.productType) return true;
  if (intent.category === "pants_or_leggings") return ["Pants", "Leggings", "Tights"].includes(product.type);
  if (intent.productType === "Pants") return ["Pants", "Trousers"].includes(product.type);
  if (intent.productType === "Leggings") return ["Leggings", "Tights"].includes(product.type);
  if (intent.productType === "Bag") return ["Bag", "Wristlet"].includes(product.type);
  if (intent.productType === "Short Sleeve") return product.type === "Short Sleeve";
  if (intent.productType === "Long Sleeve") return product.type === "Long Sleeve";
  return product.type === intent.productType;
}

function isExactProductAsk(intent: QueryIntent) {
  return Boolean(
    intent.productType &&
      [
        "Bag",
        "Hoodie",
        "Jacket",
        "Joggers",
        "Shorts",
        "Short Sleeve",
        "Socks",
        "Sports Bra",
        "Tank",
        "Long Sleeve",
        "Water Bottle",
        "Yoga Mat"
      ].includes(intent.productType)
  );
}

function attributeMatch(product: Product, intent: QueryIntent) {
  let score = 0;
  let possible = 0;

  if (intent.gender) {
    possible += 1;
    if (product.gender === intent.gender || product.gender === "Unisex") score += 1;
  }

  if (intent.category || intent.productType) {
    possible += 1.4;
    if (intent.productType && productTypeCompatible(product, intent)) score += 1.4;
    else if (categoryMatches(product, intent)) score += 1;
  }

  if (intent.activity?.length) {
    possible += 1.4;
    score += 1.4 * overlapScore(product.activity, intent.activity);
  }

  if (intent.collection) {
    possible += 1;
    if (product.collection === intent.collection) score += 1;
  }

  if (intent.referenceCollection) {
    possible += 1;
    if (product.collection === intent.referenceCollection) score += 0.35;
    if (intent.desiredSupport === "higher" && product.collection !== intent.referenceCollection && supportIndex(product.support) >= 1) {
      score += 0.75;
    }
  }

  if (intent.colorFamily) {
    possible += 1;
    if (product.colorFamily === intent.colorFamily) score += 1;
  }

  if (intent.priceCeiling) {
    possible += 1;
    if (product.price <= intent.priceCeiling) score += 1;
    else if (product.price <= intent.priceCeiling * 1.15) score += 0.35;
  }

  if (intent.featureIntent?.length) {
    possible += 1.6;
    const productFeatures = [
      ...product.tags,
      ...product.feel,
      ...product.fabric,
      product.description,
      product.fit,
      product.launchStatus
    ].map((value) => value.toLowerCase());
    const featureHits = intent.featureIntent.filter((feature) =>
      productFeatures.some((value) => value.includes(feature) || feature.includes(value))
    ).length;
    score += 1.6 * (featureHits / intent.featureIntent.length);
  }

  if (intent.desiredSupport) {
    possible += 1;
    if (intent.desiredSupport === "higher" && supportIndex(product.support) >= 1) score += supportIndex(product.support) / 2;
    if (intent.desiredSupport === "lower" && product.support === "Low") score += 1;
  }

  if (intent.desiredCompression) {
    possible += 1;
    if (intent.desiredCompression === "higher" && compressionIndex(product.compression) >= 2) score += compressionIndex(product.compression) / 3;
    if (intent.desiredCompression === "lower" && compressionIndex(product.compression) <= 1) score += 1;
  }

  return roundScore(possible ? clamp(score / possible) : 0.25);
}

function intentMatch(product: Product, intent: QueryIntent) {
  let score = 0.45;
  if (intent.giftIntent) {
    const sizeFlexible = product.category === "Accessories" || product.sizeAvailability.includes("One Size");
    score = 0.15;
    if (sizeFlexible) score += 0.35;
    if (product.rating >= 4.5) score += 0.2;
    if (!intent.priceCeiling || product.price <= intent.priceCeiling) score += 0.2;
    if (product.inventoryStatus !== "Low" && product.inventoryStatus !== "Out of stock") score += 0.1;
  }

  if (intent.comparisonIntent) {
    score = 0.2;
    if (intent.referenceCollection && product.collection !== intent.referenceCollection) score += 0.2;
    if (intent.desiredSupport === "higher" && supportIndex(product.support) >= 1) score += 0.35;
    if (intent.desiredCompression === "higher" && compressionIndex(product.compression) >= 2) score += 0.2;
    if (categoryMatches(product, intent)) score += 0.15;
  }

  if (intent.outfitIntent) {
    score = ["Tops", "Outerwear", "Accessories", "Bras"].includes(product.category) ? 0.78 : 0.48;
  }

  if (intent.saleIntent) {
    score = product.launchStatus === "Markdown" || product.price < 90 ? 0.84 : 0.38;
  }

  return roundScore(clamp(score));
}

function querySpecificityPenalty(product: Product, intent: QueryIntent) {
  let penalty = 0;
  const reasons: string[] = [];
  const categoryRequested = Boolean(intent.category || intent.productType);
  const typeMismatch = Boolean(intent.productType && !productTypeCompatible(product, intent));
  const categoryMismatch = Boolean(intent.category && !categoryMatches(product, intent));
  const activityMismatch = Boolean(
    intent.activity?.length &&
      !intent.activity.some((activity) => product.activity.includes(activity)) &&
      !intent.outfitIntent
  );

  if (typeMismatch) {
    penalty += isExactProductAsk(intent) ? 0.28 : 0.16;
    reasons.push(`Requested ${intent.productType?.toLowerCase()}, but this is ${product.type.toLowerCase()}.`);
  }

  if (typeMismatch && categoryMismatch) {
    penalty += 0.16;
    reasons.push(`Requested ${intent.category?.toLowerCase()}, but this is ${product.category.toLowerCase()}.`);
  } else if (!typeMismatch && categoryRequested && categoryMismatch) {
    penalty += 0.14;
    reasons.push(`Requested ${intent.category?.toLowerCase()}, but this is ${product.category.toLowerCase()}.`);
  }

  if (activityMismatch) {
    penalty += intent.giftIntent ? 0.05 : 0.1;
    reasons.push("Lower activity fit than the parsed query.");
  }

  if (intent.colorFamily && product.colorFamily !== intent.colorFamily) {
    penalty += 0.08;
    reasons.push(`Does not match requested ${intent.colorFamily.toLowerCase()} color family.`);
  }

  if (intent.priceCeiling && product.price > intent.priceCeiling * 1.15) {
    penalty += intent.giftIntent ? 0.22 : 0.14;
    reasons.push(`Above the $${intent.priceCeiling} price ceiling.`);
  }

  if (intent.comparisonIntent) {
    if (intent.referenceCollection && product.collection === intent.referenceCollection && intent.desiredSupport === "higher") {
      penalty += 0.16;
      reasons.push(`Reference collection ${intent.referenceCollection} is not the best alternative for higher support.`);
    }
    if (intent.category === "pants_or_leggings" && !categoryMatches(product, intent)) {
      penalty += 0.26;
      reasons.push("Comparison asks for pants or leggings, so non-bottoms are constrained.");
    }
    if (intent.desiredSupport === "higher" && product.support === "Low") {
      penalty += 0.14;
      reasons.push("Lower support than requested.");
    }
  }

  if (intent.desiredCompression === "higher" && compressionIndex(product.compression) <= 1) {
    penalty += 0.1;
    reasons.push("Lower compression than requested.");
  }

  return {
    penalty: roundScore(clamp(penalty, 0, 0.55)),
    reasons
  };
}

function qualityScore(product: Product) {
  const rating = (product.rating - 3.8) / 1.2;
  const reviewDepth = Math.log10(product.reviewCount + 1) / 4.5;
  return roundScore(clamp(0.7 * rating + 0.3 * reviewDepth));
}

function availabilityScore(product: Product) {
  const status = {
    High: 1,
    Medium: 0.72,
    Low: 0.38,
    "Out of stock": 0
  }[product.inventoryStatus];
  return roundScore(status * clamp(product.sizeAvailability.length / 8));
}

function personalizationScore(product: Product, profile: GuestProfile, sessionProducts: Product[] = []) {
  let score = 0;
  score += overlapScore(product.activity, profile.preferredActivities) * 0.35;
  score += profile.preferredCategories.includes(product.category) ? 0.18 : 0;
  score += product.collection && profile.preferredCollections.includes(product.collection) ? 0.22 : 0;
  score += profile.colorFamilies.includes(product.colorFamily) ? 0.1 : 0;
  score += overlapScore([...product.tags, ...product.feel], profile.featurePreferences) * 0.15;
  if (profile.priceSensitivity === "High" && product.price <= 100) score += 0.1;

  if (sessionProducts.length && !sessionProducts.some((item) => item.id === product.id)) {
    const sessionAffinity = Math.max(...sessionProducts.map((item) => productSimilarity(item, product)));
    score += sessionAffinity * 0.28;
  }

  return roundScore(clamp(score));
}

function buildExplanation(
  product: Product,
  intent: QueryIntent,
  parts: Omit<RankingBreakdown, "explanation" | "finalScore" | "appliedMerchRules" | "blockedMerchRules">,
  appliedRules: string[],
  blockedRules: string[]
) {
  const explanation: string[] = [];
  if (parts.attributeMatch >= 0.7) explanation.push("Strong attribute match to the parsed guest intent.");
  if (intent.activity?.some((activity) => product.activity.includes(activity))) {
    explanation.push(`Matches ${intent.activity.filter((activity) => product.activity.includes(activity)).join(" and ")} activity intent.`);
  }
  if (intent.colorFamily && product.colorFamily === intent.colorFamily) explanation.push(`Matches requested ${intent.colorFamily.toLowerCase()} color family.`);
  if (intent.priceCeiling && product.price <= intent.priceCeiling) explanation.push(`Within the $${intent.priceCeiling} price ceiling.`);
  if (intent.comparisonIntent && intent.desiredSupport === "higher" && product.collection !== intent.referenceCollection && supportIndex(product.support) >= 1) {
    explanation.push(`More supportive than ${intent.referenceCollection}, with ${product.support.toLowerCase()} support.`);
  }
  if (intent.giftIntent && (product.category === "Accessories" || product.sizeAvailability.includes("One Size"))) {
    explanation.push("Lower gift risk because sizing is flexible.");
  }
  if (parts.productQuality >= 0.75) explanation.push(`High guest signal: ${product.rating.toFixed(1)} rating across ${product.reviewCount.toLocaleString()} reviews.`);
  if (parts.availability >= 0.75) explanation.push("Good inventory and size availability.");
  appliedRules.forEach((rule) => explanation.push(`Merch rule applied: ${rule}.`));
  blockedRules.forEach((rule) => explanation.push(`Guardrail blocked merch rule: ${rule}.`));
  if (parts.guardrailPenalty > 0.18) explanation.push("Relevance guardrail reduced score for mismatched query constraints.");
  if (!explanation.length) explanation.push("Balanced match across query terms, product attributes, and availability.");
  return explanation.slice(0, 5);
}

export function rankProducts(products: Product[], query: string, options: RankingOptions = {}): RankedProduct[] {
  const intent = options.intent ?? parseIntent(query);
  const guestProfile = options.guestProfile ?? defaultGuestProfile;
  const merchRules = options.merchRules ?? [];
  const guardrailsEnabled = options.guardrailsEnabled ?? true;
  const weights = resolveRankingWeights(options.weights);
  const sessionProducts = options.sessionProductIds?.length
    ? products.filter((product) => options.sessionProductIds?.includes(product.id))
    : [];

  const ranked = products
    .map((product) => {
      const lexical = lexicalRelevance(product, intent);
      const semantic = semanticRelevance(product, intent);
      const attribute = attributeMatch(product, intent);
      const intentScore = intentMatch(product, intent);
      const quality = qualityScore(product);
      const availability = availabilityScore(product);
      const personalization = personalizationScore(product, guestProfile, sessionProducts);
      const relevanceGuardrail = querySpecificityPenalty(product, intent);
      const baseRelevance = clamp(0.38 * lexical + 0.28 * semantic + 0.34 * attribute);
      const merch = evaluateMerchRules({
        product,
        rules: merchRules,
        relevanceScore: baseRelevance,
        guardrailsEnabled,
        now: options.now
      });
      const guardrailPenalty = roundScore(merch.penalty + relevanceGuardrail.penalty);
      const finalScore = roundScore(
        clamp(
          weights.lexicalRelevance * lexical +
            weights.semanticRelevance * semantic +
            weights.attributeMatch * attribute +
            weights.intentMatch * intentScore +
            weights.productQuality * quality +
            weights.availability * availability +
            weights.personalization * personalization +
            weights.merchElevation * merch.merchElevation -
            guardrailPenalty
        )
      );

      const withoutExplanation = {
        lexicalRelevance: lexical,
        semanticRelevance: semantic,
        attributeMatch: attribute,
        intentMatch: intentScore,
        productQuality: quality,
        availability,
        personalization,
        merchElevation: merch.merchElevation,
        guardrailPenalty
      };

      return {
        product,
        rank: 0,
        breakdown: {
          ...withoutExplanation,
          finalScore,
          appliedMerchRules: merch.appliedRules,
          blockedMerchRules: merch.blockedRules,
          explanation: buildExplanation(product, intent, withoutExplanation, merch.appliedRules, merch.blockedRules)
        }
      };
    })
    .sort((a, b) => b.breakdown.finalScore - a.breakdown.finalScore || b.product.rating - a.product.rating)
    .map((item, index) => ({ ...item, rank: index + 1 }));

  if (!options.diversityEnabled) return ranked;
  return diversifyRankedProducts(ranked, {
    lambda: options.diversityLambda ?? 0.88,
    window: options.diversityWindow ?? 24
  });
}

export function diversifyRankedProducts(
  ranked: RankedProduct[],
  { lambda = 0.88, window = 24 }: { lambda?: number; window?: number } = {}
): RankedProduct[] {
  const candidateWindow = ranked.slice(0, Math.max(1, window));
  const remainder = ranked.slice(candidateWindow.length);
  const selected: RankedProduct[] = [];
  const remaining = [...candidateWindow];
  const relevanceWeight = clamp(lambda, 0, 1);

  while (remaining.length) {
    const next = remaining
      .map((item) => {
        const similarityPenalty = selected.length
          ? Math.max(...selected.map((selectedItem) => productSimilarity(item.product, selectedItem.product)))
          : 0;
        return {
          item,
          mmrScore: relevanceWeight * item.breakdown.finalScore - (1 - relevanceWeight) * similarityPenalty
        };
      })
      .sort((a, b) => b.mmrScore - a.mmrScore || b.item.breakdown.finalScore - a.item.breakdown.finalScore)[0]?.item;

    if (!next) break;
    selected.push(next);
    remaining.splice(
      remaining.findIndex((item) => item.product.id === next.product.id),
      1
    );
  }

  return [...selected, ...remainder].map((item, index) => ({ ...item, rank: index + 1 }));
}
