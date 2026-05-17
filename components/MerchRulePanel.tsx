"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CalendarDays, CheckCircle2, GitCompare, Plus, ShieldCheck, SlidersHorizontal, TrendingUp } from "lucide-react";
import { products } from "@/data/products";
import { defaultMerchRules, type MerchRule } from "@/data/merchRules";
import { guestProfiles } from "@/data/guestProfiles";
import { parseIntent } from "@/lib/search/intent";
import { rankProducts } from "@/lib/search/ranking";
import { buildViolationLog, detectRuleConflicts, estimateMerchLift } from "@/lib/merch/analysis";
import { ruleMatchesProduct } from "@/lib/merch/guardrails";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { DataDisclaimer } from "@/components/DataDisclaimer";

const campaigns = ["Summer run color story", "Core yoga refresh", "Work/travel edit", "Giftable under $100", "Markdown relevance"];
const merchDate = "2026-05-16";

const ruleTemplates = [
  { label: "Boost collection", targetKey: "collection", action: "boost" },
  { label: "Boost product", targetKey: "productIds", action: "boost" },
  { label: "Bury product", targetKey: "productIds", action: "bury" },
  { label: "Pin product", targetKey: "productIds", action: "pin" },
  { label: "Boost color family", targetKey: "colorFamily", action: "boost" },
  { label: "Boost activity", targetKey: "activity", action: "boost" },
  { label: "Campaign boost", targetKey: "launchStatus", action: "boost" },
  { label: "Inventory-aware boost", targetKey: "inventoryStatus", action: "boost" },
  { label: "Price/sale rule", targetKey: "launchStatus", action: "boost" }
] as const;

function defaultTargetValue(template: (typeof ruleTemplates)[number]) {
  if (template.targetKey === "productIds") return "fast-free-hr-short-6-black";
  if (template.targetKey === "collection") return "Fast and Free";
  if (template.targetKey === "activity") return "Running";
  if (template.targetKey === "colorFamily") return "Blue";
  if (template.targetKey === "launchStatus") return "Seasonal";
  if (template.targetKey === "inventoryStatus") return "High";
  return "";
}

function targetSummary(rule: MerchRule) {
  const target = rule.target;
  if (target.productIds?.length) return target.productIds.join(", ");
  return target.collection ?? target.category ?? target.activity ?? target.colorFamily ?? target.launchStatus ?? target.inventoryStatus ?? "Any";
}

export function MerchRulePanel() {
  const [rules, setRules] = useState<MerchRule[]>(defaultMerchRules);
  const [query, setQuery] = useState("black running shorts with pockets");
  const [campaign, setCampaign] = useState(campaigns[0]);
  const [guardrailsEnabled, setGuardrailsEnabled] = useState(true);
  const [templateIndex, setTemplateIndex] = useState(0);
  const [targetValue, setTargetValue] = useState("Fast and Free");
  const [weight, setWeight] = useState(0.08);
  const [startDate, setStartDate] = useState("2026-05-16");
  const [endDate, setEndDate] = useState("2026-06-15");
  const profile = guestProfiles[1];
  const intent = useMemo(() => parseIntent(query), [query]);
  const before = useMemo(() => rankProducts(products, query, { intent, guestProfile: profile, merchRules: [], guardrailsEnabled: true, now: merchDate }), [query, intent, profile]);
  const after = useMemo(() => rankProducts(products, query, { intent, guestProfile: profile, merchRules: rules, guardrailsEnabled, now: merchDate }), [query, intent, profile, rules, guardrailsEnabled]);
  const selectedTemplate = ruleTemplates[templateIndex];
  const conflicts = useMemo(() => detectRuleConflicts(rules, merchDate), [rules]);
  const liftEstimate = useMemo(() => estimateMerchLift(before, after), [before, after]);
  const violationLog = useMemo(() => buildViolationLog(rules, after, merchDate), [rules, after]);

  const warnings = useMemo(() => {
    return rules
      .filter((rule) => rule.enabled && rule.action !== "bury")
      .flatMap((rule) => {
        const topMatches = after.slice(0, 8).filter((item) => ruleMatchesProduct(rule, item.product));
        return topMatches
          .filter((item) => item.breakdown.guardrailPenalty > 0)
          .map((item) => `${rule.name} was constrained for ${item.product.name} because relevance was below ${rule.guardrail.minRelevanceScore.toFixed(2)}.`);
      });
  }, [rules, after]);

  function toggleRule(id: string) {
    setRules((current) => current.map((rule) => (rule.id === id ? { ...rule, enabled: !rule.enabled } : rule)));
  }

  function addRule() {
    const template = selectedTemplate;
    const target: MerchRule["target"] = {};
    if (template.targetKey === "productIds") target.productIds = [targetValue];
    if (template.targetKey === "collection") target.collection = targetValue;
    if (template.targetKey === "activity") target.activity = targetValue;
    if (template.targetKey === "colorFamily") target.colorFamily = targetValue;
    if (template.targetKey === "launchStatus") target.launchStatus = template.label === "Price/sale rule" ? "Markdown" : targetValue;
    if (template.targetKey === "inventoryStatus") target.inventoryStatus = targetValue;

    setRules((current) => [
      {
        id: `rule-${Date.now()}`,
        name: `${template.label}: ${targetValue}`,
        enabled: true,
        target,
        action: template.action,
        weight,
        guardrail: { minRelevanceScore: 0.6, maxRankPosition: template.action === "pin" ? 3 : 8 },
        startDate,
        endDate
      },
      ...current
    ]);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">Merchandiser Elevation Console</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-normal">Elevate relevant products with visible guardrails.</h1>
          <p className="mt-4 max-w-2xl text-muted-foreground">
            Create boost, bury, and pin rules, then inspect how they change ranking for a test query without letting business priorities override relevance.
          </p>
        </div>
        <DataDisclaimer />
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                Rule Builder
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <label className="block space-y-2">
                <span className="text-sm font-semibold">Campaign</span>
                <Select value={campaign} onChange={(event) => setCampaign(event.target.value)} className="w-full">
                  {campaigns.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </Select>
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-semibold">Rule type</span>
                <Select
                  value={templateIndex}
                  onChange={(event) => {
                    const nextIndex = Number(event.target.value);
                    setTemplateIndex(nextIndex);
                    setTargetValue(defaultTargetValue(ruleTemplates[nextIndex]));
                  }}
                  className="w-full"
                >
                  {ruleTemplates.map((item, index) => (
                    <option key={item.label} value={index}>
                      {item.label}
                    </option>
                  ))}
                </Select>
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-semibold">Target value</span>
                <Input value={targetValue} onChange={(event) => setTargetValue(event.target.value)} list="merch-target-options" />
                <datalist id="merch-target-options">
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                    </option>
                  ))}
                  {["Align", "Wunder Train", "Fast and Free", "Swiftly", "ABC", "Scuba", "Define", "Running", "Yoga", "Training", "Work", "Travel", "Black", "Blue", "Green", "Pink", "Seasonal", "Trending", "Markdown", "High", "Medium"].map((value) => (
                    <option key={value} value={value} />
                  ))}
                </datalist>
                <span className="block text-xs text-muted-foreground">
                  Examples: Align, Running, Blue, Seasonal, High, or a product id for product rules.
                </span>
              </label>
              <label className="block space-y-2">
                <span className="flex justify-between text-sm font-semibold">
                  Boost/bury weight
                  <span>{Math.round(weight * 100)}%</span>
                </span>
                <input
                  type="range"
                  min="0.02"
                  max="0.16"
                  step="0.01"
                  value={weight}
                  onChange={(event) => setWeight(Number(event.target.value))}
                  className="w-full accent-primary"
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block space-y-2">
                  <span className="text-sm font-semibold">Start</span>
                  <Input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} />
                </label>
                <label className="block space-y-2">
                  <span className="text-sm font-semibold">End</span>
                  <Input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} />
                </label>
              </div>
              <Button type="button" onClick={addRule} className="w-full">
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add mock rule
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="h-4 w-4 text-accent" aria-hidden="true" />
                Relevance Guardrail
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <label className="flex items-center justify-between gap-3 rounded-md border border-border p-3 text-sm font-semibold">
                Guardrail enabled
                <input
                  type="checkbox"
                  checked={guardrailsEnabled}
                  onChange={(event) => setGuardrailsEnabled(event.target.checked)}
                  className="h-5 w-5 accent-primary"
                />
              </label>
              <p className="text-sm text-muted-foreground">
                Rules apply only when baseline relevance clears the rule threshold. Low-relevance boosts receive a penalty and warning.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-end sm:justify-between">
              <label className="block flex-1 space-y-2">
                <span className="text-sm font-semibold">Test query</span>
                <Input value={query} onChange={(event) => setQuery(event.target.value)} />
              </label>
              <Badge tone="accent">{campaign}</Badge>
            </CardContent>
          </Card>

          <div className="grid gap-4 xl:grid-cols-2">
            <RankingList title="Before rules" items={before.slice(0, 8)} />
            <RankingList title="After rules" items={after.slice(0, 8)} />
          </div>

          <div className="grid gap-4 xl:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <TrendingUp className="h-4 w-4 text-accent" aria-hidden="true" />
                  Lift Estimate
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="rounded-md border border-border bg-muted/40 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Projected CVR</p>
                  <p className="mt-1 text-2xl font-semibold">{(liftEstimate.projectedConversionLift * 100).toFixed(1)}%</p>
                </div>
                <p className="text-muted-foreground">
                  {liftEstimate.promoted} promoted products, {liftEstimate.demotedHighCtr} high-CTR products demoted, risk penalty {(liftEstimate.riskPenalty * 100).toFixed(1)}%.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <GitCompare className="h-4 w-4 text-accent" aria-hidden="true" />
                  Conflict Detection
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {conflicts.length ? (
                  conflicts.map((conflict) => (
                    <div key={conflict.id} className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                      {conflict.message}
                    </div>
                  ))
                ) : (
                  <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
                    No active rule conflicts for {merchDate}.
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <CalendarDays className="h-4 w-4 text-accent" aria-hidden="true" />
                  Schedule Health
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                {rules.slice(0, 4).map((rule) => (
                  <div key={rule.id} className="flex items-center justify-between gap-3 rounded-md border border-border bg-white p-2">
                    <span className="truncate font-semibold">{rule.name}</span>
                    <Badge tone={rule.startDate && rule.endDate ? "accent" : "warning"}>
                      {rule.startDate && rule.endDate ? `${rule.startDate} to ${rule.endDate}` : "Always on"}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Active Rules</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {rules.map((rule) => (
                <div key={rule.id} className="rounded-md border border-border bg-white p-3">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">{rule.name}</span>
                        <Badge tone={rule.action === "bury" ? "danger" : rule.action === "pin" ? "accent" : "default"}>{rule.action}</Badge>
                        <Badge tone="muted">{Math.round(rule.weight * 100)}%</Badge>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Target: {targetSummary(rule)} · min relevance {rule.guardrail.minRelevanceScore.toFixed(2)}
                        {rule.startDate && rule.endDate ? ` · ${rule.startDate} to ${rule.endDate}` : ""}
                      </p>
                    </div>
                    <Button type="button" variant={rule.enabled ? "secondary" : "outline"} onClick={() => toggleRule(rule.id)}>
                      {rule.enabled ? "Enabled" : "Disabled"}
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Guardrail Violation Log</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {violationLog.length ? (
                violationLog.map((violation) => (
                  <div key={violation.id} className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    {violation.ruleName} blocked or penalized {violation.productName} at rank #{violation.rank}; score {violation.score.toFixed(2)} below rule threshold {violation.minRelevance.toFixed(2)}.
                  </div>
                ))
              ) : warnings.length ? (
                warnings.map((warning) => (
                  <div key={warning} className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    {warning}
                  </div>
                ))
              ) : (
                <div className="flex items-start gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  No active rule is harming top-result relevance for this query.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}

function RankingList({ title, items }: { title: string; items: ReturnType<typeof rankProducts> }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {items.map((item) => (
          <div key={item.product.id} className="grid grid-cols-[2rem_1fr_auto] items-center gap-3 rounded-md border border-border bg-white p-3">
            <span className="text-sm font-bold text-muted-foreground">#{item.rank}</span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{item.product.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {item.product.collection ?? item.product.category} · merch {item.breakdown.merchElevation.toFixed(2)}
              </p>
            </div>
            <Badge tone={item.breakdown.guardrailPenalty > 0 ? "warning" : "accent"}>
              {(item.breakdown.finalScore * 100).toFixed(0)}
            </Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
