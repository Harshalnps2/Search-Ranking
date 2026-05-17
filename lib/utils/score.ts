export function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

export function roundScore(value: number, decimals = 3) {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function overlapScore(a: string[], b: string[]) {
  if (!a.length || !b.length) return 0;
  const setA = new Set(a.map((item) => item.toLowerCase()));
  const setB = new Set(b.map((item) => item.toLowerCase()));
  const overlap = [...setA].filter((item) => setB.has(item)).length;
  return overlap / Math.max(setA.size, setB.size);
}

export function priceProximity(a: number, b: number) {
  if (a === b) return 1;
  const delta = Math.abs(a - b);
  return clamp(1 - delta / Math.max(a, b, 1));
}
