// src/lib/i18n/drill.ts
/** 入力の表記ゆれを吸収 */
const norm = (s: string) =>
  (s ?? "")
    .toString()
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[_-]+/g, "")
    .toLowerCase();

/** 戦略 → 日本語ラベル */
const STRATEGY_JA: Record<string, string> = {
  wrongfirst: "誤答優先",
  random: "ランダム",
  srs: "SRS優先",
  weakest: "弱点優先",
};

export function drillStrategyLabelJA(strategy: string | undefined): string {
  const key = norm(strategy ?? "");
  return STRATEGY_JA[key] ?? (strategy || "");
}
