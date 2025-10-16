type Enqueued = { url: string; body: unknown; ts: number; tries: number };
const KEY = 'qualia_offline_queue_v1';

function load(): Enqueued[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]') as Enqueued[];
  } catch {
    return [];
  }
}

function save(arr: Enqueued[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEY, JSON.stringify(arr));
}

export function enqueue(url: string, body: unknown) {
  const q = load();
  q.push({ url, body, ts: Date.now(), tries: 0 });
  save(q);
}

export async function flushOnce() {
  const q = load();
  if (!q.length) return { sent: 0, left: 0 };

  const next: Enqueued[] = [];
  let sent = 0;

  for (const item of q) {
    try {
      const res = await fetch(item.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item.body)
      });

      if (res.ok) {
        sent++;
      } else {
        // 402などの業務エラーは残してユーザへ任せる
        item.tries++;
        next.push(item);
      }
    } catch {
      item.tries++;
      next.push(item);
    }
  }

  save(next);
  return { sent, left: next.length };
}

export function installAutoFlush() {
  if (typeof window === 'undefined') return;

  let ticking = false;
  async function tick() {
    if (ticking) return;
    ticking = true;
    try {
      await flushOnce();
    } finally {
      ticking = false;
    }
  }

  window.addEventListener('online', tick);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') tick();
  });

  // 起動直後＆30秒ごと
  tick();
  setInterval(tick, 30000);
}
