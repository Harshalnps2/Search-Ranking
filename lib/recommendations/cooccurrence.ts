import { syntheticCooccurrenceSessions } from "@/data/sessionCooccurrence";
import { roundScore } from "@/lib/utils/score";

export function cooccurrenceScore(baseProductId: string, candidateProductId: string) {
  const baseSessions = syntheticCooccurrenceSessions.filter((session) => session.includes(baseProductId));
  if (!baseSessions.length || baseProductId === candidateProductId) return 0;
  const together = baseSessions.filter((session) => session.includes(candidateProductId)).length;
  return roundScore(together / baseSessions.length);
}

export function cooccurrenceEvidence(baseProductId: string, candidateProductId: string) {
  const score = cooccurrenceScore(baseProductId, candidateProductId);
  if (score >= 0.5) return "Completes the look with a strong synthetic co-view signal.";
  if (score > 0) return "Pairs with this item in the synthetic session matrix.";
  return undefined;
}
