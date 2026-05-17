"use client";

import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import type { QueryIntent } from "@/lib/search/intent";

export type ProductFilters = {
  category: string;
  activity: string;
  inventory: string;
  maxPrice: number;
  size: string;
  colorFamily: string;
  fit: string;
  rise: string;
  support: string;
  inseam: string;
  fabric: string;
};

export type FacetOption = {
  value: string;
  count: number;
};

export type FacetCounts = Partial<Record<Exclude<keyof ProductFilters, "maxPrice">, FacetOption[]>>;

const facetLabels: Record<Exclude<keyof ProductFilters, "maxPrice">, string> = {
  category: "Category",
  activity: "Activity",
  inventory: "Inventory",
  size: "Size",
  colorFamily: "Color",
  fit: "Fit",
  rise: "Rise",
  support: "Support",
  inseam: "Inseam",
  fabric: "Fabric"
};

export function FilterRail({
  filters,
  onFiltersChange,
  intent,
  facets,
  onReset
}: {
  filters: ProductFilters;
  onFiltersChange: (filters: ProductFilters) => void;
  intent: QueryIntent;
  facets: FacetCounts;
  onReset: () => void;
}) {
  function renderFacet(key: Exclude<keyof ProductFilters, "maxPrice">) {
    const options = facets[key] ?? [];
    return (
      <label className="block space-y-2">
        <span className="text-sm font-semibold">{facetLabels[key]}</span>
        <select
          className="h-10 w-full rounded-md border border-border bg-white px-3 text-sm"
          value={filters[key]}
          onChange={(event) => onFiltersChange({ ...filters, [key]: event.target.value })}
        >
          <option value="All">All</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.value} ({option.count})
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <aside className="space-y-4 xl:sticky xl:top-24">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
            {renderFacet("category")}
            {renderFacet("activity")}
            {renderFacet("size")}
            {renderFacet("colorFamily")}
            {renderFacet("fit")}
            {renderFacet("rise")}
            {renderFacet("support")}
            {renderFacet("inseam")}
            {renderFacet("fabric")}
            {renderFacet("inventory")}
          </div>
          <label className="block space-y-2">
            <span className="flex items-center justify-between text-sm font-semibold">
              Max price
              <span>${filters.maxPrice}</span>
            </span>
            <input
              type="range"
              min="40"
              max="160"
              step="10"
              value={filters.maxPrice}
              onChange={(event) => onFiltersChange({ ...filters, maxPrice: Number(event.target.value) })}
              className="w-full accent-primary"
            />
          </label>
          <Button type="button" variant="outline" className="w-full" onClick={onReset}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset filters
          </Button>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Parsed Intent</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Badge tone="accent">{intent.intentType}</Badge>
            {intent.category && <Badge tone="muted">{intent.category}</Badge>}
            {intent.productType && <Badge tone="muted">{intent.productType}</Badge>}
            {intent.activity?.map((item) => <Badge key={item} tone="muted">{item}</Badge>)}
            {intent.colorFamily && <Badge tone="muted">{intent.colorFamily}</Badge>}
            {intent.priceCeiling && <Badge tone="muted">Under ${intent.priceCeiling}</Badge>}
            {intent.referenceCollection && <Badge tone="muted">Like {intent.referenceCollection}</Badge>}
            {intent.featureIntent?.map((item) => <Badge key={item} tone="muted">{item}</Badge>)}
          </div>
        </CardContent>
      </Card>
    </aside>
  );
}
