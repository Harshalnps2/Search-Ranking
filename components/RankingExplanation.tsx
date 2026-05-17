"use client";

import { BarChart3, ShieldCheck } from "lucide-react";
import type { RankedProduct } from "@/lib/search/ranking";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

const scoreLabels: Array<[keyof RankedProduct["breakdown"], string]> = [
  ["lexicalRelevance", "Lexical"],
  ["semanticRelevance", "Attribute vector"],
  ["attributeMatch", "Attributes"],
  ["intentMatch", "Intent"],
  ["productQuality", "Quality"],
  ["availability", "Availability"],
  ["personalization", "Personalization"],
  ["merchElevation", "Merch"],
  ["guardrailPenalty", "Penalty"]
];

export function RankingExplanation({ item }: { item?: RankedProduct }) {
  if (!item) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ranking Explanation</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Select a product to inspect the score breakdown.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="lg:sticky lg:top-24">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <BarChart3 className="h-4 w-4" aria-hidden="true" />
          Ranking Explanation
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div>
          <p className="text-sm font-semibold text-muted-foreground">Rank #{item.rank}</p>
          <h3 className="mt-1 text-xl font-semibold tracking-normal">{item.product.name}</h3>
          <div className="mt-2 flex items-center gap-2">
            <Badge tone="accent">Final {(item.breakdown.finalScore * 100).toFixed(0)}</Badge>
            <Badge tone="muted">{item.product.collection ?? item.product.category}</Badge>
          </div>
        </div>
        <div className="space-y-3">
          {scoreLabels.map(([key, label]) => {
            const value = Number(item.breakdown[key]);
            const displayValue = key === "guardrailPenalty" ? value : Math.max(0, value);
            return (
              <div key={key} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <span>{label}</span>
                  <span>{displayValue.toFixed(2)}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className={key === "guardrailPenalty" ? "h-full bg-destructive" : "h-full bg-primary"}
                    style={{ width: `${Math.min(100, Math.max(0, displayValue * 100))}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div className="rounded-md border border-border bg-muted/50 p-3">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <ShieldCheck className="h-4 w-4 text-accent" aria-hidden="true" />
            Guardrail principle
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Merchandising can elevate relevant products, but cannot force irrelevant products into the top results.
          </p>
        </div>
        <ul className="space-y-2 text-sm text-muted-foreground">
          {item.breakdown.explanation.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
