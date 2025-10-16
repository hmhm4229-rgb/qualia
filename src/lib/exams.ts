// src/lib/exams.ts
export type ExamId = "otsu4" | "takken" | "fp2";

export type SubjectOption = { key: string; label: string };

// 資格ごとの科目候補（keyはDBのsubjectCodeと一致させる）
export const SUBJECTS_BY_EXAM: Record<ExamId, SubjectOption[]> = {
  // 危険物 乙4
  otsu4: [
    { key: "law", label: "法令" },
    { key: "physchem", label: "物理・化学" },
    { key: "property_fire", label: "性質・消火" }
  ],
  // 宅建
  takken: [
    { key: "civil_law", label: "民法" },
    { key: "real_estate_law", label: "宅建業法" },
    { key: "legal_restrictions", label: "法令上の制限" },
    { key: "tax_appraisal", label: "税・鑑定" }
  ],
  // FP2級
  fp2: [
    { key: "life_risk", label: "ライフプラン/リスク" },
    { key: "financial_assets", label: "金融資産運用" },
    { key: "tax_planning", label: "タックスプランニング" },
    { key: "real_estate", label: "不動産" },
    { key: "inheritance", label: "相続/事業承継" }
  ]
};

export const EXAMS: { id: ExamId; label: string }[] = [
  { id: "otsu4", label: "危険物 乙4" },
  { id: "takken", label: "宅建" },
  { id: "fp2", label: "FP2級" }
];

export function getSubjects(exam: ExamId): SubjectOption[] {
  return SUBJECTS_BY_EXAM[exam] ?? [];
}
