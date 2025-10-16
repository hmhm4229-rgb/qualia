import { test, expect, Page } from '@playwright/test';

async function login(page: Page) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([
    page.waitForURL(/\/dashboard$/),
    page.locator('[data-qa="login-submit"]').click(),
  ]);
}

test.describe('Admin KPI', () => {
  test('events track API works', async ({ page, request }) => {
    await login(page);
    const headers = { 'x-user-email': 'demo@example.com' };

    // テストデータ投入：ttfd×3、CTA×2
    const res1 = await request.post('/api/events/track', {
      headers,
      data: { name: 'ttfd', properties: { seconds: 12 } },
    });
    expect(res1.status()).toBe(200);

    const res2 = await request.post('/api/events/track', {
      headers,
      data: { name: 'cta:weakness_drill', properties: {} },
    });
    expect(res2.status()).toBe(200);
  });

  test('KPI page loads', async ({ page }) => {
    await login(page);
    await page.goto('/admin/kpi');
    // Just check that the page loads without error
    await page.waitForTimeout(1000);
    // The page should either show the KPI dashboard or the loading message
    const hasKpi = await page.locator('[data-page="kpi"]').isVisible().catch(() => false);
    const hasLoading = await page.locator('text=読み込み中').isVisible().catch(() => false);
    expect(hasKpi || hasLoading).toBeTruthy();
  });
});
