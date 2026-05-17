export type MetricCard = {
  label: string;
  value: string;
  delta: string;
  tone: "good" | "watch" | "neutral";
};

export const discoveryMetrics: MetricCard[] = [
  { label: "Search conversion rate", value: "9.4%", delta: "+1.6 pts vs baseline", tone: "good" },
  { label: "Zero-result rate", value: "3.9%", delta: "-1.5 pts", tone: "good" },
  { label: "Query reformulation rate", value: "14.6%", delta: "-3.6 pts", tone: "good" },
  { label: "Top-5 CTR", value: "31.8%", delta: "+4.2 pts", tone: "good" },
  { label: "Add-to-bag rate", value: "12.1%", delta: "+2.0 pts", tone: "good" },
  { label: "Recommendation CTR", value: "13.6%", delta: "+2.8 pts", tone: "good" },
  { label: "Recommendation attach rate", value: "5.9%", delta: "+1.1 pts", tone: "good" },
  { label: "Revenue per search session", value: "$8.72", delta: "+$0.84", tone: "good" },
  { label: "Full-price sell-through", value: "67.4%", delta: "+2.3 pts", tone: "good" },
  { label: "Return-rate proxy", value: "8.8%", delta: "-0.4 pts", tone: "neutral" },
  { label: "Guardrail pass rate", value: "94.2%", delta: "Watch boosted campaigns", tone: "watch" }
];
