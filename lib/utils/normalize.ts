export function normalizeText(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9$.\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenize(value: string) {
  return normalizeText(value)
    .split(/[\s-]+/)
    .map((token) => token.trim())
    .filter(Boolean);
}

export function unique<T>(values: T[]) {
  return Array.from(new Set(values));
}

export function includesAny(text: string, values: string[]) {
  const normalized = normalizeText(text);
  return values.some((value) => {
    const term = normalizeText(value);
    if (!term) return false;
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/[\s-]+/g, "[\\s-]+");
    return new RegExp(`(^|[\\s-])${escaped}($|[\\s-])`).test(normalized);
  });
}
