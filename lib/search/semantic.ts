import type { Product } from "@/data/products";
import type { QueryIntent } from "./intent";
import { clamp, roundScore } from "@/lib/utils/score";

export const attributeVectorDimensions = [
  "studio",
  "run",
  "train",
  "workTravel",
  "soft",
  "coolWicking",
  "supportCompression",
  "storage",
  "giftEase",
  "warmLayer",
  "value"
] as const;

export type AttributeVectorDimension = (typeof attributeVectorDimensions)[number];
export type AttributeVector = Record<AttributeVectorDimension, number>;

const zeroVector = (): AttributeVector =>
  Object.fromEntries(attributeVectorDimensions.map((dimension) => [dimension, 0])) as AttributeVector;

function add(vector: AttributeVector, dimension: AttributeVectorDimension, value: number) {
  vector[dimension] = clamp(vector[dimension] + value, 0, 1);
}

function hasAny(source: string[], values: string[]) {
  const normalized = source.map((item) => item.toLowerCase());
  return values.some((value) => normalized.some((item) => item.includes(value)));
}

export function productAttributeVector(product: Product): AttributeVector {
  const vector = zeroVector();
  const searchable = [
    product.category,
    product.type,
    product.collection ?? "",
    product.fit,
    product.launchStatus,
    ...product.activity,
    ...product.fabric,
    ...product.feel,
    ...product.tags,
    product.description
  ];

  if (hasAny(searchable, ["yoga", "studio", "pilates", "nulu", "align"])) add(vector, "studio", 0.95);
  if (hasAny(searchable, ["running", "run", "runner", "trail", "reflective"])) add(vector, "run", 0.95);
  if (hasAny(searchable, ["training", "train", "hiit", "strength", "workout"])) add(vector, "train", 0.95);
  if (hasAny(searchable, ["work", "travel", "commute", "office", "polished", "wrinkle"])) add(vector, "workTravel", 0.95);
  if (hasAny(searchable, ["soft", "buttery", "nulu", "cozy", "smooth"])) add(vector, "soft", 0.85);
  if (hasAny(searchable, ["cool", "breathable", "sweat", "wicking", "lightweight", "mesh"])) add(vector, "coolWicking", 0.9);
  if (["Medium", "High"].includes(product.support)) add(vector, "supportCompression", product.support === "High" ? 0.85 : 0.55);
  if (["Medium", "High"].includes(product.compression)) add(vector, "supportCompression", product.compression === "High" ? 0.75 : 0.45);
  if (hasAny(searchable, ["pocket", "storage", "bag", "tote", "belt bag", "bottle"])) add(vector, "storage", 0.9);
  if (product.category === "Accessories" || product.sizeAvailability.includes("One Size") || hasAny(searchable, ["gift"])) add(vector, "giftEase", 0.9);
  if (hasAny(searchable, ["hoodie", "jacket", "pullover", "layer", "warm", "fleece"])) add(vector, "warmLayer", 0.85);
  if (product.price <= 100 || product.launchStatus === "Markdown") add(vector, "value", product.launchStatus === "Markdown" ? 0.95 : 0.62);

  return vector;
}

export function queryAttributeVector(intent: QueryIntent): AttributeVector {
  const vector = zeroVector();
  const query = intent.normalizedQuery;
  const featureText = intent.featureIntent?.join(" ") ?? "";

  if (intent.activity?.includes("Yoga") || query.includes("studio") || query.includes("pilates")) add(vector, "studio", 1);
  if (intent.activity?.includes("Running") || query.includes("run")) add(vector, "run", 1);
  if (intent.activity?.includes("Training") || query.includes("workout") || query.includes("gym")) add(vector, "train", 1);
  if (intent.activity?.some((activity) => ["Work", "Travel", "Commute"].includes(activity))) add(vector, "workTravel", 1);
  if (/(soft|buttery|comfortable|nulu)/.test(query) || featureText.includes("soft")) add(vector, "soft", 1);
  if (/(sweat|wicking|breathable|lightweight|hot|cool)/.test(query)) add(vector, "coolWicking", 1);
  if (intent.desiredSupport || intent.desiredCompression || /(support|compression|secure)/.test(query)) add(vector, "supportCompression", 1);
  if (/(pocket|storage|bag|bottle|tote)/.test(query)) add(vector, "storage", 1);
  if (intent.giftIntent) add(vector, "giftEase", 1);
  if (/(hoodie|jacket|layer|warm|pullover)/.test(query) || intent.outfitIntent) add(vector, "warmLayer", 0.65);
  if (intent.saleIntent || Boolean(intent.priceCeiling) || /(under|deal|value|markdown)/.test(query)) add(vector, "value", 1);

  if (!Object.values(vector).some(Boolean)) {
    add(vector, "studio", 0.25);
    add(vector, "run", 0.25);
    add(vector, "train", 0.25);
    add(vector, "soft", 0.25);
  }

  return vector;
}

function cosine(a: AttributeVector, b: AttributeVector) {
  const dot = attributeVectorDimensions.reduce((sum, dimension) => sum + a[dimension] * b[dimension], 0);
  const magA = Math.sqrt(attributeVectorDimensions.reduce((sum, dimension) => sum + a[dimension] * a[dimension], 0));
  const magB = Math.sqrt(attributeVectorDimensions.reduce((sum, dimension) => sum + b[dimension] * b[dimension], 0));
  if (!magA || !magB) return 0;
  return dot / (magA * magB);
}

export function semanticRelevance(product: Product, intent: QueryIntent) {
  return roundScore(clamp(cosine(queryAttributeVector(intent), productAttributeVector(product))));
}
