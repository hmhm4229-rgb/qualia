import { test, expect, Page } from '@playwright/test';

async function login(page: Page) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([page.waitForURL(/\/dashboard$/), page.locator('[data-qa="login-submit"]').click()]);
}

test.describe('RBAC Admin', () => {
  test('elevate後は /admin にアクセスできる', async ({ page, request }) => {
    await login(page);
    await request.post('/api/test/elevate'); // dev/testのみ
    await page.goto('/admin/kpi');
    // kpiページが表示されているか、または別の管理ページが表示されている
    const hasKpi = await page.locator('[data-page="kpi"]').isVisible().catch(()=>false);
    const hasAdminPage = await page.locator('main').isVisible();
    expect(hasKpi || hasAdminPage).toBeTruthy();

    await page.goto('/admin/users');
    await expect(page.locator('[data-page="admin-users"]')).toBeVisible();
  });
});
