"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { products } from "@/data/products";
import { guestProfiles } from "@/data/guestProfiles";
import { parseIntent } from "@/lib/search/intent";
import { rankProducts, type RankedProduct } from "@/lib/search/ranking";
import { ProductGrid } from "@/components/ProductGrid";
import { RankingExplanation } from "@/components/RankingExplanation";
import { DataDisclaimer } from "@/components/DataDisclaimer";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

const activityOptions = [
  { id: "yoga", label: "Yoga / Studio", query: "leggings for hot yoga", profileId: "new-yoga-guest" },
  { id: "running", label: "Running", query: "running gear", profileId: "runner" },
  { id: "training", label: "Training", query: "training tight", profileId: "runner" },
  { id: "work", label: "Work / Travel", query: "travel pants for work", profileId: "work-travel" },
  { id: "gift", label: "Gift", query: "gift for runner", profileId: "gift-shopper" }
];

const feelOptions = [
  { id: "soft", label: "Buttery soft", phrase: "soft" },
  { id: "lightweight", label: "Lightweight", phrase: "lightweight breathable" },
  { id: "supportive", label: "Supportive", phrase: "supportive compressive" },
  { id: "polished", label: "Polished", phrase: "polished wrinkle-resistant" }
];

const priorityOptions = [
  { id: "pockets", label: "Pockets", phrase: "with pockets" },
  { id: "sweat", label: "Sweat-wicking", phrase: "sweat-wicking" },
  { id: "trend", label: "Trending color", phrase: "in trending color" },
  { id: "gift-risk", label: "Low gift risk", phrase: "easy gift one size" }
];

const priceOptions = [
  { id: "75", label: "Under $75", phrase: "under $75" },
  { id: "100", label: "Under $100", phrase: "under $100" },
  { id: "150", label: "Under $150", phrase: "under $150" },
  { id: "open", label: "No limit", phrase: "" }
];

function buildStylistQuery(activityId: string, feelId: string, priorityId: string, priceId: string) {
  const activity = activityOptions.find((item) => item.id === activityId) ?? activityOptions[0];
  const feel = feelOptions.find((item) => item.id === feelId) ?? feelOptions[0];
  const priority = priorityOptions.find((item) => item.id === priorityId) ?? priorityOptions[0];
  const price = priceOptions.find((item) => item.id === priceId) ?? priceOptions[1];
  return [feel.phrase, activity.query, priority.phrase, price.phrase].filter(Boolean).join(" ");
}

export function StylistExperience() {
  const [activityId, setActivityId] = useState("yoga");
  const [feelId, setFeelId] = useState("soft");
  const [priorityId, setPriorityId] = useState("pockets");
  const [priceId, setPriceId] = useState("100");
  const [selectedId, setSelectedId] = useState<string>();
  const query = buildStylistQuery(activityId, feelId, priorityId, priceId);
  const activity = activityOptions.find((item) => item.id === activityId) ?? activityOptions[0];
  const profile = guestProfiles.find((item) => item.id === activity.profileId) ?? guestProfiles[0];
  const intent = useMemo(() => parseIntent(query), [query]);
  const ranked = useMemo(
    () =>
      rankProducts(products, query, {
        intent,
        guestProfile: profile,
        diversityEnabled: true
      }),
    [query, intent, profile]
  );
  const visible = ranked.slice(0, 9);
  const selected = visible.find((item) => item.product.id === selectedId) ?? visible[0];

  function inspect(item: RankedProduct) {
    setSelectedId(item.product.id);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="grid gap-6 lg:grid-cols-[1fr_0.85fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">Guided Stylist</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-normal">A structured path into the same ranking engine.</h1>
          <p className="mt-4 max-w-3xl text-muted-foreground">
            This four-step quiz converts shopper preferences into a natural-language query, then sends it through the exact same parser, ranker, and MMR diversity layer as search.
          </p>
        </div>
        <DataDisclaimer />
      </section>

      <section className="mt-8 grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <QuizStep title="1. Activity" options={activityOptions} value={activityId} onChange={setActivityId} />
          <QuizStep title="2. Fit feel" options={feelOptions} value={feelId} onChange={setFeelId} />
          <QuizStep title="3. Priority" options={priorityOptions} value={priorityId} onChange={setPriorityId} />
          <QuizStep title="4. Price" options={priceOptions} value={priceId} onChange={setPriceId} />
        </div>

        <div className="min-w-0 space-y-5">
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-sm font-semibold">Constructed query</p>
                  <p className="mt-1 text-xl font-semibold tracking-normal">{query}</p>
                </div>
                <Button asChild variant="outline">
                  <Link href={`/?q=${encodeURIComponent(query)}&profile=${encodeURIComponent(profile.id)}`}>
                    Open in search
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge tone="accent">{profile.name}</Badge>
                {intent.attributes.slice(0, 8).map((attribute) => (
                  <Badge key={attribute} tone="muted">
                    {attribute}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <ProductGrid
            items={visible}
            query={query}
            profileId={profile.id}
            onInspect={inspect}
            onProductClick={inspect}
          />
        </div>

        <RankingExplanation item={selected} />
      </section>
    </div>
  );
}

function QuizStep({
  title,
  options,
  value,
  onChange
}: {
  title: string;
  options: Array<{ id: string; label: string }>;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="h-4 w-4 text-accent" aria-hidden="true" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-2">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
            className={`flex min-h-11 items-center justify-between gap-3 rounded-md border px-3 text-left text-sm font-semibold transition ${
              value === option.id ? "border-primary bg-primary/5 text-primary" : "border-border bg-white text-foreground hover:border-primary/40"
            }`}
          >
            {option.label}
            {value === option.id ? <Check className="h-4 w-4" aria-hidden="true" /> : null}
          </button>
        ))}
      </CardContent>
    </Card>
  );
}
