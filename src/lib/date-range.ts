export function parseDateRangeJST(from?: string | null, to?: string | null) {
  const tz = 'Asia/Tokyo';

  function normalize(input?: string | null) {
    if (!input) return null;
    const base = new Date(`${input}T00:00:00`);
    const localized = new Date(base.toLocaleString('ja-JP', { timeZone: tz }));
    return Number.isNaN(localized.getTime()) ? null : localized;
  }

  const gte = normalize(from);
  const lt = normalize(to);
  if (lt) {
    lt.setDate(lt.getDate() + 1);
  }

  return { gte, lt };
}
