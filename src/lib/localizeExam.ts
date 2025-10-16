/**
 * Localize exam/qualification names for display
 * @param title - The exam title (usually in English)
 * @param locale - The target locale ('ja' or 'en')
 * @returns Localized exam name
 */
export function localizeExamName(title: string, locale: string): string {
  if (locale !== 'ja') return title;

  const map: Record<string, string> = {
    'Hazmat (Class Otsu-4)': '危険物取扱者 乙種第4類',
    'hazmat': '危険物取扱者 乙種第4類',
    'otsu4': '危険物取扱者 乙種第4類',
    'Real Estate Agent': '宅地建物取引士',
    'takken': '宅地建物取引士',
    'FP Level 2': 'ファイナンシャル・プランニング技能士2級',
    'fp2': 'ファイナンシャル・プランニング技能士2級',
  };

  // Exact match first
  if (map[title]) return map[title];

  // Case-insensitive partial match
  const hit = Object.entries(map).find(([en]) =>
    title.toLowerCase().includes(en.toLowerCase())
  );

  return hit ? hit[1] : title;
}

/**
 * Get localized exam name by slug
 */
export function getExamNameBySlug(slug: string, locale: string): string {
  const slugMap: Record<string, { ja: string; en: string }> = {
    otsu4: {
      ja: '危険物取扱者 乙種第4類',
      en: 'Hazmat (Class Otsu-4)',
    },
    takken: {
      ja: '宅地建物取引士',
      en: 'Real Estate Agent',
    },
    fp2: {
      ja: 'ファイナンシャル・プランニング技能士2級',
      en: 'FP Level 2',
    },
  };

  return slugMap[slug]?.[locale as 'ja' | 'en'] || slug;
}
