import { evaluationQueries, type EvaluationQuery } from "@/data/evaluationJudgments";
import { defaultGuestProfile, guestProfiles } from "@/data/guestProfiles";
import { defaultMerchRules } from "@/data/merchRules";
import { products } from "@/data/products";
import { evaluateRanker, type EvaluationQueryResult, type EvaluationRun } from "@/lib/evaluation/metrics";
import { parseIntent } from "@/lib/search/intent";
import {
  baselineRankingWeights,
  defaultRankingWeights,
  rankProducts,
  type RankingWeights
} from "@/lib/search/ranking";
import { roundScore } from "@/lib/utils/score";

export type RankerPreset = {
  id: string;
  name: string;
  description: string;
  weights: RankingWeights;
  diversityEnabled?: boolean;
  merchRulesEnabled?: boolean;
};

export type AbTestResult = {
  control: EvaluationRun;
  variant: EvaluationRun;
  meanDelta: number;
  ciLow: number;
  ciHigh: number;
  pValue: number;
  resamples: number;
  wins: number;
  losses: number;
  ties: number;
  queryDeltas: Array<{
    query: string;
    controlNdcg: number;
    variantNdcg: number;
    delta: number;
  }>;
};

export const rankerPresets: RankerPreset[] = [
  {
    id: "baseline",
    name: "Baseline lexical",
    description: "Lexical-heavy control that behaves like a classic keyword ranker.",
    weights: baselineRankingWeights
  },
  {
    id: "current",
    name: "Current hybrid",
    description: "Balanced production-style ranker with lexical, semantic, attribute, quality, and availability signals.",
    weights: defaultRankingWeights,
    diversityEnabled: true
  },
  {
    id: "semantic-heavy",
    name: "Semantic-heavy",
    description: "Increases attribute-vector matching for softer natural-language and occasion queries.",
    weights: {
      lexicalRelevance: 0.16,
      semanticRelevance: 0.34,
      attributeMatch: 0.19,
      intentMatch: 0.11,
      productQuality: 0.08,
      availability: 0.04,
      personalization: 0.05,
      merchElevation: 0.03
    },
    diversityEnabled: true
  },
  {
    id: "attribute-strict",
    name: "Attribute-strict",
    description: "Raises structured category, type, color, price, support, and activity matching.",
    weights: {
      lexicalRelevance: 0.18,
      semanticRelevance: 0.14,
      attributeMatch: 0.34,
      intentMatch: 0.13,
      productQuality: 0.08,
      availability: 0.05,
      personalization: 0.04,
      merchElevation: 0.04
    },
    diversityEnabled: true
  },
  {
    id: "merch-aware",
    name: "Merch-aware guarded",
    description: "Applies default merch rules, then relies on relevance guardrails to block overreach.",
    weights: defaultRankingWeights,
    diversityEnabled: true,
    merchRulesEnabled: true
  }
];

function profileFor(query: EvaluationQuery) {
  return guestProfiles.find((profile) => profile.id === query.profileId) ?? defaultGuestProfile;
}

export function evaluatePreset(preset: RankerPreset, queries: EvaluationQuery[] = evaluationQueries): EvaluationRun {
  return evaluateRanker(preset.name, queries, (query) => {
    const intent = parseIntent(query.query);
    return rankProducts(products, query.query, {
      intent,
      guestProfile: profileFor(query),
      weights: preset.weights,
      guardrailsEnabled: true,
      merchRules: preset.merchRulesEnabled ? defaultMerchRules : [],
      diversityEnabled: preset.diversityEnabled
    });
  });
}

function seededRandom(seed = 42) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function percentile(values: number[], p: number) {
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.max(0, Math.floor((sorted.length - 1) * p)));
  return sorted[index] ?? 0;
}

function pairedDeltas(controlResults: EvaluationQueryResult[], variantResults: EvaluationQueryResult[]) {
  return controlResults.map((controlResult) => {
    const variantResult = variantResults.find((result) => result.query.id === controlResult.query.id);
    const variantNdcg = variantResult?.ndcgAt5 ?? 0;
    return {
      query: controlResult.query.query,
      controlNdcg: controlResult.ndcgAt5,
      variantNdcg,
      delta: variantNdcg - controlResult.ndcgAt5
    };
  });
}

export function runAbTest({
  controlId = "baseline",
  variantId = "current",
  resamples = 2000,
  seed = 42
}: {
  controlId?: string;
  variantId?: string;
  resamples?: number;
  seed?: number;
} = {}): AbTestResult {
  const controlPreset = rankerPresets.find((preset) => preset.id === controlId) ?? rankerPresets[0];
  const variantPreset = rankerPresets.find((preset) => preset.id === variantId) ?? rankerPresets[1];
  const control = evaluatePreset(controlPreset);
  const variant = evaluatePreset(variantPreset);
  const queryDeltas = pairedDeltas(control.results, variant.results);
  const deltas = queryDeltas.map((item) => item.delta);
  const meanDelta = deltas.reduce((sum, value) => sum + value, 0) / Math.max(1, deltas.length);
  const random = seededRandom(seed);
  const bootstrapped: number[] = [];

  for (let sample = 0; sample < resamples; sample += 1) {
    let sum = 0;
    for (let index = 0; index < deltas.length; index += 1) {
      sum += deltas[Math.floor(random() * deltas.length)] ?? 0;
    }
    bootstrapped.push(sum / Math.max(1, deltas.length));
  }

  const oppositeTail =
    meanDelta >= 0
      ? bootstrapped.filter((delta) => delta <= 0).length / resamples
      : bootstrapped.filter((delta) => delta >= 0).length / resamples;
  const pValue = Math.min(1, 2 * oppositeTail);

  return {
    control,
    variant,
    meanDelta: roundScore(meanDelta, 4),
    ciLow: roundScore(percentile(bootstrapped, 0.025), 4),
    ciHigh: roundScore(percentile(bootstrapped, 0.975), 4),
    pValue: roundScore(pValue, 4),
    resamples,
    wins: deltas.filter((delta) => delta > 0.001).length,
    losses: deltas.filter((delta) => delta < -0.001).length,
    ties: deltas.filter((delta) => Math.abs(delta) <= 0.001).length,
    queryDeltas: queryDeltas.sort((a, b) => a.delta - b.delta)
  };
}
