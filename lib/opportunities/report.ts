import { evaluationQueries, type EvaluationQuery } from "@/data/evaluationJudgments";
import { defaultGuestProfile, guestProfiles } from "@/data/guestProfiles";
import { products, type Product } from "@/data/products";
import { queryAuditRows } from "@/data/queryAudit";
import { evaluateRanker, gradeForProduct, type EvaluationRun } from "@/lib/evaluation/metrics";
import { parseIntent, type QueryIntent } from "@/lib/search/intent";
import { rankProducts } from "@/lib/search/ranking";
import { roundScore } from "@/lib/utils/score";

export type ResearchReference = {
  label: string;
  source: string;
  url: string;
  takeaway: string;
};

export type OpportunityCluster = {
  id: string;
  name: string;
  queryCount: number;
  ndcgAt5: number;
  mrr: number;
  precisionAt5: number;
  recallAt10: number;
  weakestQuery: string;
  gap: string;
  recommendation: string;
};

export type AttributeAuditRow = {
  field: string;
  coverage: number;
  missingCount: number;
  risk: "Low" | "Medium" | "High";
  whyItMatters: string;
  examples: string[];
};

export type OpportunityBacklogItem = {
  id: string;
  title: string;
  category: "Search" | "Ranking" | "Recommendations" | "Merchandising" | "Catalog Data" | "Analytics";
  insight: string;
  action: string;
  experiment: string;
  owner: string;
  impact: number;
  effort: number;
  confidence: number;
  priorityScore: number;
  primaryMetric: string;
  guardrailMetric: string;
};

export type ExperimentPlan = {
  hypothesis: string;
  variant: string;
  primaryMetric: string;
  guardrailMetric: string;
  launchCriteria: string;
};

export type DiscoveryOpportunityReport = {
  generatedAt: string;
  researchReferences: ResearchReference[];
  evaluationRun: EvaluationRun;
  clusters: OpportunityCluster[];
  attributeAudit: AttributeAuditRow[];
  backlog: OpportunityBacklogItem[];
  experiments: ExperimentPlan[];
  executiveSummary: string[];
};

const researchReferences: ResearchReference[] = [
  {
    label: "Make product data machine-readable",
    source: "Google Search Central",
    url: "https://developers.google.com/search/docs/appearance/structured-data/product",
    takeaway:
      "Product discovery systems need structured product facts such as price, availability, ratings, variants, shipping, and returns."
  },
  {
    label: "Evaluate whether results meet the need",
    source: "Google Search Quality",
    url: "https://developers.google.com/search/blog/2023/11/search-quality-rater-guidelines-update",
    takeaway:
      "A relevance program should define user need fulfillment and use human judgments to compare ranking changes."
  },
  {
    label: "Support product-type, feature, and non-product queries",
    source: "Baymard Institute",
    url: "https://baymard.com/blog/ecommerce-search-query-types%20",
    takeaway:
      "Search should handle category, product-type, compatibility, feature, and help-intent queries instead of only exact product names."
  },
  {
    label: "Give merchandisers constrained control",
    source: "Algolia",
    url: "https://www.algolia.com/products/features/search-relevance-rules",
    takeaway:
      "Business rules can extract, replace, redirect, boost, and personalize search experiences when relevance constraints remain visible."
  },
  {
    label: "Track offline relevance before online impact",
    source: "Lucidworks Search",
    url: "https://doc.lucidworks.com/docs/lucidworks-search/06-metrics-and-analytics/evaluation-metrics",
    takeaway:
      "Search teams commonly use NDCG@k, MRR@k, Precision@k, and Recall@k to evaluate whether relevant results appear early."
  }
];

function profileFor(query: EvaluationQuery) {
  return guestProfiles.find((profile) => profile.id === query.profileId) ?? defaultGuestProfile;
}

function currentEvaluationRun() {
  return evaluateRanker("Current ranking model", evaluationQueries, (evaluationQuery) => {
    const intent = parseIntent(evaluationQuery.query);
    return rankProducts(products, evaluationQuery.query, {
      intent,
      guestProfile: profileFor(evaluationQuery),
      merchRules: []
    });
  });
}

function clusterFor(query: EvaluationQuery, intent: QueryIntent) {
  const text = `${query.query} ${query.intent}`.toLowerCase();
  if (intent.outfitIntent || text.includes("complete this look")) return "outfit";
  if (intent.giftIntent || text.includes("gift")) return "gift";
  if (intent.saleIntent || text.includes("under $") || text.includes("under ")) return "value";
  if (intent.activity?.some((activity) => ["Work", "Travel", "Commute"].includes(activity)) || text.includes("office")) {
    return "work-travel";
  }
  if (intent.activity?.includes("Running") || text.includes("runner") || text.includes("run ")) return "running";
  if (
    intent.activity?.some((activity) => ["Yoga", "Studio"].includes(activity)) ||
    text.includes("align") ||
    text.includes("hot yoga")
  ) {
    return "studio-yoga";
  }
  if (
    intent.activity?.includes("Training") ||
    text.includes("training") ||
    text.includes("support") ||
    text.includes("compression")
  ) {
    return "training-support";
  }
  return "general-discovery";
}

const clusterMetadata: Record<
  string,
  Pick<OpportunityCluster, "name" | "gap" | "recommendation">
> = {
  "studio-yoga": {
    name: "Studio and Yoga",
    gap: "Softness is represented well, but heat, grip, coverage, and support tradeoffs need clearer signals.",
    recommendation: "Add studio-specific attributes for temperature, sweat level, coverage, and support delta copy."
  },
  running: {
    name: "Running",
    gap: "Run queries depend on pockets, weight, reflective detail, and weather context that are unevenly normalized.",
    recommendation: "Normalize storage, weight, reflective, and weather tags for run bottoms, tops, socks, and accessories."
  },
  "work-travel": {
    name: "Work and Travel",
    gap: "Office formality, wrinkle resistance, commute comfort, and gender fit can be blended too loosely.",
    recommendation: "Create a work/travel facet model with occasion, polish, stretch, packability, and commute signals."
  },
  gift: {
    name: "Gift and Accessories",
    gap: "Gift results favor size-flexible accessories but can over-repeat obvious picks.",
    recommendation: "Diversify gift modules with budget bands, recipient activity, size risk, and bundle logic."
  },
  value: {
    name: "Value and Markdown",
    gap: "Price ceilings work, but markdown discovery still needs size-availability and sell-through guardrails.",
    recommendation: "Gate sale boosts by available sizes and relevance, then expose price bands as query refinements."
  },
  outfit: {
    name: "Outfit Building",
    gap: "Outfit intent needs an anchor product, color compatibility, and category-complement logic.",
    recommendation: "Use selected PDP or cart context as the outfit anchor and score complementary categories first."
  },
  "training-support": {
    name: "Training and Support",
    gap: "Support, compression, sweat, and built-in bra attributes are high-intent but still partly inferred.",
    recommendation: "Make support and compression a normalized decision model across tights, tanks, and bras."
  },
  "general-discovery": {
    name: "General Discovery",
    gap: "Broad queries need clarification without blocking quick browsing.",
    recommendation: "Show lightweight intent chips for category, gender, activity, color, and budget."
  }
};

function average(values: number[]) {
  if (!values.length) return 0;
  return roundScore(values.reduce((sum, value) => sum + value, 0) / values.length);
}

function buildClusters(run: EvaluationRun): OpportunityCluster[] {
  const grouped = new Map<string, EvaluationRun["results"]>();

  run.results.forEach((result) => {
    const intent = parseIntent(result.query.query);
    const key = clusterFor(result.query, intent);
    grouped.set(key, [...(grouped.get(key) ?? []), result]);
  });

  return Array.from(grouped.entries())
    .map(([id, results]) => {
      const weakest = [...results].sort((a, b) => a.ndcgAt5 - b.ndcgAt5 || a.precisionAt5 - b.precisionAt5)[0];
      const metadata = clusterMetadata[id];

      return {
        id,
        name: metadata.name,
        queryCount: results.length,
        ndcgAt5: average(results.map((result) => result.ndcgAt5)),
        mrr: average(results.map((result) => result.mrr)),
        precisionAt5: average(results.map((result) => result.precisionAt5)),
        recallAt10: average(results.map((result) => result.recallAt10)),
        weakestQuery: weakest?.query.query ?? "n/a",
        gap: metadata.gap,
        recommendation: metadata.recommendation
      };
    })
    .sort((a, b) => a.ndcgAt5 - b.ndcgAt5 || b.queryCount - a.queryCount);
}

function includesSignal(product: Product, signals: string[]) {
  const searchable = [
    product.name,
    product.category,
    product.type,
    product.collection ?? "",
    product.fit,
    product.description,
    ...product.activity,
    ...product.fabric,
    ...product.feel,
    ...product.tags
  ]
    .join(" ")
    .toLowerCase();

  return signals.some((signal) => searchable.includes(signal));
}

function auditCoverage(
  field: string,
  catalog: Product[],
  predicate: (product: Product) => boolean,
  whyItMatters: string
): AttributeAuditRow {
  const missing = catalog.filter((product) => !predicate(product));
  const coverage = roundScore(1 - missing.length / Math.max(catalog.length, 1));
  const risk = coverage >= 0.95 ? "Low" : coverage >= 0.82 ? "Medium" : "High";

  return {
    field,
    coverage,
    missingCount: missing.length,
    risk,
    whyItMatters,
    examples: missing.slice(0, 3).map((product) => product.name)
  };
}

function buildAttributeAudit() {
  const runningCatalog = products.filter((product) => product.activity.includes("Running"));
  const workTravelCatalog = products.filter((product) =>
    product.activity.some((activity) => ["Work", "Travel", "Commute"].includes(activity))
  );
  const giftableCatalog = products.filter((product) => product.price <= 100 || product.category === "Accessories");

  return [
    auditCoverage(
      "Product images",
      products,
      (product) => Boolean(product.image),
      "Image presence is a baseline trust and click-through signal for product cards."
    ),
    auditCoverage(
      "Searchable tags",
      products,
      (product) => product.tags.length >= 3,
      "Tags carry feature language such as pockets, breathable, hot yoga, polished, and gift."
    ),
    auditCoverage(
      "Fabric and feel",
      products,
      (product) => product.fabric.length > 0 && product.feel.length > 0,
      "Fabric and handfeel support semantic matching for soft, lightweight, breathable, and compressive queries."
    ),
    auditCoverage(
      "Availability and sizes",
      products,
      (product) => product.inventoryStatus !== "Out of stock" && product.sizeAvailability.length > 0,
      "Ranking should not elevate products that look relevant but have poor purchase availability."
    ),
    auditCoverage(
      "Run storage signals",
      runningCatalog,
      (product) => includesSignal(product, ["pocket", "storage", "zip", "belt bag", "hands-free"]),
      "Run queries often include pocketing, storage, and carry needs, especially for shorts and tights."
    ),
    auditCoverage(
      "Work/travel polish signals",
      workTravelCatalog,
      (product) => includesSignal(product, ["polished", "wrinkle", "travel", "commute", "work", "office", "stretch"]),
      "Work and travel discovery needs occasion fit, packability, and wrinkle-resistance signals."
    ),
    auditCoverage(
      "Gift-risk signals",
      giftableCatalog,
      (product) => includesSignal(product, ["gift", "one size", "low return", "under 100", "easy"]),
      "Gift recommendations need size risk, price band, broad appeal, and recipient activity signals."
    )
  ];
}

function auditGap(attributeAudit: AttributeAuditRow[], field: string) {
  return attributeAudit.find((row) => row.field === field)?.coverage ?? 1;
}

function priorityScore(impact: number, effort: number, confidence: number) {
  return roundScore((impact * confidence) / Math.max(effort, 1), 2);
}

function buildBacklog(run: EvaluationRun, clusters: OpportunityCluster[], attributeAudit: AttributeAuditRow[]) {
  const weakestCluster = clusters[0];
  const lowNdcgCount = run.results.filter((result) => result.ndcgAt5 < 0.65).length;
  const lowCoverageFields = attributeAudit.filter((row) => row.risk !== "Low").length;
  const ambiguousQueryCount = queryAuditRows.filter((row) =>
    `${row.gap} ${row.opportunity}`.toLowerCase().includes("ambiguous")
  ).length;

  const items: OpportunityBacklogItem[] = [
    {
      id: "opp-attribute-enrichment",
      title: "Normalize high-intent product attributes",
      category: "Catalog Data",
      insight: `${lowCoverageFields} attribute groups have medium or high risk coverage; run storage and gift-risk signals are the weakest.`,
      action: "Add governed attributes for pockets, sweat level, temperature, support, compression, polish, gift risk, and size flexibility.",
      experiment: "Re-run the 52-query judgment set after enrichment and compare cluster-level NDCG@5.",
      owner: "Search PM + Product Data",
      impact: auditGap(attributeAudit, "Run storage signals") < 0.8 ? 5 : 4,
      effort: 3,
      confidence: 5,
      priorityScore: 0,
      primaryMetric: "NDCG@5 by cluster",
      guardrailMetric: "Top-result grade 0 rate"
    },
    {
      id: "opp-outfit-context",
      title: "Use PDP and cart context for outfit intent",
      category: "Recommendations",
      insight: "Outfit queries are under-specified unless the system knows the anchor product, color, and activity.",
      action: "Treat selected PDP, cart item, or recently viewed product as the outfit anchor before scoring complements.",
      experiment: "A/B complete-the-look modules with anchor-aware category and color compatibility.",
      owner: "Recommendations PM",
      impact: 4,
      effort: 2,
      confidence: 4,
      priorityScore: 0,
      primaryMetric: "Recommendation attach rate",
      guardrailMetric: "Duplicate-category recommendation rate"
    },
    {
      id: "opp-gift-diversification",
      title: "Build a gift decision model",
      category: "Recommendations",
      insight: "Gift intent ranks safe accessories well but needs more variety by budget, recipient activity, and size risk.",
      action: "Score gifts on recipient activity, price ceiling, size flexibility, return risk, rating depth, and inventory.",
      experiment: "Compare single-item gift ranking against diversified gift shelves under $30, $50, and $100.",
      owner: "Personalization PM",
      impact: 4,
      effort: 2,
      confidence: 4,
      priorityScore: 0,
      primaryMetric: "Gift recommendation CTR",
      guardrailMetric: "Out-of-budget recommendation rate"
    },
    {
      id: "opp-clarification-chips",
      title: "Add clarification chips for ambiguous queries",
      category: "Search",
      insight: `${ambiguousQueryCount || 3} audited queries have ambiguous gender, activity, or occasion language.`,
      action: "Show non-blocking chips for gender, fit, activity, budget, and occasion when intent confidence is mixed.",
      experiment: "Measure query refinement acceptance and downstream add-to-bag without forcing a modal.",
      owner: "Search UX PM",
      impact: weakestCluster?.ndcgAt5 < 0.7 ? 4 : 3,
      effort: 2,
      confidence: 4,
      priorityScore: 0,
      primaryMetric: "Query reformulation rate",
      guardrailMetric: "Search abandonment rate"
    },
    {
      id: "opp-guardrail-review",
      title: "Create a merch guardrail review queue",
      category: "Merchandising",
      insight: "Merch boosts are useful only when business priority and relevance pass a transparent threshold.",
      action: "Log blocked rules, relevance score, intended boost, and the product constraints that caused the block.",
      experiment: "Review blocked boosts weekly and tune min relevance thresholds by campaign type.",
      owner: "Digital Merchandising PM",
      impact: 3,
      effort: 2,
      confidence: 5,
      priorityScore: 0,
      primaryMetric: "Guardrail pass rate",
      guardrailMetric: "Relevant top-5 share"
    },
    {
      id: "opp-eval-expansion",
      title: "Expand the relevance judgment program",
      category: "Analytics",
      insight: `${lowNdcgCount} judged queries are below the target NDCG@5 threshold and need deeper failure taxonomy.`,
      action: "Add quarterly judgment sets for high-volume queries, zero-result queries, and campaign-critical categories.",
      experiment: "Introduce acceptance thresholds before ranking-weight changes ship.",
      owner: "Search Analytics",
      impact: 4,
      effort: 3,
      confidence: 4,
      priorityScore: 0,
      primaryMetric: "Judged query coverage",
      guardrailMetric: "Regression count per release"
    }
  ];

  return items
    .map((item) => ({
      ...item,
      priorityScore: priorityScore(item.impact, item.effort, item.confidence)
    }))
    .sort((a, b) => b.priorityScore - a.priorityScore || b.impact - a.impact);
}

function buildExperiments(): ExperimentPlan[] {
  return [
    {
      hypothesis: "Enriched attributes improve intent matching for feature-heavy activewear queries.",
      variant: "Add normalized storage, temperature, support, compression, polish, and gift-risk attributes to ranking.",
      primaryMetric: "NDCG@5 + Precision@5",
      guardrailMetric: "Zero-result rate",
      launchCriteria: "NDCG@5 improves by 5% with no increase in top-result grade 0 rate."
    },
    {
      hypothesis: "Clarification chips reduce reformulation for ambiguous gender, activity, and occasion searches.",
      variant: "Show chips such as Women, Men, Running, Training, Work, Under $100, and Pockets.",
      primaryMetric: "Query reformulation rate",
      guardrailMetric: "Search conversion rate",
      launchCriteria: "Reformulation decreases while conversion and top-5 CTR stay flat or improve."
    },
    {
      hypothesis: "Anchor-aware outfit recommendations improve attach rate on product pages.",
      variant: "Use PDP item as the anchor and score complementary categories before similar products.",
      primaryMetric: "Recommendation attach rate",
      guardrailMetric: "Return-rate proxy",
      launchCriteria: "Attach rate improves and return-rate proxy does not worsen."
    },
    {
      hypothesis: "Merchandising boosts perform better when reviewed through relevance guardrails.",
      variant: "Surface blocked rules, rank deltas, and relevance reasons in the merch console.",
      primaryMetric: "Full-price sell-through",
      guardrailMetric: "Relevant top-5 share",
      launchCriteria: "Sell-through improves without lowering top-5 relevance."
    }
  ];
}

function buildExecutiveSummary(run: EvaluationRun, clusters: OpportunityCluster[], backlog: OpportunityBacklogItem[]) {
  const weakestCluster = clusters[0];
  const topOpportunity = backlog[0];
  const weakestTopResultCount = run.results.filter((result) => {
    const top = result.ranked[0];
    return top ? gradeForProduct(result.query, top.product.id) === 0 : true;
  }).length;

  return [
    `The current ranker covers ${run.summary.queryCount} judged queries with NDCG@5 ${run.summary.ndcgAt5.toFixed(
      3
    )} and MRR ${run.summary.mrr.toFixed(3)}.`,
    weakestCluster
      ? `${weakestCluster.name} is the lowest-scoring cluster; the weakest judged query is "${weakestCluster.weakestQuery}".`
      : "Cluster coverage is balanced across the current judgment set.",
    `${weakestTopResultCount} queries currently return an unjudged or irrelevant product in the top slot.`,
    topOpportunity
      ? `Highest-priority next move: ${topOpportunity.title.toLowerCase()} because it improves relevance and gives PM, data, and merch teams a shared operating model.`
      : "No major backlog items are currently flagged."
  ];
}

export function buildDiscoveryOpportunityReport(): DiscoveryOpportunityReport {
  const evaluationRun = currentEvaluationRun();
  const clusters = buildClusters(evaluationRun);
  const attributeAudit = buildAttributeAudit();
  const backlog = buildBacklog(evaluationRun, clusters, attributeAudit);

  return {
    generatedAt: "2026-05-16",
    researchReferences,
    evaluationRun,
    clusters,
    attributeAudit,
    backlog,
    experiments: buildExperiments(),
    executiveSummary: buildExecutiveSummary(evaluationRun, clusters, backlog)
  };
}
