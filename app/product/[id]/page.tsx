import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, PackageCheck, Ruler, ShieldCheck, ShoppingBag, Star } from "lucide-react";
import { products, productById } from "@/data/products";
import { guestProfiles } from "@/data/guestProfiles";
import { defaultMerchRules } from "@/data/merchRules";
import { parseIntent } from "@/lib/search/intent";
import { rankProducts } from "@/lib/search/ranking";
import { getRecommendationModules } from "@/lib/recommendations/recommender";
import { RecommendationCarousel } from "@/components/RecommendationCarousel";
import { DataDisclaimer } from "@/components/DataDisclaimer";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

type ProductPageProps = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ query?: string; profile?: string }>;
};

export function generateStaticParams() {
  return products.map((product) => ({ id: product.id }));
}

export default async function ProductPage({ params, searchParams }: ProductPageProps) {
  const { id } = await params;
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const product = productById.get(id);
  if (!product) notFound();

  const query = resolvedSearchParams.query ?? `${product.type} for ${product.activity[0]}`;
  const profile = guestProfiles.find((item) => item.id === resolvedSearchParams.profile) ?? guestProfiles[0];
  const intent = parseIntent(query);
  const rankedItem = rankProducts(products, query, {
    intent,
    guestProfile: profile,
    merchRules: defaultMerchRules,
    guardrailsEnabled: true
  }).find((item) => item.product.id === product.id);
  const modules = getRecommendationModules({ product, query, profile, catalog: products });
  const colorVariants = products.filter((item) => item.id !== product.id && item.name === product.name).slice(0, 8);
  const completeLookItems = modules.find((module) => module.id === "complete-look")?.items.slice(0, 2) ?? [];
  const bundlePrice = completeLookItems.reduce((sum, item) => sum + item.product.price, product.price);
  const reviewSnippets = [
    {
      title: "Fit matched expectation",
      body: `${product.fit} fit felt true to size, with ${product.feel[0] ?? "comfortable"} handfeel across the session.`
    },
    {
      title: "Used for the right activity",
      body: `Best feedback came from guests using it for ${product.activity.slice(0, 2).join(" and ").toLowerCase()}.`
    }
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to search
      </Link>

      <section className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="overflow-hidden rounded-lg border border-border bg-white shadow-soft">
          <div className="relative h-[480px] bg-[#f7f4ef]">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className="absolute inset-0 h-full w-full object-contain p-6"
              />
            ) : (
              <>
                <div className="absolute inset-0 surface-grid" />
                <div className="absolute inset-x-12 top-20 h-72 rounded-md bg-primary/80" />
              </>
            )}
            <div className="absolute left-6 top-6 flex gap-2">
              <Badge tone="accent">{product.launchStatus}</Badge>
              <Badge tone={product.inventoryStatus === "High" ? "success" : product.inventoryStatus === "Medium" ? "warning" : "danger"}>
                {product.inventoryStatus}
              </Badge>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">{product.collection ?? product.category}</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-normal">{product.name}</h1>
            <p className="mt-3 max-w-2xl text-muted-foreground">{product.description}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-2xl font-semibold">${product.price}</span>
            <span className="flex items-center gap-1 text-sm text-muted-foreground">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
              {product.rating.toFixed(1)} · {product.reviewCount.toLocaleString()} reviews
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {[product.gender, product.category, product.type, product.color, product.support, product.compression, ...product.activity].map((tag) => (
              <Badge key={tag} tone="muted">
                {tag}
              </Badge>
            ))}
          </div>
          <DataDisclaimer />

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShoppingBag className="h-4 w-4 text-accent" aria-hidden="true" />
                Size, color, and availability
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold">Color</p>
                  <p className="text-sm text-muted-foreground">{product.color}</p>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {[product, ...colorVariants].map((variant) => (
                    <Link
                      key={variant.id}
                      href={`/product/${variant.id}?query=${encodeURIComponent(query)}&profile=${encodeURIComponent(profile.id)}`}
                      className={`grid h-9 min-w-9 place-items-center rounded-md border px-2 text-xs font-semibold ${
                        variant.id === product.id ? "border-primary text-primary" : "border-border text-muted-foreground"
                      }`}
                    >
                      {variant.colorFamily}
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold">Size</p>
                <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-6">
                  {product.sizeAvailability.map((size) => (
                    <button key={size} type="button" className="h-10 rounded-md border border-border bg-white text-sm font-semibold">
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <Metric label="Stock" value={product.inventoryStatus} />
                <Metric label="Availability score" value={rankedItem ? (rankedItem.breakdown.availability * 100).toFixed(0) : "N/A"} />
                <Metric label="Support" value={product.support} />
              </div>
            </CardContent>
          </Card>

          {rankedItem && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <ShieldCheck className="h-4 w-4 text-accent" aria-hidden="true" />
                  Why this was recommended
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <Metric label="Final" value={(rankedItem.breakdown.finalScore * 100).toFixed(0)} />
                  <Metric label="Attributes" value={(rankedItem.breakdown.attributeMatch * 100).toFixed(0)} />
                  <Metric label="Intent" value={(rankedItem.breakdown.intentMatch * 100).toFixed(0)} />
                  <Metric label="Merch" value={rankedItem.breakdown.merchElevation.toFixed(2)} />
                </div>
                <ScoreBars item={rankedItem} />
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {rankedItem.breakdown.explanation.map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Ruler className="h-4 w-4 text-accent" aria-hidden="true" />
                Size and fit guidance
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-3">
              <p>
                <span className="block font-semibold text-foreground">Fit</span>
                {product.fit}
              </p>
              <p>
                <span className="block font-semibold text-foreground">Rise/Inseam</span>
                {[product.rise, product.inseam].filter(Boolean).join(" · ") || "See size chart"}
              </p>
              <p>
                <span className="block font-semibold text-foreground">Available sizes</span>
                {product.sizeAvailability.join(", ")}
              </p>
            </CardContent>
          </Card>

          {completeLookItems.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <PackageCheck className="h-4 w-4 text-accent" aria-hidden="true" />
                  Frequently bought together
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[{ product, score: 1 }, ...completeLookItems].map((item) => (
                  <div key={item.product.id} className="flex items-center justify-between gap-3 rounded-md border border-border bg-white p-3 text-sm">
                    <div>
                      <p className="font-semibold">{item.product.name}</p>
                      <p className="text-muted-foreground">{item.product.collection ?? item.product.category}</p>
                    </div>
                    <span className="font-semibold">${item.product.price}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between gap-3 rounded-md bg-muted p-3 text-sm font-semibold">
                  <span>Bundle total</span>
                  <span>${bundlePrice}</span>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CheckCircle2 className="h-4 w-4 text-accent" aria-hidden="true" />
                Synthetic review themes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {reviewSnippets.map((review) => (
                <div key={review.title} className="rounded-md border border-border bg-white p-3">
                  <div className="flex items-center gap-1 text-sm font-semibold">
                    {[0, 1, 2, 3, 4].map((star) => (
                      <Star key={star} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                    ))}
                    <span className="ml-2">{review.title}</span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{review.body}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="mt-10 space-y-8">
        {modules.map((module) => (
          <RecommendationCarousel key={module.id} module={module} />
        ))}
      </section>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-muted/40 p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-semibold">{value}</p>
    </div>
  );
}

function ScoreBars({ item }: { item: NonNullable<ReturnType<typeof rankProducts>[number]> }) {
  const signals = [
    ["lexicalRelevance", "Lexical"],
    ["semanticRelevance", "Semantic"],
    ["attributeMatch", "Attributes"],
    ["intentMatch", "Intent"],
    ["productQuality", "Quality"],
    ["availability", "Availability"],
    ["personalization", "Personalization"],
    ["merchElevation", "Merch"],
    ["guardrailPenalty", "Penalty"]
  ] as const;

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {signals.map(([key, label]) => {
        const value = item.breakdown[key];
        return (
          <div key={key} className="space-y-1">
            <div className="flex justify-between text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <span>{label}</span>
              <span>{value.toFixed(2)}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className={key === "guardrailPenalty" ? "h-full bg-destructive" : "h-full bg-primary"}
                style={{ width: `${Math.min(100, Math.max(0, value * 100))}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
