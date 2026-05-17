"use client";

import { SearchX } from "lucide-react";
import type { RankedProduct } from "@/lib/search/ranking";
import { ProductCard } from "@/components/ProductCard";

export function ProductGrid({
  items,
  query,
  profileId,
  showPersonalization,
  onInspect,
  onProductClick
}: {
  items: RankedProduct[];
  query: string;
  profileId: string;
  showPersonalization?: boolean;
  onInspect: (item: RankedProduct) => void;
  onProductClick: (item: RankedProduct) => void;
}) {
  if (!items.length) {
    return (
      <div className="relative overflow-hidden rounded-lg border border-dashed border-border bg-white p-10 text-center">
        <div className="absolute inset-0 surface-grid opacity-45" />
        <div className="relative mx-auto grid h-14 w-14 place-items-center rounded-md bg-muted text-primary">
          <SearchX className="h-7 w-7" aria-hidden="true" />
        </div>
        <h3 className="relative mt-4 text-lg font-semibold">No matching products in this demo catalog</h3>
        <p className="relative mt-2 text-sm text-muted-foreground">Try removing a filter or using one of the example queries.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
      {items.map((item) => (
        <ProductCard
          key={item.product.id}
          item={item}
          query={query}
          profileId={profileId}
          showPersonalization={showPersonalization}
          onInspect={onInspect}
          onProductClick={onProductClick}
        />
      ))}
    </div>
  );
}
