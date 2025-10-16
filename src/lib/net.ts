export type FetchOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  headers?: Record<string, string>;
  body?: unknown;
  timeoutMs?: number;
  retries?: number;
  retryDelayMs?: number;
};

export async function fetchJSON(url: string, opts: FetchOptions = {}) {
  const {
    method = 'GET',
    headers = {},
    body,
    timeoutMs = 8000,
    retries = 1,
    retryDelayMs = 400
  } = opts;

  const ctrl = new AbortController();
  const to = setTimeout(() => ctrl.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', ...headers },
      body: body == null ? undefined : JSON.stringify(body),
      signal: ctrl.signal
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      const e: Error & { status?: number; body?: string } = new Error(`HTTP ${res.status}`);
      e.status = res.status;
      e.body = text;
      throw e;
    }

    const ct = res.headers.get('content-type') || '';
    return ct.includes('application/json') ? res.json() : res.text();
  } catch (err) {
    if (retries > 0) {
      await new Promise(r => setTimeout(r, retryDelayMs));
      return fetchJSON(url, { ...opts, retries: retries - 1, retryDelayMs: retryDelayMs * 2 });
    }
    throw err;
  } finally {
    clearTimeout(to);
  }
}
