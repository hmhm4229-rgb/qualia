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

test.describe('Mission UX on Dashboard', () => {
  test('ターゲット達成でリング完了＆streak=1', async ({ page, request }) => {
    await login(page);

    await request.post('/api/settings/prefs', {
      data: { targetQuestionsPerDay: 2, targetMinutesPerDay: 1 },
    });

    await page.goto('/dashboard');
    await expect(page.locator('[data-qa="mission-widget"]')).toBeVisible();

    const session = await request
      .post('/api/drill/sessions', { data: { subject: 'law' } })
      .then((res) => res.json());

    const question = await request
      .get('/api/questions?qualification=otsu4&subject=law&limit=1&debug=1')
      .then((res) => res.json());

    const questionId = question.items[0].id;
    const choiceId = question.items[0].choices[0].id;

    for (let i = 0; i < 2; i += 1) {
      await request.post(`/api/drill/sessions/${session.sessionId}/answer`, {
        data: { questionId, choiceId, latencyMs: 30_000 },
      });
    }
    await request.post(`/api/drill/sessions/${session.sessionId}/finish`);

    await page.reload();

    await expect(page.locator('[data-qa="mission-badge"]')).toHaveText('達成');
    await expect(page.locator('[data-qa="ring-q-progress"]')).toHaveAttribute('data-done', '1');
    await expect(page.locator('[data-qa="ring-m-progress"]')).toHaveAttribute('data-done', '1');
    await expect(page.locator('[data-qa="streak"]')).toHaveText('1');
  });
});
