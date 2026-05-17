"use client";

import { useSyncExternalStore } from "react";
import { BarChart, Bar, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { discoveryMetrics } from "@/lib/analytics/metrics";
import { modulePerformance, weeklySearchSeries } from "@/data/mockTelemetry";
import { queryAuditRows } from "@/data/queryAudit";
import { DataDisclaimer } from "@/components/DataDisclaimer";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

export function MetricsDashboard() {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="grid gap-6 lg:grid-cols-[1fr_0.85fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">Mock Metrics Dashboard</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-normal">Measure discovery quality, business impact, and guardrail health.</h1>
          <p className="mt-4 max-w-2xl text-muted-foreground">
            Portfolio dashboard showing the metric system a PM could use to manage search, recommendations, and merch elevation over time.
          </p>
        </div>
        <DataDisclaimer />
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {discoveryMetrics.map((metric) => (
          <Card key={metric.label} className="overflow-hidden">
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-semibold text-muted-foreground">{metric.label}</p>
                <Badge tone={metric.tone === "good" ? "success" : metric.tone === "watch" ? "warning" : "muted"}>
                  {metric.tone}
                </Badge>
              </div>
              <p className="mt-3 text-3xl font-semibold tracking-normal">{metric.value}</p>
              <p className="mt-1 text-sm text-muted-foreground">{metric.delta}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Search Health Trend</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklySearchSeries} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4ded4" />
                  <XAxis dataKey="week" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="conversion" name="Conversion" stroke="#a4162a" strokeWidth={3} />
                  <Line type="monotone" dataKey="zeroResults" name="Zero-result" stroke="#1f6d6d" strokeWidth={3} />
                  <Line type="monotone" dataKey="reformulation" name="Reformulation" stroke="#7c5c32" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full rounded-md bg-muted" />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recommendation Module Performance</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={modulePerformance} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4ded4" />
                  <XAxis dataKey="module" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="ctr" name="CTR" fill="#a4162a" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="attach" name="Attach" fill="#1f6d6d" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full rounded-md bg-muted" />
            )}
          </CardContent>
        </Card>
      </section>

      <Card className="mt-6 overflow-hidden">
        <CardHeader>
          <CardTitle>Query Audit Table</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[920px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                <th className="py-3 pr-4">Query</th>
                <th className="py-3 pr-4">Intent Parsed</th>
                <th className="py-3 pr-4">Top Result</th>
                <th className="py-3 pr-4 text-right">Score</th>
                <th className="py-3 pr-4">Gap</th>
                <th className="py-3">Opportunity</th>
              </tr>
            </thead>
            <tbody>
              {queryAuditRows.map((row) => (
                <tr key={row.query} className="border-b border-border/70">
                  <td className="py-3 pr-4 font-semibold">{row.query}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{row.intentParsed}</td>
                  <td className="py-3 pr-4">{row.topResult}</td>
                  <td className="py-3 pr-4 text-right font-semibold">{row.relevanceScore.toFixed(2)}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{row.gap}</td>
                  <td className="py-3 text-muted-foreground">{row.opportunity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
