import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

async function login(page: Page) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([
    page.waitForURL(/\/dashboard$/),
    page.locator('[data-qa="login-submit"]').click(),
  ]);
}

test.describe('Flashcards SRS', () => {
  test('誤答→SRS種まき→レビュー更新', async ({ page, request }) => {
    await login(page);

    await request.post('/api/admin/drill-answers/seed', {
      data: { subjectKey: 'law', tag: 'srs', isCorrect: false, daysAgo: 0, count: 1 },
    });

    const due1 = await request.get('/api/flashcards/due').then((r) => r.json());
    expect(due1.items.length).toBeGreaterThan(0);
    const qid = due1.items[0].questionId;

    await page.goto('/flashcards');
    await expect(page.locator('[data-page="flashcards"]')).toBeVisible();
    await page.locator('[data-qa="btn-reveal"]').click();
    await expect(page.locator('[data-qa="answer-area"]')).toBeVisible();
    await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().endsWith('/api/flashcards/review') && res.request().method() === 'POST',
      ),
      page.locator('[data-qa="btn-correct"]').click(),
    ]);

    const after = await request
      .post('/api/flashcards/review', { data: { questionId: qid, result: 'wrong' } })
      .then((r) => r.json());
    expect(after.ok).toBeTruthy();
    expect(new Date(after.nextDueAt).getTime()).toBeGreaterThan(Date.now());
  });
});
