import { categorySynonyms, collectionSynonyms, colorSynonyms, featureSynonyms, typeSynonyms, activitySynonyms } from "./synonyms";
import { includesAny, normalizeText, unique } from "@/lib/utils/normalize";

export type QueryIntent = {
  rawQuery: string;
  normalizedQuery: string;
  gender?: "Women" | "Men" | "Unisex";
  category?: string;
  productType?: string;
  activity?: string[];
  collection?: string;
  referenceCollection?: string;
  fabricOrFeel?: string[];
  desiredSupport?: "lower" | "medium" | "higher";
  desiredCompression?: "lower" | "medium" | "higher";
  color?: string;
  colorFamily?: string;
  priceCeiling?: number;
  featureIntent?: string[];
  giftIntent: boolean;
  comparisonIntent: boolean;
  outfitIntent: boolean;
  saleIntent: boolean;
  intentType: "search" | "comparison" | "gift" | "outfit" | "sale";
  attributes: string[];
};

function findFirstMatch(source: string, dictionary: Record<string, string[]>) {
  return Object.entries(dictionary).find(([, terms]) => includesAny(source, terms))?.[0];
}

function findAllMatches(source: string, dictionary: Record<string, string[]>) {
  return Object.entries(dictionary)
    .filter(([, terms]) => includesAny(source, terms))
    .map(([key]) => key);
}

function parsePriceCeiling(query: string) {
  const match = query.match(/(?:under|below|less than|max|up to)\s*\$?\s*(\d{2,4})/i) ?? query.match(/\$\s*(\d{2,4})/i);
  return match ? Number(match[1]) : undefined;
}

const typeCategoryMap: Record<string, string> = {
  Bag: "Accessories",
  Hoodie: "Outerwear",
  Jacket: "Outerwear",
  Joggers: "Bottoms",
  Leggings: "Bottoms",
  "Long Sleeve": "Tops",
  Pants: "Bottoms",
  "Short Sleeve": "Tops",
  Shorts: "Bottoms",
  Socks: "Accessories",
  "Sports Bra": "Bras",
  Tank: "Tops",
  "Water Bottle": "Accessories",
  "Yoga Mat": "Accessories"
};

export function parseIntent(query: string): QueryIntent {
  const initialQuery = normalizeText(query || "");
  const normalizedQuery =
    includesAny(initialQuery, ["but more", "more supportive", "more compression"]) && /\bbike\s+align\b/.test(initialQuery)
      ? initialQuery.replace(/\bbike\s+align\b/g, "like align")
      : initialQuery;
  const lower = normalizedQuery;
  const giftIntent = includesAny(lower, featureSynonyms.gift);
  const saleIntent = includesAny(lower, featureSynonyms.sale);
  const outfitIntent = includesAny(lower, ["complete this look", "outfit", "goes with", "match this", "complete the look"]);
  const comparisonIntent = includesAny(lower, ["like", "similar to", "alternative", "instead of", "more than", "but more", "compared to"]);

  let gender: QueryIntent["gender"];
  if (includesAny(lower, ["women", "women's", "womens", "for her"])) gender = "Women";
  if (includesAny(lower, ["men", "men's", "mens", "for him"])) gender = "Men";

  const activity = findAllMatches(lower, activitySynonyms);
  const collection = findFirstMatch(lower, collectionSynonyms);
  const colorFamily = findFirstMatch(lower, colorSynonyms);
  const productType = findFirstMatch(lower, typeSynonyms);
  const category = productType ? typeCategoryMap[productType] ?? findFirstMatch(lower, categorySynonyms) : findFirstMatch(lower, categorySynonyms);
  const featureIntent = findAllMatches(lower, featureSynonyms);

  const attributes = unique([
    ...activity.map((item) => item.toLowerCase()),
    ...featureIntent,
    ...(productType ? [productType.toLowerCase()] : []),
    ...(collection ? [collection.toLowerCase()] : []),
    ...(colorFamily ? [colorFamily.toLowerCase()] : [])
  ]);

  let desiredSupport: QueryIntent["desiredSupport"];
  let desiredCompression: QueryIntent["desiredCompression"];
  if (includesAny(lower, ["more supportive", "higher support", "supportive", "secure"])) desiredSupport = "higher";
  if (includesAny(lower, ["light support", "less support", "low support"])) desiredSupport = "lower";
  if (includesAny(lower, ["compression", "compressive", "more compression"])) desiredCompression = "higher";
  if (includesAny(lower, ["low compression", "less compression"])) desiredCompression = "lower";

  const referenceCollection = comparisonIntent || outfitIntent ? collection : undefined;
  const intentType: QueryIntent["intentType"] = comparisonIntent
    ? "comparison"
    : giftIntent
      ? "gift"
      : outfitIntent
        ? "outfit"
        : saleIntent
          ? "sale"
          : "search";

  const computedCategory =
    outfitIntent
      ? undefined
      : comparisonIntent && collection === "Align" && includesAny(lower, ["pants", "leggings", "tights"])
      ? "pants_or_leggings"
      : category;

  return {
    rawQuery: query,
    normalizedQuery,
    gender,
    category: computedCategory,
    productType: outfitIntent ? undefined : productType,
    activity,
    collection: comparisonIntent || outfitIntent ? undefined : collection,
    referenceCollection,
    fabricOrFeel: featureIntent.filter((feature) => ["soft", "breathable", "lightweight", "sweat-wicking"].includes(feature)),
    desiredSupport,
    desiredCompression,
    color: colorFamily,
    colorFamily,
    priceCeiling: parsePriceCeiling(query),
    featureIntent,
    giftIntent,
    comparisonIntent,
    outfitIntent,
    saleIntent,
    intentType,
    attributes
  };
}
