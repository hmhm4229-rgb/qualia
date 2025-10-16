'use client';
export function track(name: string, properties: Record<string, unknown> = {}) {
  try {
    const blob = new Blob([JSON.stringify({ name, properties })], {
      type: 'application/json',
    });
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/events/track', blob);
    } else {
      fetch('/api/events/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, properties }),
      }).catch(() => {});
    }
  } catch {}
}

// TTFD測定ヘルパ
const KEY_START = 'qualia_ttfd_start';
const KEY_SENT = 'qualia_ttfd_sent';
export function markTtfdStart() {
  try {
    if (!localStorage.getItem(KEY_START))
      localStorage.setItem(KEY_START, String(Date.now()));
  } catch {}
}
export function trySendTtfdNow() {
  try {
    if (localStorage.getItem(KEY_SENT)) return;
    const s = Number(localStorage.getItem(KEY_START) || 0);
    if (!s) return;
    const seconds = Math.max(0, Math.round((Date.now() - s) / 1000));
    track('ttfd', { seconds });
    localStorage.setItem(KEY_SENT, '1');
  } catch {}
}
export function resetTtfd() {
  try {
    localStorage.removeItem(KEY_START);
    localStorage.removeItem(KEY_SENT);
  } catch {}
}
