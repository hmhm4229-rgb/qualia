import { test, expect } from '@playwright/test';

async function login(page: any) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([page.waitForURL(/\/dashboard$/), page.locator('[data-qa="login-submit"]').click()]);
}

test.describe('Dashboard visuals', () => {
  test('リングとスパークラインが表示される', async ({ page, request }) => {
    await login(page);

    const s = await request.post('/api/drill/sessions', { data: { subject: 'law' } }).then(r => r.json());
    const q = await request.get('/api/questions?qualification=otsu4&subject=law&limit=1&debug=1').then(r => r.json());
    const pick = q.items[0].choices.find((c: any) => c.isCorrect) || q.items[0].choices[0];
    await request.post(`/api/drill/sessions/${s.sessionId}/answer`, { data: { questionId: q.items[0].id, choiceId: pick.id, latencyMs: 1200 } });
    await request.post(`/api/drill/sessions/${s.sessionId}/finish`);

    await page.goto('/dashboard');
    await expect(page.locator('[data-qa="ring"]')).toBeVisible();
    await expect(page.locator('[data-qa="sparkline"]')).toBeVisible();

    const streakText = await page.locator('[data-qa="streak"]').innerText();
    expect(Number.isNaN(Number(streakText))).toBeFalsy();
  });
});

