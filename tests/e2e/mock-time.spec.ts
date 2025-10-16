import { test, expect } from '@playwright/test';

async function login(page: import('@playwright/test').Page) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([
    page.waitForURL(/\/dashboard$/),
    page.locator('[data-qa="login-submit"]').click(),
  ]);
}

test.describe('Mock section time bars', () => {
  test('回答ログで科目別の消化時間が増える', async ({ page, request }) => {
    await login(page);

    const start = await request.post('/api/mock/sessions', { data: { qualification: 'otsu4' } });
    expect(start.ok()).toBeTruthy();
    const { sessionId } = await start.json();

    for (let i = 0; i < 3; i += 1) {
      await request.post(`/api/mock/sessions/${sessionId}/answer`, {
        data: {
          questionId: `q_law_${i}`,
          choiceId: `c_${i}`,
          isCorrect: false,
          latencyMs: 15_000,
          subjectKey: 'law',
        },
      });
    }

    const prog = await request
      .get(`/api/mock/sessions/${sessionId}/progress`)
      .then((res) => res.json());
    const law = prog.subjects.find((row: { key: string }) => row.key === 'law');
    expect(law).toBeTruthy();
    expect(law.spentSec).toBeGreaterThanOrEqual(45);

    await page.goto(`/mock/${sessionId}/time`);
    await expect(page.locator('[data-qa="section-time-bars"]')).toBeVisible();

    await expect.poll(async () => {
      const text = await page.locator('[data-qa="sec-law-spent"]').innerText();
      const [m, s] = text.split(':').map(Number);
      if (Number.isNaN(m) || Number.isNaN(s)) return 0;
      return m * 60 + s;
    }).toBeGreaterThanOrEqual(45);
  });
});
