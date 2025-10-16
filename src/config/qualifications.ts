// 資格マスタ定義（英語表記は使わず、nameJa/nameFullJaを表示）
export const QUALS = {
  otsu4: {
    slug: 'otsu4',
    nameJa: '危険物 乙4',
    nameFullJa: '危険物取扱者 乙種第4類',
    subjectsJa: ['法令', '物理・化学', '性質・消火'],
  },
  rea: {
    slug: 'rea',
    nameJa: '宅建',
    nameFullJa: '宅地建物取引士',
    subjectsJa: ['民法', '宅建業法', '法令上の制限', '税・鑑定'],
  },
  fp2: {
    slug: 'fp2',
    nameJa: 'FP2級',
    nameFullJa: 'ファイナンシャル・プランニング技能検定2級',
    subjectsJa: ['ライフプラン/リスク', '金融資産運用', 'タックスプランニング', '不動産', '相続/事業承継'],
  },
} as const;

export type QualSlug = keyof typeof QUALS;

// 資格スラッグの取得（デフォルトは otsu4）
export function getQualSlug(slug: string | null | undefined): QualSlug {
  if (slug === 'rea' || slug === 'fp2') return slug;
  return 'otsu4';
}

// 資格情報の取得
export function getQualInfo(slug: string | null | undefined) {
  const s = getQualSlug(slug);
  return QUALS[s];
}
