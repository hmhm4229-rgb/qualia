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

test.describe('Weakness with forgetting decay', () => {
  test('recent mistakes outrank old ones (hlDays=2)', async ({ page, request }) => {
    await login(page);

    await request.post('/api/admin/drill-answers/seed', {
      data: { subjectKey: 'law', tag: 'old', isCorrect: false, daysAgo: 30, count: 10 },
    });

    await request.post('/api/admin/drill-answers/seed', {
      data: { subjectKey: 'law', tag: 'recent', isCorrect: false, daysAgo: 0, count: 1 },
    });

    const res = await request.get('/api/weakness?limit=3&hlDays=2').then((r) => r.json());
    const tags = (Array.isArray(res.items) ? res.items : []).map((item: { tag: string }) => item.tag);

    const idxRecent = tags.indexOf('recent');
    const idxOld = tags.indexOf('old');

    expect(idxRecent).toBeGreaterThanOrEqual(0);
    expect(idxOld).toBeGreaterThanOrEqual(0);
    expect(idxRecent).toBeLessThan(idxOld);
  });
});
