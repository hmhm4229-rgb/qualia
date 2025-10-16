import { test, expect } from '@playwright/test';

async function login(page: any) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([page.waitForURL(/\/dashboard$/), page.locator('[data-qa="login-submit"]').click()]);
}

test.describe('Per-user weakness & history', () => {
  test('law をミス、physchem を正解 → 最弱が law', async ({ page }) => {
    await login(page);

    const result = await page.evaluate(async () => {
      const s = await fetch('/api/drill/sessions', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ subject:'law' }) }).then(r=>r.json());
      const qs = await fetch('/api/questions?qualification=otsu4&subject=law&limit=1&debug=1').then(r=>r.json());
      const q = qs.items[0];
      const wrong = q.choices.find((c:any)=>!c.isCorrect);
      await fetch(`/api/drill/sessions/${s.sessionId}/answer`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ questionId:q.id, choiceId:wrong.id, latencyMs:100 }) });
      await fetch(`/api/drill/sessions/${s.sessionId}/finish`, { method:'POST' });

      const s2 = await fetch('/api/drill/sessions', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ subject:'physchem' }) }).then(r=>r.json());
      const qs2 = await fetch('/api/questions?qualification=otsu4&subject=physchem&limit=1&debug=1').then(r=>r.json());
      const q2 = qs2.items[0];
      const right = q2.choices.find((c:any)=>c.isCorrect);
      await fetch(`/api/drill/sessions/${s2.sessionId}/answer`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ questionId:q2.id, choiceId:right.id, latencyMs:100 }) });
      await fetch(`/api/drill/sessions/${s2.sessionId}/finish`, { method:'POST' });

      return await fetch('/api/weakness').then(r=>r.json());
    });

    expect(Array.isArray(result.top)).toBe(true);
    expect(result.top[0].subject).toBe('law');
  });

  test('Mock提出→/history に行が出る（ユーザー限定）', async ({ page }) => {
    await login(page);
    const mk = await page.evaluate(async () => {
      const r = await fetch('/api/mock/sessions', { method:'POST' });
      return await r.json();
    });
    await page.evaluate(async (sid) => {
      await fetch(`/api/mock/sessions/${sid}/submit`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ answers:{} }) });
    }, mk.sessionId);

    await page.goto('/history');
    const count = await page.locator('[data-qa="history-item"]').count();
    expect(count).toBeGreaterThan(0);
  });
});

