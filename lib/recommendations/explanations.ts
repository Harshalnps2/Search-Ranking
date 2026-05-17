import type { Product } from "@/data/products";

export function similarCopy(base: Product, candidate: Product) {
  if (base.collection === candidate.collection) return `Same ${base.collection} family with a comparable intent.`;
  if (base.feel.some((feel) => candidate.feel.includes(feel))) return `Similar ${base.feel.find((feel) => candidate.feel.includes(feel))} feel.`;
  if (base.support !== candidate.support) return `Similar use case with ${candidate.support.toLowerCase()} support.`;
  return `Close match across activity, fabric, price, and availability.`;
}

export function completeLookCopy(base: Product, candidate: Product) {
  if (candidate.category === "Tops") return `Completes the kit with a top for ${base.activity[0].toLowerCase()}.`;
  if (candidate.category === "Outerwear") return `Adds a layer that works with the selected ${base.type.toLowerCase()}.`;
  if (candidate.category === "Accessories") return `Adds a low-friction accessory for the same activity.`;
  if (candidate.category === "Bras") return `Pairs with the selected bottom for studio support.`;
  return `Complements the selected product by activity and color family.`;
}

export function activityCopy(product: Product, activity: string) {
  const feature = product.tags.find((tag) => ["pockets", "breathable", "sweat-wicking", "soft", "lightweight"].includes(tag));
  return `Best match for ${activity.toLowerCase()}${feature ? ` because it is ${feature}` : " because its attributes fit the activity"}.`;
}

export function giftCopy(product: Product) {
  if (product.category === "Accessories") return `Easy gift: size-flexible, highly rated, and $${product.price}.`;
  return `Strong gift option: high rating, broad appeal, and clear use case.`;
}

export function alternativeCopy(base: Product, candidate: Product) {
  if (candidate.support !== base.support) {
    return `${candidate.support} support versus ${base.support.toLowerCase()} support on ${base.collection ?? base.name}.`;
  }
  if (candidate.compression !== base.compression) {
    return `${candidate.compression} compression as an alternative tradeoff.`;
  }
  return `Alternative with similar intent and a different product tradeoff.`;
}
