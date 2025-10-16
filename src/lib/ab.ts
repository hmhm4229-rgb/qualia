export type Variant = 'A'|'B';

export function getPricingVariantClient(): Variant {
  if (typeof document === 'undefined') return 'A';
  const m = document.cookie.match(/(?:^|;\s*)ab_pricing=([AB])/);
  return (m?.[1] === 'B') ? 'B' : 'A';
}

export function setPricingVariantClient(variant: Variant) {
  if (typeof document === 'undefined') return;
  document.cookie = `ab_pricing=${variant}; Max-Age=${60*60*24*90}; Path=/; SameSite=Lax`;
}
