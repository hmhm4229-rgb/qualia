export function normalizeTag(t: string) {
  return (t ?? '').trim().replace(/\s+/g, ' ');
}

export function uniq<T>(arr: T[]) {
  return Array.from(new Set(arr));
}
