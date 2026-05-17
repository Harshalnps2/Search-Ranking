"use client";

import type { Ref } from "react";
import { Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export const exampleQueries = [
  "leggings for hot yoga",
  "pants like Align but more supportive",
  "gift for runner under $100",
  "black running shorts with pockets",
  "travel pants for work",
  "complete this look",
  "soft hoodie in trending color",
  "training tank with support"
];

export function SearchBar({
  query,
  onQueryChange,
  onSearch,
  inputRef
}: {
  query: string;
  onQueryChange: (value: string) => void;
  onSearch: (value: string) => void;
  inputRef?: Ref<HTMLInputElement>;
}) {
  return (
    <div className="space-y-4">
      <form
        className="flex flex-col gap-3 rounded-lg border border-border bg-white p-3 shadow-soft sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          onSearch(query);
        }}
      >
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            ref={inputRef}
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search activewear by intent, activity, feel, or tradeoff"
            className="h-12 pl-10 text-base"
            aria-label="Search products"
          />
        </div>
        <Button type="submit" size="lg">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Rank
        </Button>
      </form>
      <div className="flex flex-wrap gap-2">
        {exampleQueries.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => {
              onQueryChange(example);
              onSearch(example);
            }}
            className="rounded-full border border-border bg-white px-3 py-1.5 text-sm font-medium text-muted-foreground transition hover:border-primary/40 hover:text-primary"
          >
            {example}
          </button>
        ))}
      </div>
    </div>
  );
}
