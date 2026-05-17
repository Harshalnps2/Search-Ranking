import { evaluationQueries, type EvaluationQuery } from "@/data/evaluationJudgments";
import { defaultGuestProfile, guestProfiles } from "@/data/guestProfiles";
import { products, type Product } from "@/data/products";
import { parseIntent } from "@/lib/search/intent";
import { rankProducts } from "@/lib/search/ranking";
import { roundScore } from "@/lib/utils/score";

export type AuditDimension = "gender" | "category" | "priceBand";

export type DistributionRow = {
  value: string;
  catalogCount: number;
  surfacedCount: number;
  catalogShare: number;
  surfacedShare: number;
  delta: number;
};

export type DimensionAudit = {
  dimension: AuditDimension;
  label: string;
  gini: number;
  coverage: number;
  rows: DistributionRow[];
};

export type ProductConcentrationRow = {
  productId: string;
  name: string;
  category: string;
  exposureCount: number;
  share: number;
};

export type CatalogBiasAudit = {
  topK: number;
  queryCount: number;
  totalSurfaced: number;
  dimensions: DimensionAudit[];
  concentration: ProductConcentrationRow[];
  watchouts: string[];
};

function profileFor(query: EvaluationQuery) {
  return guestProfiles.find((profile) => profile.id === query.profileId) ?? defaultGuestProfile;
}

function priceBand(price: number) {
  if (price < 50) return "Under $50";
  if (price < 100) return "$50-$99";
  if (price < 150) return "$100-$149";
  return "$150+";
}

function valueFor(product: Product, dimension: AuditDimension) {
  if (dimension === "gender") return product.gender;
  if (dimension === "category") return product.category;
  return priceBand(product.price);
}

function countBy<T>(items: T[], getValue: (item: T) => string) {
  return items.reduce<Map<string, number>>((map, item) => {
    const value = getValue(item);
    map.set(value, (map.get(value) ?? 0) + 1);
    return map;
  }, new Map());
}

function gini(values: number[]) {
  const sorted = values.filter((value) => value >= 0).sort((a, b) => a - b);
  const total = sorted.reduce((sum, value) => sum + value, 0);
  if (!sorted.length || total === 0) return 0;
  const weighted = sorted.reduce((sum, value, index) => sum + (index + 1) * value, 0);
  return roundScore((2 * weighted) / (sorted.length * total) - (sorted.length + 1) / sorted.length);
}

function surfacedProducts(topK: number) {
  return evaluationQueries.flatMap((query) => {
    const intent = parseIntent(query.query);
    return rankProducts(products, query.query, {
      intent,
      guestProfile: profileFor(query),
      diversityEnabled: true
    })
      .slice(0, topK)
      .map((item) => item.product);
  });
}

function auditDimension(dimension: AuditDimension, surfaced: Product[]): DimensionAudit {
  const catalogCounts = countBy(products, (product) => valueFor(product, dimension));
  const surfacedCounts = countBy(surfaced, (product) => valueFor(product, dimension));
  const values = Array.from(new Set([...catalogCounts.keys(), ...surfacedCounts.keys()])).sort((a, b) => a.localeCompare(b));
  const catalogTotal = products.length || 1;
  const surfacedTotal = surfaced.length || 1;
  const rows = values.map((value) => {
    const catalogCount = catalogCounts.get(value) ?? 0;
    const surfacedCount = surfacedCounts.get(value) ?? 0;
    const catalogShare = catalogCount / catalogTotal;
    const surfacedShare = surfacedCount / surfacedTotal;

    return {
      value,
      catalogCount,
      surfacedCount,
      catalogShare: roundScore(catalogShare),
      surfacedShare: roundScore(surfacedShare),
      delta: roundScore(surfacedShare - catalogShare)
    };
  });

  return {
    dimension,
    label: dimension === "priceBand" ? "Price band" : dimension[0].toUpperCase() + dimension.slice(1),
    gini: gini(rows.map((row) => row.surfacedCount)),
    coverage: roundScore(rows.filter((row) => row.surfacedCount > 0).length / Math.max(1, rows.length)),
    rows: rows.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
  };
}

function concentrationRows(surfaced: Product[], totalSurfaced: number): ProductConcentrationRow[] {
  const counts = countBy(surfaced, (product) => product.id);
  return Array.from(counts.entries())
    .map(([productId, exposureCount]) => {
      const product = products.find((item) => item.id === productId)!;
      return {
        productId,
        name: product.name,
        category: product.category,
        exposureCount,
        share: roundScore(exposureCount / Math.max(1, totalSurfaced))
      };
    })
    .sort((a, b) => b.exposureCount - a.exposureCount)
    .slice(0, 12);
}

function buildWatchouts(dimensions: DimensionAudit[], concentration: ProductConcentrationRow[]) {
  const watchouts: string[] = [];
  dimensions.forEach((dimension) => {
    const overexposed = dimension.rows.find((row) => row.delta > 0.08);
    const underexposed = dimension.rows.find((row) => row.delta < -0.08);
    if (overexposed) {
      watchouts.push(`${dimension.label}: ${overexposed.value} is over-surfaced by ${Math.round(overexposed.delta * 100)} points.`);
    }
    if (underexposed) {
      watchouts.push(`${dimension.label}: ${underexposed.value} is under-surfaced by ${Math.abs(Math.round(underexposed.delta * 100))} points.`);
    }
  });

  const top = concentration[0];
  if (top && top.share > 0.05) {
    watchouts.push(`${top.name} appears in ${Math.round(top.share * 100)}% of top results, so exposure concentration should be monitored.`);
  }

  return watchouts.slice(0, 6);
}

export function buildCatalogBiasAudit(topK = 5): CatalogBiasAudit {
  const surfaced = surfacedProducts(topK);
  const dimensions = (["gender", "category", "priceBand"] as AuditDimension[]).map((dimension) =>
    auditDimension(dimension, surfaced)
  );
  const concentration = concentrationRows(surfaced, surfaced.length);

  return {
    topK,
    queryCount: evaluationQueries.length,
    totalSurfaced: surfaced.length,
    dimensions,
    concentration,
    watchouts: buildWatchouts(dimensions, concentration)
  };
}
