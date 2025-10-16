// 試験定義（コードベース）
export const EXAMS = [
  { slug: 'otsu4', nameJa: '危険物 乙4' },
  { slug: 'rea', nameJa: '宅建' },
  { slug: 'fp2', nameJa: 'FP2級' },
] as const;

// 科目定義（コードベース）
// UIは日本語、内部処理はコード固定
export const SUBJECTS = {
  otsu4: [
    { code: 'law', nameJa: '法令' },
    { code: 'physchem', nameJa: '物理・化学' },
    { code: 'property_fire', nameJa: '性質・消火' },
  ],
  rea: [
    { code: 'civil_law', nameJa: '民法' },
    { code: 'real_estate_law', nameJa: '宅建業法' },
    { code: 'legal_restrictions', nameJa: '法令上の制限' },
    { code: 'tax_appraisal', nameJa: '税・鑑定' },
  ],
  fp2: [
    { code: 'life_risk', nameJa: 'ライフプラン/リスク' },
    { code: 'financial_assets', nameJa: '金融資産運用' },
    { code: 'tax_planning', nameJa: 'タックスプランニング' },
    { code: 'real_estate', nameJa: '不動産' },
    { code: 'inheritance', nameJa: '相続/事業承継' },
  ],
} as const;

// 日本語 → コード変換マップ（シード投入時用）
export const SUBJECT_NAME_TO_CODE: Record<string, string> = {
  // 乙4
  '法令': 'law',
  '物理・化学': 'physchem',
  '性質・消火': 'property_fire',
  // 宅建
  '民法': 'civil_law',
  '宅建業法': 'real_estate_law',
  '法令上の制限': 'legal_restrictions',
  '税・鑑定': 'tax_appraisal',
  // FP2級
  'ライフプラン/リスク': 'life_risk',
  '金融資産運用': 'financial_assets',
  'タックスプランニング': 'tax_planning',
  '不動産': 'real_estate',
  '相続/事業承継': 'inheritance',
};

// コード → 日本語変換（表示用）
export function getSubjectNameJa(examSlug: string, subjectCode: string): string {
  const subjects = SUBJECTS[examSlug as keyof typeof SUBJECTS];
  if (!subjects) return subjectCode;
  const found = subjects.find(s => s.code === subjectCode);
  return found?.nameJa ?? subjectCode;
}

// 試験の日本語名取得
export function getExamNameJa(examSlug: string): string {
  const exam = EXAMS.find(e => e.slug === examSlug);
  return exam?.nameJa ?? examSlug;
}
