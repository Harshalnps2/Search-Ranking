"use client";

import Link from "next/link";
import { ArrowUpRight, Eye, Star } from "lucide-react";
import type { RankedProduct } from "@/lib/search/ranking";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils/cn";

const colorMap: Record<string, string> = {
  Black: "bg-neutral-950",
  White: "bg-stone-100",
  Blue: "bg-blue-600",
  Grey: "bg-slate-500",
  Pink: "bg-pink-400",
  Red: "bg-red-500",
  Green: "bg-emerald-600",
  Brown: "bg-amber-900"
};

function inventoryTone(status: string) {
  if (status === "High") return "success";
  if (status === "Medium") return "warning";
  if (status === "Low") return "danger";
  return "muted";
}

export function ProductCard({
  item,
  query,
  profileId,
  showPersonalization = false,
  onInspect,
  onProductClick
}: {
  item: RankedProduct;
  query: string;
  profileId: string;
  showPersonalization?: boolean;
  onInspect: (item: RankedProduct) => void;
  onProductClick: (item: RankedProduct) => void;
}) {
  const { product, breakdown } = item;
  const productUrl = `/product/${product.id}?query=${encodeURIComponent(query)}&profile=${encodeURIComponent(profileId)}`;

  return (
    <Card className="group flex min-h-[430px] flex-col overflow-hidden transition hover:-translate-y-0.5 hover:border-primary/30">
      <div className="relative h-44 overflow-hidden bg-[#f7f4ef]">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="absolute inset-0 h-full w-full object-contain p-2 transition duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <>
            <div className="absolute inset-0 surface-grid" />
            <div className={cn("absolute inset-x-8 top-8 h-28 rounded-md", colorMap[product.colorFamily] ?? "bg-stone-300")} />
          </>
        )}
        <div className="absolute left-4 top-4 flex gap-2">
          <Badge tone={product.launchStatus === "Markdown" ? "danger" : product.launchStatus === "Core" ? "muted" : "accent"}>
            {product.launchStatus}
          </Badge>
          <Badge tone={inventoryTone(product.inventoryStatus)}>{product.inventoryStatus}</Badge>
        </div>
        <div className="absolute bottom-4 right-4 rounded-md bg-white/92 px-3 py-2 text-sm font-bold text-foreground shadow">
          {(breakdown.finalScore * 100).toFixed(0)}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{product.collection ?? product.category}</p>
            <h3 className="mt-1 text-base font-semibold tracking-normal">{product.name}</h3>
          </div>
          <p className="shrink-0 text-base font-semibold">${product.price}</p>
        </div>
        <div className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
          <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
          {product.rating.toFixed(1)} · {product.reviewCount.toLocaleString()}
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {[product.type, product.activity[0], product.color, ...product.tags.slice(0, 2)].map((tag) => (
            <Badge key={tag} tone="muted">
              {tag}
            </Badge>
          ))}
        </div>
        {showPersonalization && (
          <div className="mt-3 rounded-md border border-border bg-muted/40 p-3">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <span>Personalization</span>
              <span>{(breakdown.personalization * 100).toFixed(0)}</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
              <div className="h-full bg-accent" style={{ width: `${Math.min(100, breakdown.personalization * 100)}%` }} />
            </div>
          </div>
        )}
        <ul className="mt-4 flex-1 space-y-2 text-sm text-muted-foreground">
          {breakdown.explanation.slice(0, 2).map((reason) => (
            <li key={reason} className="leading-5">
              {reason}
            </li>
          ))}
        </ul>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button type="button" variant="outline" onClick={() => onInspect(item)}>
            <Eye className="h-4 w-4" aria-hidden="true" />
            Explain
          </Button>
          <Button asChild>
            <Link href={productUrl} onClick={() => onProductClick(item)}>
              View
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </Card>
  );
}
