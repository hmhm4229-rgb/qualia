"use client";

import React from "react";

/** 入ってくる表記ゆれをできる限り吸収 */
function normalize(key: string): string {
  return (key ?? "")
    .toString()
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[_-]+/g, " ")
    .toLowerCase();
}

/** 英語/定数/スラッグ → 日本語 */
const JA_MAP: Record<string, string> = {
  // Law
  "law": "法令",
  "#law": "法令",

  // Physical Chemistry
  "physical chemistry": "物理化学",
  "physicalchemistry": "物理化学",
  "physical chemistry (physchem)": "物理化学",
  "physical-chemistry": "物理化学",
  "physical_chemistry": "物理化学",
  "physchem": "物理化学",
  "#physchem": "物理化学",
  // 綴りミスも一応吸収
  "phsyical chemistry": "物理化学",
  "phycial chemistry": "物理化学",

  // Properties & Extinguishment
  "properties & extinguishment": "性質・消火",
  "properties and extinguishment": "性質・消火",
  "properties extinguishment": "性質・消火",
  "property fire": "性質・消火",
  "property_fire": "性質・消火",
  "props": "性質・消火",
  "#props": "性質・消火",

  // Safety Handling
  "safety handling": "取扱い・保管",
  "handling": "取扱い・保管",

  // Others
  "others": "その他",

  // Additional mappings
  "srs": "復習（SRS）",
  "wk": "弱点",
};

/** 素の文字列 → 日本語ラベルを返す（未知は素通し） */
export function subjectLabelJA(raw: string): string {
  const n = normalize(raw);
  return JA_MAP[n] ?? raw;
}

/** 表示専用の薄いラッパー（見た目は親のクラスをそのまま継承） */
export default function SubjectName({ value }: { value: string }) {
  return <>{subjectLabelJA(value)}</>;
}
