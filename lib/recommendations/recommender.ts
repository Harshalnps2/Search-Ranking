import type { Product } from "@/data/products";
import type { GuestProfile } from "@/data/guestProfiles";
import type { QueryIntent } from "@/lib/search/intent";
import { defaultGuestProfile } from "@/data/guestProfiles";
import { products as defaultProducts } from "@/data/products";
import { parseIntent } from "@/lib/search/intent";
import { clamp, overlapScore, priceProximity, roundScore } from "@/lib/utils/score";
import { activityCopy, alternativeCopy, completeLookCopy, giftCopy, similarCopy } from "./explanations";
import { cooccurrenceEvidence, cooccurrenceScore } from "./cooccurrence";
import { colorCompatibility, productSimilarity } from "./similarity";

export type Recommendation = {
  product: Product;
  score: number;
  why: string;
};

export type RecommendationModule = {
  id: "similar" | "complete-look" | "best-activity" | "gift" | "alternative";
  title: string;
  description: string;
  items: Recommendation[];
};

const complementaryCategories: Record<string, string[]> = {
  Bottoms: ["Tops", "Bras", "Outerwear", "Accessories"],
  Tops: ["Bottoms", "Outerwear", "Accessories"],
  Bras: ["Bottoms", "Outerwear", "Accessories"],
  Outerwear: ["Bottoms", "Tops", "Accessories"],
  Accessories: ["Bottoms", "Tops", "Outerwear"]
};

function availableBoost(product: Product) {
  return product.inventoryStatus === "High" ? 0.12 : product.inventoryStatus === "Medium" ? 0.06 : 0;
}

export function getSimilarProducts(base: Product, catalog: Product[] = defaultProducts, limit = 6): Recommendation[] {
  return catalog
    .filter((product) => product.id !== base.id)
    .map((product) => ({
      product,
      score: roundScore(productSimilarity(base, product)),
      why: similarCopy(base, product)
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function getCompleteTheLook(base: Product, catalog: Product[] = defaultProducts, limit = 6): Recommendation[] {
  const categories = complementaryCategories[base.category] ?? ["Accessories", "Tops", "Bottoms"];
  return catalog
    .filter((product) => product.id !== base.id && categories.includes(product.category))
    .map((product) => {
      const activity = overlapScore(base.activity, product.activity);
      const coView = cooccurrenceScore(base.id, product.id);
      const score = clamp(
        0.28 * activity +
          0.22 * coView +
          0.16 * colorCompatibility(base, product) +
          0.12 * (product.campaignPriority / 5) +
          0.1 * (product.marginPriority / 5) +
          availableBoost(product) +
          (product.collection === base.collection ? 0.08 : 0)
      );
      const evidence = cooccurrenceEvidence(base.id, product.id);
      return {
        product,
        score: roundScore(score),
        why: evidence ?? completeLookCopy(base, product)
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function getBestForActivity(intent: QueryIntent, profile: GuestProfile = defaultGuestProfile, catalog: Product[] = defaultProducts, limit = 6): Recommendation[] {
  const activities = intent.activity?.length ? intent.activity : profile.preferredActivities;
  return catalog
    .map((product) => {
      const activityScore = overlapScore(product.activity, activities);
      const featureScore = overlapScore([...product.tags, ...product.feel], [...(intent.featureIntent ?? []), ...profile.featurePreferences]);
      const supportFit = activities.includes("Running") || activities.includes("Training") ? (product.support === "Low" ? 0.1 : 0.22) : 0.16;
      const score = clamp(activityScore * 0.45 + featureScore * 0.18 + supportFit + product.rating / 5 * 0.1 + availableBoost(product));
      return {
        product,
        score: roundScore(score),
        why: activityCopy(product, activities[0] ?? product.activity[0])
      };
    })
    .filter((item) => item.score > 0.35)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function getGiftRecommendations(intent: QueryIntent, catalog: Product[] = defaultProducts, limit = 6): Recommendation[] {
  const priceCeiling = intent.priceCeiling ?? 100;
  const activities = intent.activity ?? [];
  return catalog
    .map((product) => {
      const sizeFlex = product.category === "Accessories" || product.sizeAvailability.includes("One Size") ? 0.3 : 0;
      const budget = product.price <= priceCeiling ? 0.25 : product.price <= priceCeiling * 1.15 ? 0.08 : -0.18;
      const activity = activities.length ? overlapScore(product.activity, activities) * 0.16 : 0.08;
      const score = clamp(sizeFlex + budget + activity + product.rating / 5 * 0.14 + availableBoost(product) + product.campaignPriority / 5 * 0.08);
      return {
        product,
        score: roundScore(score),
        why: giftCopy(product)
      };
    })
    .filter((item) => item.score > 0.35)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function getAlternativeRecommendations(base: Product, intent: QueryIntent, catalog: Product[] = defaultProducts, limit = 6): Recommendation[] {
  return catalog
    .filter((product) => product.id !== base.id && product.collection !== base.collection)
    .map((product) => {
      const typeFit = product.category === base.category || product.type === base.type ? 0.22 : 0;
      const activity = overlapScore(base.activity, product.activity) * 0.18;
      const supportDelta = intent.desiredSupport === "higher" && product.support !== "Low" ? 0.28 : 0;
      const compressionDelta = intent.desiredCompression === "higher" && ["Medium", "High"].includes(product.compression) ? 0.18 : 0;
      const softContinuity = overlapScore(base.feel, product.feel) * 0.1;
      const score = clamp(typeFit + activity + supportDelta + compressionDelta + softContinuity + priceProximity(base.price, product.price) * 0.1 + availableBoost(product));
      return {
        product,
        score: roundScore(score),
        why: alternativeCopy(base, product)
      };
    })
    .filter((item) => item.score > 0.28)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function getRecommendationModules({
  product,
  query = "",
  profile = defaultGuestProfile,
  catalog = defaultProducts
}: {
  product: Product;
  query?: string;
  profile?: GuestProfile;
  catalog?: Product[];
}): RecommendationModule[] {
  const intent = parseIntent(query);
  const modules: RecommendationModule[] = [
    {
      id: "similar",
      title: "Similar Products",
      description: "Product-to-product similarity from category, activity, feel, support, price, and availability.",
      items: getSimilarProducts(product, catalog)
    },
    {
      id: "complete-look",
      title: "Complete the Look",
      description: "Cross-category outfit builder using activity, color compatibility, inventory, and a synthetic co-view matrix.",
      items: getCompleteTheLook(product, catalog)
    },
    {
      id: "best-activity",
      title: `Best for ${intent.activity?.[0] ?? product.activity[0]}`,
      description: "Activity-led recommendations from product attributes, support, ratings, and inventory.",
      items: getBestForActivity(intent, profile, catalog)
    }
  ];

  if (intent.giftIntent || profile.id === "gift-shopper") {
    modules.push({
      id: "gift",
      title: "Gift Recommendations",
      description: "Low-risk gifts using budget, size flexibility, ratings, and inventory.",
      items: getGiftRecommendations(intent, catalog)
    });
  }

  if (intent.comparisonIntent || intent.referenceCollection) {
    modules.push({
      id: "alternative",
      title: "Alternative Recommendation",
      description: "Tradeoff-aware alternatives for comparison searches.",
      items: getAlternativeRecommendations(product, intent, catalog)
    });
  }

  return modules;
}
