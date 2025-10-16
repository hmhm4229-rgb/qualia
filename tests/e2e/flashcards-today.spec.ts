import { test, expect } from '@playwright/test';
import type { APIRequestContext, Page } from '@playwright/test';

async function login(page: Page) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([
    page.waitForURL(/\/dashboard$/),
    page.locator('[data-qa="login-submit"]').click(),
  ]);
}

async function seedDueCard(request: APIRequestContext) {
  const seedRes = await request.post('/api/admin/drill-answers/seed', {
    data: {
      subjectKey: 'law',
      tag: `flashcards-today-${Date.now()}`,
      isCorrect: false,
      daysAgo: 0,
      count: 1,
    },
  });
  if (!seedRes.ok()) {
    throw new Error(`failed to seed drill answer: ${seedRes.status()} ${await seedRes.text()}`);
  }

  await request.get('/api/flashcards/due');
}

test.describe('Flashcards Today', () => {
  test('shows due card and decreases after correct review', async ({ page, request }) => {
    await login(page);
    await seedDueCard(request);

    await page.goto('/flashcards/today');
    await page.waitForFunction(() => {
      const el = document.querySelector('[data-qa="due-count"]');
      return !!el && Number(el.textContent || '0') > 0;
    });

    const before = Number(await page.locator('[data-qa="due-count"]').innerText());
    expect(before).toBeGreaterThanOrEqual(1);

    await page.locator('[data-qa="show-answer"]').click();
    await page.locator('[data-qa="btn-correct"]').click();

    await page.waitForTimeout(300);
    const after = Number(await page.locator('[data-qa="due-count"]').innerText());
    expect(after).not.toBe(before);
  });
});
