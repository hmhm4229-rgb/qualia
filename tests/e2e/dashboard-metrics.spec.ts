import { test, expect, Page } from '@playwright/test';

async function login(page: Page) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');

  await page.locator('[data-qa="login-submit"]').click();
  await page.waitForURL(/\/dashboard$/);
}

test.describe('Dashboard metrics', () => {
  test('API /api/metrics/daily が 14日分を返す', async ({ page, request }) => {
    await login(page);
    // シード：過去 6日分にダミー回答
    await request.post('/api/admin/answers/seed', { data: { days: [
      { daysAgo: 0, count: 3 },
      { daysAgo: 1, count: 1 },
      { daysAgo: 2, count: 0 },
      { daysAgo: 3, count: 2 },
      { daysAgo: 4, count: 0 },
      { daysAgo: 5, count: 4 },
    ]}});
    const j = await request.get('/api/metrics/daily?days=14').then(r=>r.json());
    expect(j.perDay.length).toBe(14);
    expect(typeof j.streak).toBe('number');
  });
  
  // 'Dashboard にリング/スパークライン/連続日数が表示される' のテストは、
  // 修正前のコードから変更はありませんが、全体を含めています。
  test('Dashboard にリング/スパークライン/連続日数が表示される', async ({ page }) => {
    await login(page);
    await page.goto('/dashboard');
    await expect(page.locator('[data-qa="summary-cards"]')).toBeVisible();
    await expect(page.locator('[data-qa="ring"]')).toBeVisible();
    await expect(page.locator('[data-qa="sparkline"]')).toBeVisible();
    await expect(page.locator('[data-qa="streak-days"]')).toBeVisible();
  });
});


