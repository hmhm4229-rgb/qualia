export type PerSubject = {
  law: number;
  physchem: number;
  property_fire: number;
};

export const SUBJECT_LABELS: Record<keyof PerSubject, string> = {
  law: "法令",
  physchem: "物理・化学",
  property_fire: "性質・消火",
};

export function flagBelow40(per: PerSubject): (keyof PerSubject)[] {
  return (Object.keys(per) as (keyof PerSubject)[]).filter((k) => per[k] < 40);
}

