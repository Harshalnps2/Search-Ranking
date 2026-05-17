"use client";

import { useMemo, useState } from "react";
import { BarChart3, Gauge, RotateCcw, Scale, SlidersHorizontal } from "lucide-react";
import { evaluationQueries } from "@/data/evaluationJudgments";
import { guestProfiles } from "@/data/guestProfiles";
import { defaultMerchRules } from "@/data/merchRules";
import { products } from "@/data/products";
import { evaluateRanker, gradeForProduct, type EvaluationRun } from "@/lib/evaluation/metrics";
import { buildFailureModeExplorer } from "@/lib/evaluation/failureModes";
import {
  baselineRankingWeights,
  defaultRankingWeights,
  rankingSignalLabels,
  rankProducts,
  resolveRankingWeights,
  type RankingSignalKey,
  type RankingWeights
} from "@/lib/search/ranking";
import { parseIntent } from "@/lib/search/intent";
import { DataDisclaimer } from "@/components/DataDisclaimer";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";

const signalKeys = Object.keys(defaultRankingWeights) as RankingSignalKey[];

function percent(value: number) {
  return `${Math.round(value * 100)}%`;
}

function score(value: number) {
  return value.toFixed(3);
}

function profileFor(id?: string) {
  return guestProfiles.find((profile) => profile.id === id) ?? guestProfiles[0];
}

export function EvaluationLab() {
  const [weights, setWeights] = useState<RankingWeights>(defaultRankingWeights);
  const [selectedQueryId, setSelectedQueryId] = useState(evaluationQueries[0].id);
  const normalizedWeights = useMemo(() => resolveRankingWeights(weights), [weights]);

  const runs = useMemo(() => {
    const baseline = evaluateRanker("Baseline ranker", evaluationQueries, (evaluationQuery) => {
      const intent = parseIntent(evaluationQuery.query);
      return rankProducts(products, evaluationQuery.query, {
        intent,
        guestProfile: profileFor(evaluationQuery.profileId),
        weights: baselineRankingWeights,
        merchRules: []
      });
    });

    const tuned = evaluateRanker("Current weights", evaluationQueries, (evaluationQuery) => {
      const intent = parseIntent(evaluationQuery.query);
      return rankProducts(products, evaluationQuery.query, {
        intent,
        guestProfile: profileFor(evaluationQuery.profileId),
        weights: normalizedWeights,
        merchRules: []
      });
    });

    const merch = evaluateRanker("With merch rules", evaluationQueries, (evaluationQuery) => {
      const intent = parseIntent(evaluationQuery.query);
      return rankProducts(products, evaluationQuery.query, {
        intent,
        guestProfile: profileFor(evaluationQuery.profileId),
        weights: normalizedWeights,
        merchRules: defaultMerchRules,
        guardrailsEnabled: true
      });
    });

    return [baseline, tuned, merch];
  }, [normalizedWeights]);

  const selectedQuery = evaluationQueries.find((query) => query.id === selectedQueryId) ?? evaluationQueries[0];
  const selectedResults = runs.map((run) => ({
    run,
    result: run.results.find((result) => result.query.id === selectedQuery.id) ?? run.results[0]
  }));
  const failureModes = useMemo(() => buildFailureModeExplorer(runs[1].results, 0.75), [runs]);
  const failureCounts = useMemo(
    () =>
      Array.from(
        failureModes.reduce<Map<string, number>>((map, failure) => {
          map.set(failure.label, (map.get(failure.label) ?? 0) + 1);
          return map;
        }, new Map())
      ).sort((a, b) => b[1] - a[1]),
    [failureModes]
  );

  function updateWeight(key: RankingSignalKey, value: number) {
    setWeights((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="grid gap-6 lg:grid-cols-[1fr_0.85fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">Evaluation Harness</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-normal">Measure ranking quality before touching weights.</h1>
          <p className="mt-4 max-w-3xl text-muted-foreground">
            A 52-query judgment set with graded relevance powers live NDCG@5, MRR, Precision@5, Recall@10, zero-result rate, and latency comparisons across ranker variants.
          </p>
        </div>
        <DataDisclaimer />
      </section>

      <section className="mt-8 grid gap-4 xl:grid-cols-3">
        {runs.map((run) => (
          <MetricSummary key={run.label} run={run} />
        ))}
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              Weight Tuning
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-md border border-border bg-muted/40 p-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold">Normalized total</span>
                <Badge tone="accent">100%</Badge>
              </div>
              <p className="mt-1 text-muted-foreground">
                Slider values are normalized before scoring, so PM experiments stay comparable.
              </p>
            </div>
            {signalKeys.map((key) => (
              <label key={key} className="block space-y-2">
                <span className="flex items-center justify-between gap-3 text-sm font-semibold">
                  {rankingSignalLabels[key]}
                  <span>{percent(normalizedWeights[key])}</span>
                </span>
                <input
                  type="range"
                  min="0"
                  max="0.5"
                  step="0.01"
                  value={weights[key]}
                  onChange={(event) => updateWeight(key, Number(event.target.value))}
                  className="w-full accent-primary"
                />
              </label>
            ))}
            <Button type="button" variant="outline" className="w-full" onClick={() => setWeights(defaultRankingWeights)}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset weights
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-end sm:justify-between">
              <label className="block flex-1 space-y-2">
                <span className="text-sm font-semibold">Judged query</span>
                <Select value={selectedQueryId} onChange={(event) => setSelectedQueryId(event.target.value)} className="w-full">
                  {evaluationQueries.map((query) => (
                    <option key={query.id} value={query.id}>
                      {query.query}
                    </option>
                  ))}
                </Select>
              </label>
              <div className="flex flex-wrap gap-2">
                <Badge tone="accent">{selectedQuery.intent}</Badge>
                <Badge tone="muted">{profileFor(selectedQuery.profileId).name}</Badge>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 xl:grid-cols-3">
            {selectedResults.map(({ run, result }) => (
              <ResultList key={run.label} run={run} result={result} />
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-3 text-base">
                <span className="flex items-center gap-2">
                  <Scale className="h-4 w-4 text-accent" aria-hidden="true" />
                  Failure Mode Explorer
                </span>
                <Badge tone={failureModes.length ? "warning" : "success"}>{failureModes.length} below threshold</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {failureCounts.map(([label, count]) => (
                  <Badge key={label} tone="muted">
                    {label}: {count}
                  </Badge>
                ))}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[880px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                      <th className="py-3 pr-4">Query</th>
                      <th className="py-3 pr-4">Mode</th>
                      <th className="py-3 pr-4 text-right">NDCG@5</th>
                      <th className="py-3 pr-4">Top Result</th>
                      <th className="py-3">Suggested Fix</th>
                    </tr>
                  </thead>
                  <tbody>
                    {failureModes.slice(0, 12).map((failure) => (
                      <tr key={failure.query.id} className="border-b border-border/70 align-top">
                        <td className="py-3 pr-4 font-semibold">{failure.query.query}</td>
                        <td className="py-3 pr-4">
                          <Badge tone={failure.severity === "High" ? "danger" : failure.severity === "Medium" ? "warning" : "accent"}>
                            {failure.label}
                          </Badge>
                        </td>
                        <td className="py-3 pr-4 text-right font-semibold">{score(failure.ndcgAt5)}</td>
                        <td className="py-3 pr-4 text-muted-foreground">{failure.topResult}</td>
                        <td className="py-3 text-muted-foreground">{failure.suggestedFix}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Scale className="h-4 w-4 text-accent" aria-hidden="true" />
                Labeled Judgment Set
              </CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full min-w-[860px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="py-3 pr-4">Query</th>
                    <th className="py-3 pr-4">Intent</th>
                    <th className="py-3 pr-4">Profile</th>
                    <th className="py-3 pr-4 text-right">Judgments</th>
                    <th className="py-3">Grade 3 products</th>
                  </tr>
                </thead>
                <tbody>
                  {evaluationQueries.map((query) => (
                    <tr key={query.id} className="border-b border-border/70">
                      <td className="py-3 pr-4 font-semibold">{query.query}</td>
                      <td className="py-3 pr-4 text-muted-foreground">{query.intent}</td>
                      <td className="py-3 pr-4 text-muted-foreground">{profileFor(query.profileId).name}</td>
                      <td className="py-3 pr-4 text-right font-semibold">{query.judgments.length}</td>
                      <td className="py-3 text-muted-foreground">
                        {query.judgments.filter((judgment) => judgment.grade === 3).length}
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

function MetricSummary({ run }: { run: EvaluationRun }) {
  const metrics = [
    { label: "NDCG@5", value: score(run.summary.ndcgAt5) },
    { label: "MRR", value: score(run.summary.mrr) },
    { label: "Precision@5", value: percent(run.summary.precisionAt5) },
    { label: "Recall@10", value: percent(run.summary.recallAt10) },
    { label: "Zero-result", value: percent(run.summary.zeroResultRate) },
    { label: "Latency", value: `${run.summary.avgLatencyMs.toFixed(2)}ms` }
  ];

  return (
    <Card className="overflow-hidden">
      <div className="h-1.5 bg-primary" style={{ opacity: Math.max(0.32, run.summary.ndcgAt5) }} />
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Gauge className="h-4 w-4" aria-hidden="true" />
          {run.label}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {metrics.map((metric) => (
            <div key={metric.label} className="rounded-md border border-border bg-muted/40 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{metric.label}</p>
              <p className="mt-1 text-lg font-semibold">{metric.value}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function ResultList({ run, result }: { run: EvaluationRun; result: EvaluationRun["results"][number] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-3 text-base">
          <span className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
            {run.label}
          </span>
          <Badge tone="accent">{score(result.ndcgAt5)}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {result.ranked.slice(0, 5).map((item) => {
          const grade = gradeForProduct(result.query, item.product.id);
          return (
            <div key={item.product.id} className="grid grid-cols-[2rem_1fr_auto] items-center gap-3 rounded-md border border-border bg-white p-3">
              <span className="text-sm font-bold text-muted-foreground">#{item.rank}</span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{item.product.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {item.product.collection ?? item.product.category} · score {item.breakdown.finalScore.toFixed(2)}
                </p>
              </div>
              <Badge tone={grade === 3 ? "success" : grade === 2 ? "accent" : grade === 1 ? "warning" : "muted"}>
                G{grade}
              </Badge>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
