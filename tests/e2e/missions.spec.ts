import { test, expect } from '@playwright/test';

async function login(page: any) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([
    page.waitForURL(/\/dashboard$/),
    page.locator('[data-qa="login-submit"]').click()
  ]);
}

test.describe('Mission auto-recommend', () => {
  test('today mission can be recommended and applied', async ({ page, request }) => {
    await login(page);
    await request.post('/api/test/seed-mission');
    await page.goto('/dashboard');
    await expect(page.locator('[data-qa="mission-widget"]')).toBeVisible();
    const num = await page.locator('[data-qa="input-questions"]').inputValue();
    expect(Number(num)).toBeGreaterThan(0);
    await page.locator('[data-qa="btn-apply"]').click();
  });

  test('API can be called directly', async ({ page, request }) => {
    await login(page);
    const r = await request.get('/api/missions/today');
    expect(r.ok()).toBeTruthy();
    const j = await r.json();
    expect(j.recommended.targetQuestions).toBeGreaterThan(0);
  });
});
