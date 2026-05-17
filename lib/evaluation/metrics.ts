import type { EvaluationQuery, JudgmentGrade } from "@/data/evaluationJudgments";
import type { RankedProduct } from "@/lib/search/ranking";
import { roundScore } from "@/lib/utils/score";

export type EvaluationMetricSummary = {
  ndcgAt5: number;
  mrr: number;
  precisionAt5: number;
  recallAt10: number;
  zeroResultRate: number;
  avgLatencyMs: number;
  queryCount: number;
};

export type EvaluationQueryResult = {
  query: EvaluationQuery;
  ranked: RankedProduct[];
  ndcgAt5: number;
  mrr: number;
  precisionAt5: number;
  recallAt10: number;
  zeroResult: boolean;
  latencyMs: number;
};

export type EvaluationRun = {
  label: string;
  summary: EvaluationMetricSummary;
  results: EvaluationQueryResult[];
};

type Ranker = (query: EvaluationQuery) => RankedProduct[];

function gradeMap(query: EvaluationQuery) {
  return new Map(query.judgments.map((judgment) => [judgment.productId, judgment.grade]));
}

function gain(grade: JudgmentGrade) {
  return 2 ** grade - 1;
}

function dcg(grades: JudgmentGrade[], k: number) {
  return grades.slice(0, k).reduce<number>((sum, grade, index) => {
    return sum + gain(grade) / Math.log2(index + 2);
  }, 0);
}

function ndcgAt(rankedGrades: JudgmentGrade[], idealGrades: JudgmentGrade[], k: number) {
  const ideal = dcg([...idealGrades].sort((a, b) => b - a), k);
  if (!ideal) return 0;
  return dcg(rankedGrades, k) / ideal;
}

function reciprocalRank(rankedGrades: JudgmentGrade[]) {
  const index = rankedGrades.findIndex((grade) => grade > 0);
  return index === -1 ? 0 : 1 / (index + 1);
}

function precisionAt(rankedGrades: JudgmentGrade[], k: number) {
  return rankedGrades.slice(0, k).filter((grade) => grade > 0).length / k;
}

function recallAt(rankedGrades: JudgmentGrade[], relevantCount: number, k: number) {
  if (!relevantCount) return 0;
  return rankedGrades.slice(0, k).filter((grade) => grade > 0).length / relevantCount;
}

function elapsedMs(start: number) {
  const end = typeof performance === "undefined" ? Date.now() : performance.now();
  return end - start;
}

function nowMs() {
  return typeof performance === "undefined" ? Date.now() : performance.now();
}

export function evaluateRanker(label: string, queries: EvaluationQuery[], ranker: Ranker): EvaluationRun {
  const results = queries.map((query) => {
    const start = nowMs();
    const ranked = ranker(query);
    const latencyMs = elapsedMs(start);
    const grades = gradeMap(query);
    const rankedGrades = ranked.map((item) => grades.get(item.product.id) ?? 0);
    const idealGrades = query.judgments.map((judgment) => judgment.grade);
    const relevantCount = query.judgments.filter((judgment) => judgment.grade > 0).length;
    const zeroResult = !ranked.some((item) => item.breakdown.finalScore >= 0.18);

    return {
      query,
      ranked,
      ndcgAt5: ndcgAt(rankedGrades, idealGrades, 5),
      mrr: reciprocalRank(rankedGrades),
      precisionAt5: precisionAt(rankedGrades, 5),
      recallAt10: recallAt(rankedGrades, relevantCount, 10),
      zeroResult,
      latencyMs
    };
  });

  const queryCount = Math.max(results.length, 1);
  const summary: EvaluationMetricSummary = {
    ndcgAt5: roundScore(results.reduce((sum, item) => sum + item.ndcgAt5, 0) / queryCount),
    mrr: roundScore(results.reduce((sum, item) => sum + item.mrr, 0) / queryCount),
    precisionAt5: roundScore(results.reduce((sum, item) => sum + item.precisionAt5, 0) / queryCount),
    recallAt10: roundScore(results.reduce((sum, item) => sum + item.recallAt10, 0) / queryCount),
    zeroResultRate: roundScore(results.filter((item) => item.zeroResult).length / queryCount),
    avgLatencyMs: roundScore(results.reduce((sum, item) => sum + item.latencyMs, 0) / queryCount, 2),
    queryCount: results.length
  };

  return { label, summary, results };
}

export function gradeForProduct(query: EvaluationQuery, productId: string) {
  return query.judgments.find((judgment) => judgment.productId === productId)?.grade ?? 0;
}
