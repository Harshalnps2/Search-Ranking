import type { QueryIntent } from "@/lib/search/intent";
import { activitySynonyms, categorySynonyms, collectionSynonyms, colorSynonyms, featureSynonyms, typeSynonyms } from "@/lib/search/synonyms";
import { tokenize, unique } from "@/lib/utils/normalize";

const searchVocabulary = unique(
  [
    ...Object.keys(activitySynonyms),
    ...Object.values(activitySynonyms).flat(),
    ...Object.keys(categorySynonyms),
    ...Object.values(categorySynonyms).flat(),
    ...Object.keys(collectionSynonyms),
    ...Object.values(collectionSynonyms).flat(),
    ...Object.keys(colorSynonyms),
    ...Object.values(colorSynonyms).flat(),
    ...Object.keys(featureSynonyms),
    ...Object.values(featureSynonyms).flat(),
    ...Object.keys(typeSynonyms),
    ...Object.values(typeSynonyms).flat()
  ].flatMap((term) => tokenize(term))
);

function editDistance(a: string, b: string) {
  const matrix = Array.from({ length: a.length + 1 }, (_, row) =>
    Array.from({ length: b.length + 1 }, (_, column) => (row === 0 ? column : column === 0 ? row : 0))
  );

  for (let row = 1; row <= a.length; row += 1) {
    for (let column = 1; column <= b.length; column += 1) {
      const cost = a[row - 1] === b[column - 1] ? 0 : 1;
      matrix[row][column] = Math.min(
        matrix[row - 1][column] + 1,
        matrix[row][column - 1] + 1,
        matrix[row - 1][column - 1] + cost
      );
    }
  }

  return matrix[a.length][b.length];
}

export function suggestSpellingCorrection(query: string) {
  const tokens = tokenize(query);
  const corrected = tokens.map((token) => {
    if (token.length <= 3 || searchVocabulary.includes(token)) return token;
    const best = searchVocabulary
      .map((candidate) => ({ candidate, distance: editDistance(token, candidate) }))
      .filter((item) => item.distance <= Math.max(1, Math.floor(token.length / 4)))
      .sort((a, b) => a.distance - b.distance || a.candidate.length - b.candidate.length)[0];
    return best?.candidate ?? token;
  });

  const next = corrected.join(" ");
  return next !== tokens.join(" ") ? next : undefined;
}

function matchingSynonyms(intent: QueryIntent) {
  const terms: string[] = [];
  intent.activity?.forEach((activity) => terms.push(...(activitySynonyms[activity] ?? []).slice(0, 3)));
  if (intent.category) terms.push(...(categorySynonyms[intent.category] ?? []).slice(0, 3));
  if (intent.productType) terms.push(...(typeSynonyms[intent.productType] ?? []).slice(0, 3));
  if (intent.collection) terms.push(...(collectionSynonyms[intent.collection] ?? []).slice(0, 3));
  if (intent.colorFamily) terms.push(...(colorSynonyms[intent.colorFamily] ?? []).slice(0, 3));
  intent.featureIntent?.forEach((feature) => terms.push(...(featureSynonyms[feature] ?? []).slice(0, 2)));
  return unique(terms).filter((term) => !intent.normalizedQuery.includes(term)).slice(0, 8);
}

export function buildQueryAssistance({
  query,
  intent,
  exactResultCount,
  topScore
}: {
  query: string;
  intent: QueryIntent;
  exactResultCount: number;
  topScore?: number;
}) {
  const correctedQuery = suggestSpellingCorrection(query);
  const synonymExpansions = matchingSynonyms(intent);
  const lowConfidence = exactResultCount === 0 || (topScore ?? 0) < 0.24;

  return {
    correctedQuery,
    synonymExpansions,
    lowConfidence,
    headline: exactResultCount === 0 ? "No exact matches after filters" : lowConfidence ? "Low-confidence match" : undefined
  };
}
