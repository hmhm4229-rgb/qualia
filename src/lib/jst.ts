export function nowJST(): Date {
  return new Date(new Date().toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' }));
}

export function startOfDayJST(d = nowJST()) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function endOfDayJST(d = nowJST()) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

export function addDaysJST(d: Date, days: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + days);
  return x;
}

export function addMinutesJST(d: Date, min: number) {
  const x = new Date(d);
  x.setMinutes(x.getMinutes() + min);
  return x;
}

export function todayRangeJST() {
  const start = startOfDayJST();
  const end = endOfDayJST();
  return { start, end };
}

export function ymdJST(d = nowJST()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function jstHour(d = nowJST()) {
  return d.getHours();
}

export function daysLeftJST(examDate?: Date | null) {
  if (!examDate) return null;
  const today = startOfDayJST();
  const ed = startOfDayJST(new Date(examDate));
  const diff = Math.ceil((ed.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  return diff;
}

export function startOfTodayJST(): Date {
  const now = new Date();
  // JST=UTC+9
  const jst = new Date(now.getTime() + 9*60*60*1000);
  jst.setUTCHours(0,0,0,0); // JST日付の0:00に相当するUTC
  // 逆変換して UTC Date を返す
  return new Date(jst.getTime() - 9*60*60*1000);
}

export function rangeOfTodayJST(): { from: Date; to: Date } {
  const from = startOfTodayJST();
  const to = new Date(from.getTime() + 24*60*60*1000 - 1);
  return { from, to };
}
