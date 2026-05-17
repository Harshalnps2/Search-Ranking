"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowDownUp, MousePointerClick, SearchX, Sparkles, UserRound } from "lucide-react";
import { catalogStats, products, type Product } from "@/data/products";
import { defaultMerchRules } from "@/data/merchRules";
import { guestProfiles } from "@/data/guestProfiles";
import type { MockEvent } from "@/data/mockEvents";
import { seedEvents } from "@/data/mockEvents";
import { parseIntent } from "@/lib/search/intent";
import { buildQueryAssistance } from "@/lib/search/queryAssistance";
import { rankProducts, type RankedProduct } from "@/lib/search/ranking";
import { getBestForActivity, getGiftRecommendations } from "@/lib/recommendations/recommender";
import { SearchBar } from "@/components/SearchBar";
import { FilterRail, type FacetCounts, type ProductFilters } from "@/components/FilterRail";
import { ProductGrid } from "@/components/ProductGrid";
import { RankingExplanation } from "@/components/RankingExplanation";
import { RecommendationCarousel } from "@/components/RecommendationCarousel";
import { DataDisclaimer } from "@/components/DataDisclaimer";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";

const defaultQuery = "leggings for hot yoga";

const defaultFilters: ProductFilters = {
  category: "All",
  activity: "All",
  inventory: "All",
  maxPrice: 160,
  size: "All",
  colorFamily: "All",
  fit: "All",
  rise: "All",
  support: "All",
  inseam: "All",
  fabric: "All"
};

type SortMode = "relevance" | "price-asc" | "rating" | "new";
type FacetKey = Exclude<keyof ProductFilters, "maxPrice">;

const facetKeys: FacetKey[] = ["category", "activity", "size", "colorFamily", "fit", "rise", "support", "inseam", "fabric", "inventory"];

function uniqueSorted(values: string[]) {
  return Array.from(new Set(values.filter(Boolean))).sort((a, b) => a.localeCompare(b));
}

function facetValues(key: FacetKey) {
  if (key === "category") return uniqueSorted(products.map((product) => product.category));
  if (key === "activity") return uniqueSorted(products.flatMap((product) => product.activity));
  if (key === "size") return uniqueSorted(products.flatMap((product) => product.sizeAvailability));
  if (key === "colorFamily") return uniqueSorted(products.map((product) => product.colorFamily));
  if (key === "fit") return uniqueSorted(products.map((product) => product.fit));
  if (key === "rise") return uniqueSorted(products.map((product) => product.rise ?? ""));
  if (key === "support") return uniqueSorted(products.map((product) => product.support));
  if (key === "inseam") return uniqueSorted(products.map((product) => product.inseam ?? ""));
  if (key === "fabric") return uniqueSorted(products.flatMap((product) => product.fabric));
  return ["High", "Medium", "Low", "Out of stock"];
}

function productHasFacet(product: Product, key: FacetKey, value: string) {
  if (key === "category") return product.category === value;
  if (key === "activity") return product.activity.includes(value);
  if (key === "size") return product.sizeAvailability.includes(value);
  if (key === "colorFamily") return product.colorFamily === value;
  if (key === "fit") return product.fit === value;
  if (key === "rise") return product.rise === value;
  if (key === "support") return product.support === value;
  if (key === "inseam") return product.inseam === value;
  if (key === "fabric") return product.fabric.includes(value);
  return product.inventoryStatus === value;
}

function productMatchesFilters(product: Product, filters: ProductFilters, omit?: FacetKey) {
  if (omit !== "category" && filters.category !== "All" && product.category !== filters.category) return false;
  if (omit !== "activity" && filters.activity !== "All" && !product.activity.includes(filters.activity)) return false;
  if (omit !== "inventory" && filters.inventory !== "All" && product.inventoryStatus !== filters.inventory) return false;
  if (omit !== "size" && filters.size !== "All" && !product.sizeAvailability.includes(filters.size)) return false;
  if (omit !== "colorFamily" && filters.colorFamily !== "All" && product.colorFamily !== filters.colorFamily) return false;
  if (omit !== "fit" && filters.fit !== "All" && product.fit !== filters.fit) return false;
  if (omit !== "rise" && filters.rise !== "All" && product.rise !== filters.rise) return false;
  if (omit !== "support" && filters.support !== "All" && product.support !== filters.support) return false;
  if (omit !== "inseam" && filters.inseam !== "All" && product.inseam !== filters.inseam) return false;
  if (omit !== "fabric" && filters.fabric !== "All" && !product.fabric.includes(filters.fabric)) return false;
  if (product.price > filters.maxPrice) return false;
  return true;
}

function filterRanked(ranked: RankedProduct[], filters: ProductFilters, omit?: FacetKey) {
  return ranked.filter(({ product }) => productMatchesFilters(product, filters, omit));
}

function buildFacetCounts(ranked: RankedProduct[], filters: ProductFilters): FacetCounts {
  return Object.fromEntries(
    facetKeys.map((key) => {
      const source = filterRanked(ranked, filters, key);
      const options = facetValues(key)
        .map((value) => ({
          value,
          count: source.filter(({ product }) => productHasFacet(product, key, value)).length
        }))
        .filter((option) => option.count > 0);
      return [key, options];
    })
  ) as FacetCounts;
}

function sortResults(results: RankedProduct[], sortMode: SortMode) {
  return [...results].sort((a, b) => {
    if (sortMode === "price-asc") return a.product.price - b.product.price;
    if (sortMode === "rating") return b.product.rating - a.product.rating;
    if (sortMode === "new") {
      return Number(b.product.launchStatus === "New" || b.product.launchStatus === "Trending") - Number(a.product.launchStatus === "New" || a.product.launchStatus === "Trending");
    }
    return a.rank - b.rank;
  });
}

function filtersFromParams(searchParams: { get: (name: string) => string | null }): ProductFilters {
  return {
    ...defaultFilters,
    category: searchParams.get("category") ?? defaultFilters.category,
    activity: searchParams.get("activity") ?? defaultFilters.activity,
    inventory: searchParams.get("inventory") ?? defaultFilters.inventory,
    maxPrice: Number(searchParams.get("maxPrice") ?? defaultFilters.maxPrice),
    size: searchParams.get("size") ?? defaultFilters.size,
    colorFamily: searchParams.get("color") ?? defaultFilters.colorFamily,
    fit: searchParams.get("fit") ?? defaultFilters.fit,
    rise: searchParams.get("rise") ?? defaultFilters.rise,
    support: searchParams.get("support") ?? defaultFilters.support,
    inseam: searchParams.get("inseam") ?? defaultFilters.inseam,
    fabric: searchParams.get("fabric") ?? defaultFilters.fabric
  };
}

function writeFilters(params: URLSearchParams, filters: ProductFilters) {
  facetKeys.forEach((key) => {
    const paramKey = key === "colorFamily" ? "color" : key;
    if (filters[key] !== defaultFilters[key]) params.set(paramKey, filters[key]);
  });
  if (filters.maxPrice !== defaultFilters.maxPrice) params.set("maxPrice", String(filters.maxPrice));
}

function relaxedFilters(filters: ProductFilters): ProductFilters {
  return {
    ...filters,
    inventory: "All",
    size: "All",
    colorFamily: "All",
    fit: "All",
    rise: "All",
    support: "All",
    inseam: "All",
    fabric: "All",
    maxPrice: Math.max(filters.maxPrice, defaultFilters.maxPrice)
  };
}

export function SearchExperience() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);
  const initialQuery = searchParams.get("q") ?? defaultQuery;
  const [query, setQuery] = useState(initialQuery);
  const [submittedQuery, setSubmittedQuery] = useState(initialQuery);
  const [profileId, setProfileId] = useState(searchParams.get("profile") ?? "new-yoga-guest");
  const [filters, setFilters] = useState<ProductFilters>(() => filtersFromParams(searchParams));
  const [sortMode, setSortMode] = useState<SortMode>((searchParams.get("sort") as SortMode) ?? "relevance");
  const [sessionPersonalization, setSessionPersonalization] = useState(searchParams.get("personalized") !== "off");
  const [showPersonalization, setShowPersonalization] = useState(searchParams.get("explain") === "personalization");
  const [sessionProductIds, setSessionProductIds] = useState<string[]>([]);
  const [events, setEvents] = useState<MockEvent[]>(seedEvents);

  const profile = guestProfiles.find((item) => item.id === profileId) ?? guestProfiles[0];
  const intent = useMemo(() => parseIntent(submittedQuery), [submittedQuery]);

  const ranked = useMemo(
    () =>
      rankProducts(products, submittedQuery, {
        intent,
        guestProfile: profile,
        merchRules: defaultMerchRules,
        guardrailsEnabled: true,
        sessionProductIds: sessionPersonalization ? sessionProductIds : [],
        diversityEnabled: true
      }),
    [submittedQuery, intent, profile, sessionPersonalization, sessionProductIds]
  );

  const coldRanked = useMemo(
    () =>
      rankProducts(products, submittedQuery, {
        intent,
        guestProfile: profile,
        merchRules: defaultMerchRules,
        guardrailsEnabled: true,
        sessionProductIds: [],
        diversityEnabled: true
      }),
    [submittedQuery, intent, profile]
  );

  const exactResults = useMemo(() => sortResults(filterRanked(ranked, filters), sortMode), [ranked, filters, sortMode]);
  const relaxedResults = useMemo(() => sortResults(filterRanked(ranked, relaxedFilters(filters)), sortMode), [ranked, filters, sortMode]);
  const visibleResults = exactResults.length ? exactResults : relaxedResults;
  const isRelaxed = exactResults.length === 0 && relaxedResults.length > 0;
  const facets = useMemo(() => buildFacetCounts(ranked, filters), [ranked, filters]);
  const [selectedId, setSelectedId] = useState<string | undefined>(ranked[0]?.product.id);
  const selected = visibleResults.find((item) => item.product.id === selectedId) ?? visibleResults[0];

  const queryAssistance = useMemo(
    () =>
      buildQueryAssistance({
        query: submittedQuery,
        intent,
        exactResultCount: exactResults.length,
        topScore: visibleResults[0]?.breakdown.finalScore
      }),
    [submittedQuery, intent, exactResults.length, visibleResults]
  );

  const recommendationModules = useMemo(() => {
    const best = getBestForActivity(intent, profile, products, 4);
    const gift = getGiftRecommendations(intent, products, 4);
    return [
      {
        id: "best-activity" as const,
        title: intent.giftIntent ? "Giftable activity matches" : `Best for ${intent.activity?.[0] ?? profile.preferredActivities[0]}`,
        description: "Homepage recommendations change with query intent and guest profile.",
        items: intent.giftIntent ? gift : best
      }
    ];
  }, [intent, profile]);

  const warmVsCold = useMemo(() => {
    return ranked.slice(0, 8).map((item) => {
      const coldRank = coldRanked.find((coldItem) => coldItem.product.id === item.product.id)?.rank ?? item.rank;
      return { item, delta: coldRank - item.rank };
    });
  }, [ranked, coldRanked]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (submittedQuery) params.set("q", submittedQuery);
    if (profileId !== "new-yoga-guest") params.set("profile", profileId);
    if (sortMode !== "relevance") params.set("sort", sortMode);
    if (!sessionPersonalization) params.set("personalized", "off");
    if (showPersonalization) params.set("explain", "personalization");
    writeFilters(params, filters);
    router.replace(`/?${params.toString()}`, { scroll: false });
  }, [submittedQuery, profileId, filters, sortMode, sessionPersonalization, showPersonalization, router]);

  useEffect(() => {
    function handleKeydown(event: KeyboardEvent) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      event.preventDefault();
      inputRef.current?.focus();
    }

    window.addEventListener("keydown", handleKeydown);
    return () => window.removeEventListener("keydown", handleKeydown);
  }, []);

  function addEvent(event: Omit<MockEvent, "id" | "timestamp">) {
    setEvents((current) => [
      {
        ...event,
        id: `evt-${Date.now()}`,
        timestamp: new Date().toISOString()
      },
      ...current
    ]);
  }

  function registerSessionSignal(item: RankedProduct) {
    setSessionProductIds((current) => [item.product.id, ...current.filter((id) => id !== item.product.id)].slice(0, 5));
    addEvent({
      type: "product_click",
      label: item.product.name,
      metadata: { rank: item.rank, score: item.breakdown.finalScore, personalized: sessionPersonalization }
    });
  }

  function handleSearch(nextQuery: string) {
    setSubmittedQuery(nextQuery);
    addEvent({
      type: "search",
      label: nextQuery,
      metadata: { profile: profile.name, results: exactResults.length }
    });
  }

  function handleInspect(item: RankedProduct) {
    setSelectedId(item.product.id);
    registerSessionSignal(item);
  }

  function handleProductClick(item: RankedProduct) {
    registerSessionSignal(item);
  }

  function applyCorrectedQuery() {
    if (!queryAssistance.correctedQuery) return;
    setQuery(queryAssistance.correctedQuery);
    handleSearch(queryAssistance.correctedQuery);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">RISE Discovery Lab</p>
          <h1 className="mt-3 max-w-4xl text-4xl font-semibold tracking-normal sm:text-5xl">
            Intent-aware search and elevation for premium activewear discovery.
          </h1>
          <p className="mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">
            A working portfolio prototype connecting guest intent, product attributes, behavioral signals, inventory, and business priorities into transparent rankings.
          </p>
        </div>
        <DataDisclaimer />
      </section>

      <div className="mt-8">
        <SearchBar query={query} onQueryChange={setQuery} onSearch={handleSearch} inputRef={inputRef} />
      </div>

      <section className="mt-6 grid gap-6 xl:grid-cols-[270px_minmax(0,1fr)_330px]">
        <FilterRail filters={filters} onFiltersChange={setFilters} intent={intent} facets={facets} onReset={() => setFilters(defaultFilters)} />

        <div className="min-w-0 space-y-5">
          <Card>
            <CardContent className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-3">
                <UserRound className="h-5 w-5 text-accent" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold">Guest profile</p>
                  <p className="text-xs text-muted-foreground">{profile.description}</p>
                </div>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Select value={profileId} onChange={(event) => setProfileId(event.target.value)} aria-label="Guest profile">
                  {guestProfiles.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </Select>
                <Select value={sortMode} onChange={(event) => setSortMode(event.target.value as SortMode)} aria-label="Sort products">
                  <option value="relevance">Sort by relevance</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="rating">Rating</option>
                  <option value="new">New/trending</option>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-4 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <MousePointerClick className="h-5 w-5 text-accent" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold">Session personalization</p>
                    <p className="text-xs text-muted-foreground">
                      {sessionProductIds.length ? `${sessionProductIds.length} product signals are shifting warm-start rankings.` : "Cold-start profile only until products are inspected."}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant={sessionPersonalization ? "secondary" : "outline"}
                    onClick={() => setSessionPersonalization((current) => !current)}
                  >
                    {sessionPersonalization ? "Personalized" : "Cold start"}
                  </Button>
                  <Button
                    type="button"
                    variant={showPersonalization ? "secondary" : "outline"}
                    onClick={() => setShowPersonalization((current) => !current)}
                  >
                    Contributions
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setSessionProductIds([])}>
                    Clear
                  </Button>
                </div>
              </div>
              {sessionProductIds.length ? (
                <div className="flex flex-wrap gap-2">
                  {sessionProductIds.map((id) => {
                    const product = products.find((item) => item.id === id);
                    return product ? (
                      <Badge key={id} tone="muted">
                        {product.name}
                      </Badge>
                    ) : null;
                  })}
                </div>
              ) : null}
              <div className="grid gap-2 sm:grid-cols-3">
                {warmVsCold.slice(0, 3).map(({ item, delta }) => (
                  <div key={item.product.id} className="rounded-md border border-border bg-muted/40 p-3 text-sm">
                    <p className="truncate font-semibold">{item.product.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Warm rank #{item.rank} {delta > 0 ? `up ${delta}` : delta < 0 ? `down ${Math.abs(delta)}` : "unchanged"}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-semibold tracking-normal">Ranked products</h2>
              <p className="text-sm text-muted-foreground">
                {exactResults.length} exact products from a {catalogStats.productCount}-item indexed demo catalog
              </p>
            </div>
            <Badge tone="accent" className="gap-1">
              <ArrowDownUp className="h-3.5 w-3.5" aria-hidden="true" />
              Hybrid score + MMR
            </Badge>
          </div>

          {(queryAssistance.lowConfidence || queryAssistance.synonymExpansions.length > 0 || isRelaxed) && (
            <Card>
              <CardContent className="space-y-3 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3">
                    <SearchX className="mt-0.5 h-5 w-5 text-accent" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-semibold">
                        {isRelaxed ? "Showing relaxed matches" : queryAssistance.headline ?? "Synonym expansion"}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {isRelaxed
                          ? "Restrictive facets were relaxed for color, size, fit, rise, support, inseam, fabric, inventory, and price while preserving the query intent."
                          : "The parser expanded the query with adjacent retail terms so long-tail language still maps to catalog attributes."}
                      </p>
                    </div>
                  </div>
                  {queryAssistance.correctedQuery && (
                    <Button type="button" variant="outline" onClick={applyCorrectedQuery}>
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      Use {queryAssistance.correctedQuery}
                    </Button>
                  )}
                </div>
                {queryAssistance.synonymExpansions.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    <span className="text-sm font-semibold">Also searched:</span>
                    {queryAssistance.synonymExpansions.map((term) => (
                      <Badge key={term} tone="muted">
                        {term}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          <ProductGrid
            items={visibleResults.slice(0, 18)}
            query={submittedQuery}
            profileId={profileId}
            showPersonalization={showPersonalization}
            onInspect={handleInspect}
            onProductClick={handleProductClick}
          />

          {recommendationModules.map((module) => (
            <RecommendationCarousel key={module.id} module={module} />
          ))}
        </div>

        <div className="space-y-4">
          <RankingExplanation item={selected} />
          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-semibold">Mock session events</h3>
              <div className="mt-3 space-y-2">
                {events.slice(0, 5).map((event) => (
                  <div key={event.id} className="rounded-md border border-border bg-white p-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold">{event.type.replace(/_/g, " ")}</span>
                      <span className="text-muted-foreground">{new Date(event.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <p className="mt-1 truncate text-muted-foreground">{event.label}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
