import { AlertTriangle, BarChart3, Gauge, Layers3 } from "lucide-react";
import { buildCatalogBiasAudit, type DimensionAudit } from "@/lib/audit/catalogBias";
import { DataDisclaimer } from "@/components/DataDisclaimer";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

function percent(value: number) {
  return `${Math.round(value * 100)}%`;
}

function delta(value: number) {
  const rounded = Math.round(value * 100);
  return `${rounded > 0 ? "+" : ""}${rounded} pts`;
}

function deltaTone(value: number) {
  if (Math.abs(value) < 0.04) return "muted" as const;
  return value > 0 ? "warning" as const : "danger" as const;
}

export function CatalogAudit() {
  const audit = buildCatalogBiasAudit(5);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="grid gap-6 lg:grid-cols-[1fr_0.85fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">Catalog & Bias Audit</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-normal">Compare what exists in the catalog with what ranking surfaces.</h1>
          <p className="mt-4 max-w-3xl text-muted-foreground">
            This report checks whether top search results overexpose or starve product groups by gender, category, and price band. It is a portfolio proxy for fairness, assortment health, and discovery coverage.
          </p>
        </div>
        <DataDisclaimer />
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Queries audited" value={String(audit.queryCount)} />
        <MetricCard label={`Top-${audit.topK} exposures`} value={String(audit.totalSurfaced)} />
        <MetricCard label="Lowest coverage" value={percent(Math.min(...audit.dimensions.map((dimension) => dimension.coverage)))} />
        <MetricCard label="Highest Gini" value={Math.max(...audit.dimensions.map((dimension) => dimension.gini)).toFixed(3)} />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="h-4 w-4 text-accent" aria-hidden="true" />
              Watchouts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {audit.watchouts.map((watchout) => (
              <div key={watchout} className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                {watchout}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Layers3 className="h-4 w-4 text-accent" aria-hidden="true" />
              Exposure Concentration
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="py-3 pr-4">Product</th>
                  <th className="py-3 pr-4">Category</th>
                  <th className="py-3 pr-4 text-right">Exposures</th>
                  <th className="py-3 text-right">Share</th>
                </tr>
              </thead>
              <tbody>
                {audit.concentration.map((row) => (
                  <tr key={row.productId} className="border-b border-border/70">
                    <td className="py-3 pr-4 font-semibold">{row.name}</td>
                    <td className="py-3 pr-4 text-muted-foreground">{row.category}</td>
                    <td className="py-3 pr-4 text-right">{row.exposureCount}</td>
                    <td className="py-3 text-right">{percent(row.share)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </section>

      <section className="mt-6 grid gap-6">
        {audit.dimensions.map((dimension) => (
          <DimensionCard key={dimension.dimension} dimension={dimension} />
        ))}
      </section>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-sm font-semibold text-muted-foreground">{label}</p>
        <p className="mt-3 text-3xl font-semibold tracking-normal">{value}</p>
      </CardContent>
    </Card>
  );
}

function DimensionCard({ dimension }: { dimension: DimensionAudit }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-accent" aria-hidden="true" />
            {dimension.label}
          </span>
          <span className="flex gap-2">
            <Badge tone="accent">Coverage {percent(dimension.coverage)}</Badge>
            <Badge tone={dimension.gini > 0.35 ? "warning" : "success"}>
              <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
              Gini {dimension.gini.toFixed(3)}
            </Badge>
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full min-w-[820px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
              <th className="py-3 pr-4">Value</th>
              <th className="py-3 pr-4 text-right">Catalog</th>
              <th className="py-3 pr-4 text-right">Surfaced</th>
              <th className="py-3 pr-4 text-right">Catalog Share</th>
              <th className="py-3 pr-4 text-right">Surfaced Share</th>
              <th className="py-3 text-right">Delta</th>
            </tr>
          </thead>
          <tbody>
            {dimension.rows.map((row) => (
              <tr key={row.value} className="border-b border-border/70">
                <td className="py-3 pr-4 font-semibold">{row.value}</td>
                <td className="py-3 pr-4 text-right">{row.catalogCount}</td>
                <td className="py-3 pr-4 text-right">{row.surfacedCount}</td>
                <td className="py-3 pr-4 text-right">{percent(row.catalogShare)}</td>
                <td className="py-3 pr-4 text-right">{percent(row.surfacedShare)}</td>
                <td className="py-3 text-right">
                  <Badge tone={deltaTone(row.delta)}>{delta(row.delta)}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
