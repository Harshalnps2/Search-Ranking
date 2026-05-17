"use client";

import { useMemo, useState } from "react";
import { FlaskConical, GitCompareArrows, Sigma } from "lucide-react";
import { rankerPresets, runAbTest } from "@/lib/experiments/abTest";
import { DataDisclaimer } from "@/components/DataDisclaimer";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";

function metric(value: number) {
  return value.toFixed(3);
}

function percent(value: number) {
  return `${Math.round(value * 100)}%`;
}

export function AbTestSimulator() {
  const [controlId, setControlId] = useState("baseline");
  const [variantId, setVariantId] = useState("current");
  const result = useMemo(() => runAbTest({ controlId, variantId, resamples: 2000 }), [controlId, variantId]);
  const significant = result.pValue < 0.05 && result.ciLow * result.ciHigh > 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="grid gap-6 lg:grid-cols-[1fr_0.85fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">A/B Test Simulator</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-normal">Compare ranker presets with paired bootstrap statistics.</h1>
          <p className="mt-4 max-w-3xl text-muted-foreground">
            The simulator evaluates two ranking configurations on the same 52-query judgment set, then resamples paired query-level NDCG@5 deltas to estimate confidence intervals and p-values.
          </p>
        </div>
        <DataDisclaimer />
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <GitCompareArrows className="h-4 w-4 text-accent" aria-hidden="true" />
              Experiment Setup
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="block space-y-2">
              <span className="text-sm font-semibold">Control</span>
              <Select value={controlId} onChange={(event) => setControlId(event.target.value)} className="w-full">
                {rankerPresets.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.name}
                  </option>
                ))}
              </Select>
            </label>
            <label className="block space-y-2">
              <span className="text-sm font-semibold">Variant</span>
              <Select value={variantId} onChange={(event) => setVariantId(event.target.value)} className="w-full">
                {rankerPresets.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.name}
                  </option>
                ))}
              </Select>
            </label>
            <div className="rounded-md border border-border bg-muted/40 p-3 text-sm text-muted-foreground">
              2,000 deterministic bootstrap resamples. This is an offline relevance simulation, not live traffic.
            </div>
            {rankerPresets
              .filter((preset) => preset.id === controlId || preset.id === variantId)
              .map((preset) => (
                <div key={preset.id} className="rounded-md border border-border bg-white p-3">
                  <p className="text-sm font-semibold">{preset.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{preset.description}</p>
                </div>
              ))}
          </CardContent>
        </Card>

        <div className="space-y-5">
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Mean NDCG@5 delta" value={result.meanDelta.toFixed(4)} tone={result.meanDelta >= 0 ? "success" : "danger"} />
            <MetricCard label="95% CI" value={`${result.ciLow.toFixed(4)} to ${result.ciHigh.toFixed(4)}`} tone={significant ? "success" : "warning"} />
            <MetricCard label="p-value" value={result.pValue.toFixed(4)} tone={significant ? "success" : "warning"} />
            <MetricCard label="Wins / losses" value={`${result.wins} / ${result.losses}`} tone="accent" />
          </section>

          <section className="grid gap-4 lg:grid-cols-2">
            <RunCard title="Control" label={result.control.label} run={result.control} />
            <RunCard title="Variant" label={result.variant.label} run={result.variant} />
          </section>

          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Sigma className="h-4 w-4 text-accent" aria-hidden="true" />
                Query-Level Deltas
              </CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full min-w-[840px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="py-3 pr-4">Query</th>
                    <th className="py-3 pr-4 text-right">Control</th>
                    <th className="py-3 pr-4 text-right">Variant</th>
                    <th className="py-3 pr-4 text-right">Delta</th>
                    <th className="py-3">Readout</th>
                  </tr>
                </thead>
                <tbody>
                  {[...result.queryDeltas.slice(0, 8), ...result.queryDeltas.slice(-8)].map((row) => (
                    <tr key={`${row.query}-${row.delta}`} className="border-b border-border/70">
                      <td className="py-3 pr-4 font-semibold">{row.query}</td>
                      <td className="py-3 pr-4 text-right">{metric(row.controlNdcg)}</td>
                      <td className="py-3 pr-4 text-right">{metric(row.variantNdcg)}</td>
                      <td className={`py-3 pr-4 text-right font-semibold ${row.delta >= 0 ? "text-emerald-700" : "text-red-700"}`}>
                        {row.delta.toFixed(4)}
                      </td>
                      <td className="py-3 text-muted-foreground">
                        {row.delta > 0.001 ? "Variant improves" : row.delta < -0.001 ? "Variant regresses" : "No material change"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}

function MetricCard({ label, value, tone }: { label: string; value: string; tone: "success" | "danger" | "warning" | "accent" }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-semibold text-muted-foreground">{label}</p>
          <Badge tone={tone}>{tone}</Badge>
        </div>
        <p className="mt-3 text-2xl font-semibold tracking-normal">{value}</p>
      </CardContent>
    </Card>
  );
}

function RunCard({ title, label, run }: { title: string; label: string; run: ReturnType<typeof runAbTest>["control"] }) {
  const metrics = [
    { label: "NDCG@5", value: metric(run.summary.ndcgAt5) },
    { label: "MRR", value: metric(run.summary.mrr) },
    { label: "Precision@5", value: percent(run.summary.precisionAt5) },
    { label: "Recall@10", value: percent(run.summary.recallAt10) }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <FlaskConical className="h-4 w-4 text-accent" aria-hidden="true" />
          {title}: {label}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-3">
        {metrics.map((item) => (
          <div key={item.label} className="rounded-md border border-border bg-muted/40 p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{item.label}</p>
            <p className="mt-1 text-lg font-semibold">{item.value}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
