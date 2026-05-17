import { ArrowUpRight, ClipboardList, FlaskConical, SearchCheck, TableProperties } from "lucide-react";
import { buildDiscoveryOpportunityReport, type AttributeAuditRow } from "@/lib/opportunities/report";
import { DataDisclaimer } from "@/components/DataDisclaimer";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

function percent(value: number) {
  return `${Math.round(value * 100)}%`;
}

function metric(value: number) {
  return value.toFixed(3);
}

function riskTone(risk: AttributeAuditRow["risk"]) {
  if (risk === "Low") return "success" as const;
  if (risk === "Medium") return "warning" as const;
  return "danger" as const;
}

function priorityTone(score: number) {
  if (score >= 8) return "success" as const;
  if (score >= 6) return "accent" as const;
  return "warning" as const;
}

function coverageBarClass(risk: AttributeAuditRow["risk"]) {
  if (risk === "Low") return "bg-emerald-600";
  if (risk === "Medium") return "bg-amber-500";
  return "bg-red-600";
}

export function OpportunityReport() {
  const report = buildDiscoveryOpportunityReport();
  const weakestCluster = report.clusters[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="grid gap-6 lg:grid-cols-[1fr_0.85fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">Opportunity Report</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-normal">
            Turn search evaluation into a PM operating backlog.
          </h1>
          <p className="mt-4 max-w-3xl text-muted-foreground">
            This report converts the 52-query judgment set, catalog attribute coverage, and query audit findings into prioritized experiments for search, ranking, recommendations, and merch elevation.
          </p>
        </div>
        <DataDisclaimer />
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm font-semibold text-muted-foreground">Judged queries</p>
            <p className="mt-3 text-3xl font-semibold tracking-normal">{report.evaluationRun.summary.queryCount}</p>
            <p className="mt-1 text-sm text-muted-foreground">Portfolio relevance set</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm font-semibold text-muted-foreground">NDCG@5</p>
            <p className="mt-3 text-3xl font-semibold tracking-normal">{metric(report.evaluationRun.summary.ndcgAt5)}</p>
            <p className="mt-1 text-sm text-muted-foreground">Graded ranking quality</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm font-semibold text-muted-foreground">MRR</p>
            <p className="mt-3 text-3xl font-semibold tracking-normal">{metric(report.evaluationRun.summary.mrr)}</p>
            <p className="mt-1 text-sm text-muted-foreground">First relevant result speed</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm font-semibold text-muted-foreground">Weakest cluster</p>
            <p className="mt-3 text-2xl font-semibold tracking-normal">{weakestCluster?.name ?? "Balanced"}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {weakestCluster ? `NDCG@5 ${metric(weakestCluster.ndcgAt5)}` : "No cluster gaps"}
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <SearchCheck className="h-4 w-4 text-accent" aria-hidden="true" />
              Executive Readout
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-sm text-muted-foreground">
              {report.executiveSummary.map((item) => (
                <li key={item} className="rounded-md border border-border bg-muted/35 p-3">
                  {item}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TableProperties className="h-4 w-4 text-accent" aria-hidden="true" />
              Research Basis
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            {report.researchReferences.map((reference) => (
              <a
                key={reference.url}
                href={reference.url}
                target="_blank"
                rel="noreferrer"
                className="rounded-md border border-border bg-white p-3 transition hover:border-primary/40"
              >
                <span className="flex items-start justify-between gap-3">
                  <span>
                    <span className="block text-sm font-semibold">{reference.label}</span>
                    <span className="mt-1 block text-xs font-semibold uppercase tracking-wide text-primary">
                      {reference.source}
                    </span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </span>
                <span className="mt-2 block text-sm text-muted-foreground">{reference.takeaway}</span>
              </a>
            ))}
          </CardContent>
        </Card>
      </section>

      <Card className="mt-6 overflow-hidden">
        <CardHeader>
          <CardTitle>Intent Cluster Performance</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                <th className="py-3 pr-4">Cluster</th>
                <th className="py-3 pr-4 text-right">Queries</th>
                <th className="py-3 pr-4 text-right">NDCG@5</th>
                <th className="py-3 pr-4 text-right">MRR</th>
                <th className="py-3 pr-4 text-right">Precision@5</th>
                <th className="py-3 pr-4">Weakest Query</th>
                <th className="py-3">Recommendation</th>
              </tr>
            </thead>
            <tbody>
              {report.clusters.map((cluster) => (
                <tr key={cluster.id} className="border-b border-border/70">
                  <td className="py-3 pr-4 font-semibold">{cluster.name}</td>
                  <td className="py-3 pr-4 text-right">{cluster.queryCount}</td>
                  <td className="py-3 pr-4 text-right font-semibold">{metric(cluster.ndcgAt5)}</td>
                  <td className="py-3 pr-4 text-right">{metric(cluster.mrr)}</td>
                  <td className="py-3 pr-4 text-right">{percent(cluster.precisionAt5)}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{cluster.weakestQuery}</td>
                  <td className="py-3 text-muted-foreground">{cluster.recommendation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <section className="mt-6 grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Catalog Attribute QA</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {report.attributeAudit.map((row) => (
              <div key={row.field} className="border-b border-border/70 pb-4 last:border-0 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{row.field}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{row.whyItMatters}</p>
                  </div>
                  <Badge tone={riskTone(row.risk)}>{row.risk}</Badge>
                </div>
                <div className="mt-3 h-2 rounded-full bg-muted">
                  <div className={`h-2 rounded-full ${coverageBarClass(row.risk)}`} style={{ width: percent(row.coverage) }} />
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span>{percent(row.coverage)} coverage</span>
                  <span>{row.missingCount} gaps</span>
                  {row.examples.length > 0 ? <span>Examples: {row.examples.join(", ")}</span> : null}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-accent" aria-hidden="true" />
              Prioritized Backlog
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="py-3 pr-4">Priority</th>
                  <th className="py-3 pr-4">Opportunity</th>
                  <th className="py-3 pr-4">Action</th>
                  <th className="py-3 pr-4">Metric</th>
                  <th className="py-3">Owner</th>
                </tr>
              </thead>
              <tbody>
                {report.backlog.map((item) => (
                  <tr key={item.id} className="border-b border-border/70 align-top">
                    <td className="py-3 pr-4">
                      <Badge tone={priorityTone(item.priorityScore)}>{item.priorityScore.toFixed(1)}</Badge>
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-semibold">{item.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {item.category} | impact {item.impact}, effort {item.effort}, confidence {item.confidence}
                      </p>
                      <p className="mt-2 text-sm text-muted-foreground">{item.insight}</p>
                    </td>
                    <td className="py-3 pr-4 text-muted-foreground">{item.action}</td>
                    <td className="py-3 pr-4 text-muted-foreground">
                      {item.primaryMetric}
                      <span className="block text-xs">Guardrail: {item.guardrailMetric}</span>
                    </td>
                    <td className="py-3 text-muted-foreground">{item.owner}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </section>

      <Card className="mt-6 overflow-hidden">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FlaskConical className="h-5 w-5 text-accent" aria-hidden="true" />
            Experiment Plan
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                <th className="py-3 pr-4">Hypothesis</th>
                <th className="py-3 pr-4">Variant</th>
                <th className="py-3 pr-4">Primary</th>
                <th className="py-3 pr-4">Guardrail</th>
                <th className="py-3">Launch Criteria</th>
              </tr>
            </thead>
            <tbody>
              {report.experiments.map((experiment) => (
                <tr key={experiment.hypothesis} className="border-b border-border/70 align-top">
                  <td className="py-3 pr-4 font-semibold">{experiment.hypothesis}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{experiment.variant}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{experiment.primaryMetric}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{experiment.guardrailMetric}</td>
                  <td className="py-3 text-muted-foreground">{experiment.launchCriteria}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
