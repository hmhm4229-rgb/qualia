import { test, expect } from '@playwright/test';
import type { Page, APIRequestContext } from '@playwright/test';

const SESSION_KEY = 'qualia.session.v1';

test.setTimeout(120_000);

async function login(page: Page, email: string) {
  await page.addInitScript(
    (args: string[]) => {
      const [key, value] = args;
      window.localStorage.setItem(key, JSON.stringify({ user: { email: value } }));
      const orig = window.fetch.bind(window);
      window.fetch = (input, init = {}) => {
        const headers = new Headers(init.headers || {});
        headers.set('x-user-email', value);
        return orig(input, { ...init, headers });
      };
    },
    [SESSION_KEY, email],
  );
  await page.goto('/dashboard');
  await page.waitForURL(/\/dashboard$/);
  await expect(page.locator('[data-qa="user-email"]').first()).toHaveText(email);
}

async function ensureQuestion(request: APIRequestContext, headers: Record<string, string>) {
  const res = await request.post('/api/admin/questions', {
    data: {
      subjectKey: 'law',
      slug: `cap-q-${Date.now()}`,
      stem: '制限テスト用の問題文',
      explanation: 'E2E',
      difficulty: 1,
      tags: ['cap'],
      choices: [
        { label: 'A', text: 'A', isCorrect: true },
        { label: 'B', text: 'B', isCorrect: false },
        { label: 'C', text: 'C', isCorrect: false },
        { label: 'D', text: 'D', isCorrect: false },
      ],
    },
    headers,
  });
  return await res.json();
}

test.describe('Daily cap by plan', () => {
  test('Free: 10問で打ち止め → Pro で解除', async ({ page, request }) => {
    const email = `free-cap-${Date.now()}@example.com`;
    const headers = { 'x-user-email': email };
    const adminHeaders = { 'x-user-email': 'demo@example.com' };

    await login(page, email);

    const sub = await request.get('/api/subscriptions/me', { headers }).then((r) => r.json());
    expect(sub.status === 'none' || sub.status === 'canceled' || sub.plan === 'free').toBeTruthy();

    const q = await ensureQuestion(request, adminHeaders);
    const detail = await request.get(`/api/admin/questions/${q.id}`, { headers: adminHeaders }).then((r) => r.json());
    const choice = (detail.choices as Array<{ id: string; isCorrect: boolean }>).find((c) => c.isCorrect);
    expect(choice).toBeTruthy();

    const sess = await request
      .post('/api/drill/sessions', { data: { subject: 'law' }, headers })
      .then((r) => r.json());

    for (let i = 0; i < 10; i += 1) {
      const res = await request.post(`/api/drill/sessions/${sess.sessionId}/answer`, {
        data: { questionId: q.id, choiceId: choice!.id, latencyMs: 2000 },
        headers,
      });
      expect(res.status()).toBeLessThan(400);
    }

    const usageAfterTen = await request.get('/api/usage/today', { headers }).then((r) => r.json());
    console.log('usageAfterTen', usageAfterTen);
    expect(usageAfterTen.plan).toBe('free');
    expect(usageAfterTen.count).toBe(10);
    expect(usageAfterTen.remaining).toBe(0);

    const eleven = await request.post(`/api/drill/sessions/${sess.sessionId}/answer`, {
      data: { questionId: q.id, choiceId: choice!.id, latencyMs: 2000 },
      headers,
    });
    expect(eleven.status()).toBe(429);
    const body = await eleven.json();
    expect(body.error).toBe('daily_cap_reached');

    await page.goto('/dashboard');
    await expect(page.locator('[data-qa="usage-banner"]')).toContainText('上限に達しました');

    await page.goto('/pricing');
    await Promise.all([
      page.waitForURL(/\/pricing\/success/),
      page.locator('[data-qa="cta-pro"]').click(),
    ]);
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/stripe/webhook?simulate=1') && r.request().method() === 'POST'),
      page.locator('[data-qa="btn-sim-activate"]').click(),
    ]);

    const res2 = await request.post(`/api/drill/sessions/${sess.sessionId}/answer`, {
      data: { questionId: q.id, choiceId: choice!.id, latencyMs: 2000 },
      headers,
    });
    expect(res2.status()).toBeLessThan(400);

    const usage = await request.get('/api/usage/today', { headers }).then((r) => r.json());
    expect(usage.plan).toBe('pro');
  });
});
