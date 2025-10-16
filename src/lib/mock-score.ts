export const SUBJECTS = [
{ key:'law', name:'法令', total:15 },
{ key:'physchem', name:'物理化学', total:10 },
{ key:'property_fire', name:'性質・消火', total:10 }
] as const;
export type SubjectKey = typeof SUBJECTS[number]['key'];
export function subjectName(key: SubjectKey){
const f = SUBJECTS.find(s => s.key === key);
return f ? f.name : key;
}
export function clampPct(n:number){ return Math.max(0, Math.min(100, Math.round(n))); }