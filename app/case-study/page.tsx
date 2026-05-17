import { ArrowRight, Boxes, Search, ShieldCheck, Sparkles } from "lucide-react";
import { CaseStudySection } from "@/components/CaseStudySection";
import { DataDisclaimer } from "@/components/DataDisclaimer";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent } from "@/components/ui/Card";

export default function CaseStudyPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="grid gap-6 lg:grid-cols-[1fr_0.85fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">Portfolio Case Study</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-normal">RISE Discovery Lab</h1>
          <p className="mt-4 max-w-3xl text-lg text-muted-foreground">
            Intent-aware search, recommendations, and merchandiser elevation for premium activewear discovery.
          </p>
        </div>
        <DataDisclaimer />
      </section>

      <section className="mt-8 grid gap-5 lg:grid-cols-3">
        <CaseStudySection eyebrow="1" title="Problem Statement">
          lululemon-style discovery has strong brand curation and taxonomy, but guest intent is often richer than category navigation. A query like “pants like Align but more supportive” needs comparison understanding, product attribute tradeoffs, and transparent ranking logic.
        </CaseStudySection>
        <CaseStudySection eyebrow="2" title="Discovery Opportunity">
          Connect query intent, product attributes, inventory, behavioral signals, and business priorities into one explainable system. The product outcome is better relevance, easier outfit discovery, and safer merch elevation.
        </CaseStudySection>
        <CaseStudySection eyebrow="3" title="Public-Data Boundary">
          The prototype uses public observations and synthetic attributes only. It does not claim live availability, complete assortment coverage, internal taxonomy, personalization data, or confidential systems.
        </CaseStudySection>
      </section>

      <Card className="mt-6">
        <CardContent className="p-5">
          <h2 className="text-xl font-semibold tracking-normal">Architecture Diagram</h2>
          <div className="mt-5 grid gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] lg:items-center">
            <DiagramNode icon={<Search />} title="Intent Parser" detail="Activity, category, collection, price, gift, comparison, outfit" />
            <ArrowRight className="hidden h-5 w-5 text-muted-foreground lg:block" />
            <DiagramNode icon={<Boxes />} title="Catalog Signals" detail="Attributes, feel, support, inventory, quality, launch status" />
            <ArrowRight className="hidden h-5 w-5 text-muted-foreground lg:block" />
            <DiagramNode icon={<Sparkles />} title="Hybrid Ranker" detail="Lexical + semantic + attributes + profile + merch rules" />
            <ArrowRight className="hidden h-5 w-5 text-muted-foreground lg:block" />
            <DiagramNode icon={<ShieldCheck />} title="Guardrails" detail="Business elevation only when relevance clears threshold" />
          </div>
        </CardContent>
      </Card>

      <section className="mt-6 grid gap-5 lg:grid-cols-2">
        <CaseStudySection eyebrow="Ranking" title="Transparent Hybrid Formula">
          <code className="block rounded-md bg-muted p-3 text-xs text-foreground">
            finalScore = 0.25 lexical + 0.20 attributeVector + 0.20 attribute + 0.10 intent + 0.10 quality + 0.05 availability + 0.05 personalization + 0.05 merch - guardrailPenalty
          </code>
          <p className="mt-3">
            The PM principle is not “let merchandising override search.” It is “let merchandising help already-relevant products win when it serves the guest and the business.”
          </p>
        </CaseStudySection>
        <CaseStudySection eyebrow="Recommendations" title="Five Recommendation Modules">
          <div className="flex flex-wrap gap-2">
            {["Similar Products", "Complete the Look", "Best for Activity", "Gift Recommendations", "Alternative Recommendation"].map((item) => (
              <Badge key={item} tone="muted">
                {item}
              </Badge>
            ))}
          </div>
          <p className="mt-3">
            Complete-the-look now blends rules with a synthetic co-view matrix so the system can distinguish curated compatibility from observed basket affinity.
          </p>
        </CaseStudySection>
        <CaseStudySection eyebrow="Elevation" title="Merchandiser Framework">
          Controls support campaign boosts, collection boosts, color-family boosts, product pins, bury rules, inventory-aware boosts, and markdown rules. Each rule has a relevance threshold, so the console exposes both business intent and quality risk.
        </CaseStudySection>
        <CaseStudySection eyebrow="Metrics" title="Operating Dashboard">
          The dashboard frames search conversion, zero-result rate, reformulation, top-5 CTR, add-to-bag, recommendation CTR, attach rate, revenue per search session, sell-through, return proxy, and guardrail pass rate as a single operating system.
        </CaseStudySection>
      </section>

      <section className="mt-6 grid gap-5 lg:grid-cols-3">
        <CaseStudySection eyebrow="Evaluation" title="Offline Quality Harness">
          A 52-query graded judgment set measures NDCG@5, MRR, Precision@5, Recall@10, zero-result rate, and latency across baseline, tuned, and merch-enabled variants. Weight tuning is tied to this page so ranking changes are metric-led rather than opinion-led.
        </CaseStudySection>
        <CaseStudySection eyebrow="Metric Tree" title="North Star to Guardrails">
          <div className="space-y-3">
            <MetricTreeRow label="North Star" value="Successful discovery sessions" />
            <MetricTreeRow label="Inputs" value="NDCG@5, Recall@10, zero-result rate, reformulation, recommendation CTR" />
            <MetricTreeRow label="Business" value="Add-to-bag, attach rate, full-price sell-through, inventory health" />
            <MetricTreeRow label="Guardrails" value="Latency, return proxy, low-relevance merch blocks, out-of-stock exposure" />
          </div>
        </CaseStudySection>
        <CaseStudySection eyebrow="Tradeoffs" title="Decisions I Would Defend">
          Lexical and attribute matching stay meaningful because the demo catalog is small and highly structured. At 100k SKUs, I would shift more weight to vector retrieval, learned ranking, and query-level personalization while keeping guardrails explainable for merch partners.
        </CaseStudySection>
      </section>

      <section className="mt-6 grid gap-5 lg:grid-cols-3">
        <Roadmap title="30 Days" items={["Normalize product attributes", "Define relevance evaluation set", "Instrument query and recommendation events", "Align guardrail thresholds with merch partners"]} />
        <Roadmap title="60 Days" items={["Run offline NDCG/MRR evaluation", "Launch guided query rewrites", "Pilot outfit recommendations", "Create merch rule review workflow"]} />
        <Roadmap title="90 Days" items={["A/B test ranking weights", "Add behavioral personalization", "Expand semantic retrieval", "Tie discovery metrics to full-price sell-through and return proxy"]} />
      </section>

      <section className="mt-6 grid gap-5 lg:grid-cols-2">
        <CaseStudySection eyebrow="Q1 Plan" title="What I Would Do With a Real Team">
          Sequence the work as evaluation first, then recall and zero-result recovery, then personalization and merch scale. Engineering starts with instrumentation and judged queries, design focuses on facet ergonomics and explanation clarity, analytics owns metric definitions, and merchandising co-defines rule guardrails.
        </CaseStudySection>
        <CaseStudySection eyebrow="Semantic Search" title="Honest V1 Vector Layer">
          The prototype uses hand-authored attribute vectors over activity, feel, support, storage, value, and giftability. That is intentionally transparent for a small portfolio catalog; the V2 path is offline embeddings plus a learned ranker once enough query and click labels exist.
        </CaseStudySection>
      </section>

      <section className="mt-6 grid gap-5 lg:grid-cols-2">
        <CaseStudySection eyebrow="Risks" title="Tradeoffs and Safeguards">
          Relevance can be harmed by over-boosting campaigns, sparse attributes, ambiguous queries, and trend signals that are not durable. The MVP addresses this with explainable scores, relevance thresholds, query audits, and clear data boundaries.
        </CaseStudySection>
        <CaseStudySection eyebrow="Role Fit" title="Mapping to Senior PM Search and Elevation">
          This prototype demonstrates PM judgment across problem framing, retrieval quality, merch tooling, recommendation strategy, metric design, experimentation readiness, and stakeholder-safe transparency. It is intentionally lightweight technically, but complete enough to discuss product decisions with engineering, design, analytics, and merchandising.
        </CaseStudySection>
      </section>
    </div>
  );
}

function DiagramNode({ icon, title, detail }: { icon: React.ReactNode; title: string; detail: string }) {
  return (
    <div className="rounded-md border border-border bg-white p-4">
      <div className="flex items-center gap-2 text-sm font-semibold">
        <span className="grid h-8 w-8 place-items-center rounded-md bg-primary/10 text-primary [&>svg]:h-4 [&>svg]:w-4">{icon}</span>
        {title}
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{detail}</p>
    </div>
  );
}

function Roadmap({ title, items }: { title: string; items: string[] }) {
  return (
    <Card>
      <CardContent className="p-5">
        <h2 className="text-lg font-semibold tracking-normal">{title}</h2>
        <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function MetricTreeRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-white p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-primary">{label}</p>
      <p className="mt-1 text-sm text-muted-foreground">{value}</p>
    </div>
  );
}
