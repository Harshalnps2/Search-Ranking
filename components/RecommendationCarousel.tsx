import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { RecommendationModule } from "@/lib/recommendations/recommender";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

export function RecommendationCarousel({ module }: { module: RecommendationModule }) {
  if (!module.items.length) return null;

  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-xl font-semibold tracking-normal">{module.title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{module.description}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {module.items.slice(0, 6).map((item) => (
          <Card key={item.product.id} className="overflow-hidden">
            <div className="h-2 bg-primary" style={{ opacity: Math.max(0.25, item.score) }} />
            <div className="relative h-32 bg-[#f7f4ef]">
              {item.product.image ? (
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="absolute inset-0 h-full w-full object-contain p-2"
                  loading="lazy"
                />
              ) : null}
            </div>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {item.product.collection ?? item.product.category}
                  </p>
                  <CardTitle className="text-base">{item.product.name}</CardTitle>
                </div>
                <Badge tone="accent">{(item.score * 100).toFixed(0)}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">{item.why}</p>
              <div className="flex flex-wrap gap-1.5">
                {[item.product.type, item.product.activity[0], item.product.colorFamily].map((tag) => (
                  <Badge key={tag} tone="muted">
                    {tag}
                  </Badge>
                ))}
              </div>
              <Link
                className="inline-flex items-center gap-1 text-sm font-semibold text-primary"
                href={`/product/${item.product.id}`}
              >
                View product
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
