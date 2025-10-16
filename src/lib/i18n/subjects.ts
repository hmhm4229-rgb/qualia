// src/lib/i18n/subjects.ts
// どんな入力でも日本語表示にできるように、表記ゆれを全部吸収する
type SubjectKey = string;

/** 正規化：前後空白・連続空白・記号・大文字小文字を吸収 */
function normalize(key: string): string {
  return (key ?? "")
    .toString()
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[_-]+/g, " ")
    .toLowerCase();
}

/** 英語/定数/スラッグ → 日本語 の総合マップ（必要に応じて追加） */
const JA_MAP: Record<string, string> = {
  // Law
  "law": "法令",
  "#law": "法令",

  // Physical Chemistry
  "physical chemistry": "物理・化学",
  "physicalchemistry": "物理・化学",
  "physchem": "物理・化学",
  "#physchem": "物理・化学",
  "physical chemistry (physchem)": "物理・化学",
  "phsyical chemistry": "物理・化学", // 綴りミス吸収
  "phycial chemistry": "物理・化学",

  // Properties & Extinguishment
  "properties & extinguishment": "性質・消火",
  "properties and extinguishment": "性質・消火",
  "properties extinguishment": "性質・消火",
  "props": "性質・消火",
  "#props": "性質・消火",
  "property fire": "性質・消火",
  "property_fire": "性質・消火",

  // Safety Handling
  "safety handling": "取扱い・保管",
  "handling": "取扱い・保管",

  // Others
  "others": "その他",

  // SRS/復習
  "srs": "復習（SRS）",
  "#srs": "復習（SRS）",

  // 弱点
  "wk": "弱点",
  "#wk": "弱点",
};

/** 日本語ラベルを返す（未対応キーは元文字列を返す） */
export function subjectLabelJA(raw: SubjectKey): string {
  const n = normalize(raw);
  return JA_MAP[n] ?? raw;
}

/** タグ用（#を付けたままでもOK） */
export function tagLabelJA(raw: string): string {
  const n = normalize(raw);
  return JA_MAP[n] ?? raw;
}
