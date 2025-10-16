export const JST = 'Asia/Tokyo';

export function jstStartOfDay(dateISO: string) {
  // YYYY-MM-DD の 00:00:00 JST を UTC Date に
  const [y,m,d] = dateISO.split('-').map(Number);
  // JST=UTC+9
  return new Date(Date.UTC(y, m-1, d-1, 15, 0, 0)); // 00:00 JST = 前日15:00 UTC
}

export function jstEndOfDay(dateISO: string) {
  const [y,m,d] = dateISO.split('-').map(Number);
  return new Date(Date.UTC(y, m-1, d, 14, 59, 59, 999)); // 23:59:59 JST
}

export function formatIsoLocal(dt: Date) {
  return new Date(dt).toISOString(); // API内はISOでOK（クライアントが表示を担う）
}

export function todayAt(timezone: string, time: string): Date {
  // time = "HH:MM" format
  const now = new Date();
  const [hours, minutes] = time.split(':').map(Number);

  // Get today's date in the specified timezone
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });

  const parts = formatter.formatToParts(now);
  const year = parseInt(parts.find(p => p.type === 'year')?.value || '0');
  const month = parseInt(parts.find(p => p.type === 'month')?.value || '0');
  const day = parseInt(parts.find(p => p.type === 'day')?.value || '0');

  // Create date in the specified timezone
  const dateString = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00`;

  // Convert to UTC
  const utcOffset = getTimezoneOffset(timezone, new Date(year, month - 1, day));
  const localTime = new Date(dateString);
  return new Date(localTime.getTime() - utcOffset * 60000);
}

export function isWithinWindow(target: Date, now: Date, windowMinutes: number): boolean {
  const diff = Math.abs(target.getTime() - now.getTime());
  return diff <= windowMinutes * 60 * 1000;
}

function getTimezoneOffset(timezone: string, date: Date): number {
  // Get the offset in minutes for a specific timezone
  const utcDate = new Date(date.toLocaleString('en-US', { timeZone: 'UTC' }));
  const tzDate = new Date(date.toLocaleString('en-US', { timeZone: timezone }));
  return (utcDate.getTime() - tzDate.getTime()) / 60000;
}
