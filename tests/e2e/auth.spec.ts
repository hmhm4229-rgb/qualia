import { test, expect } from '@playwright/test';

test.describe('Auth flow', () => {
  test('未ログインで /dashboard → /login にガード', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login\?from=%2Fdashboard/);
    await expect(page.locator('[data-page="login"]')).toBeVisible();
  });

  test('ログイン成功→ダッシュボード表示＆ユーザー表示', async ({ page }) => {
    await page.goto('/login');
    await page.locator('[data-qa="login-email"]').fill('demo@example.com');
    await page.locator('[data-qa="login-password"]').fill('demo');
    await Promise.all([
      page.waitForURL(/\/dashboard$/),
      page.locator('[data-qa="login-submit"]').click(),
    ]);
    await expect(page.locator('[data-page="dashboard"]')).toBeVisible();
    await expect(page.locator('[data-qa="user-email"]').first()).toContainText('demo@example.com');
  });

  test('ログアウトでトップへ戻る', async ({ page }) => {
    await page.goto('/login');
    await page.locator('[data-qa="login-email"]').fill('demo@example.com');
    await page.locator('[data-qa="login-password"]').fill('demo');
    await Promise.all([
      page.waitForURL(/\/dashboard$/),
      page.locator('[data-qa="login-submit"]').click(),
    ]);

    await page.locator('[data-qa="nav-signout"]').click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('[data-qa="nav-login"]').first()).toBeVisible();
  });
});

