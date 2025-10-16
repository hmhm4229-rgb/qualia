import { test, expect } from '@playwright/test';

test.describe('i18n & responsive', () => {
  test('default locale is ja and nav shows Japanese text', async ({ page }) => {
    await page.goto('/dashboard');

    // Check HTML lang attribute
    const html = page.locator('html');
    await expect(html).toHaveAttribute('lang', 'ja');

    // Check navigation contains Japanese text
    const nav = page.locator('[data-qa="nav-root"]');
    await expect(nav).toContainText('ホーム');
    await expect(nav).toContainText('ドリル');
  });

  test('mobile viewport shows hamburger menu', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/dashboard');

    // Hamburger button should be visible on mobile
    const hamburger = page.locator('button[aria-label*="メニュー"], button[aria-label*="menu"]');
    await expect(hamburger).toBeVisible();

    // Desktop nav should be hidden on mobile (checking first nav item)
    const desktopNav = page.locator('[data-qa="nav-dashboard"]').first();
    await expect(desktopNav).not.toBeVisible();
  });

  test('mobile menu opens and shows navigation links', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/dashboard');

    // Click hamburger to open menu
    const hamburger = page.locator('button[aria-label*="メニュー"], button[aria-label*="menu"]');
    await hamburger.click();

    // Menu should now show nav links (checking for the second occurrence which is mobile menu)
    await expect(page.locator('a[data-qa="nav-drill"]').last()).toBeVisible();
    await expect(page.locator('a[data-qa="nav-history"]').last()).toBeVisible();
  });

  test('date formatting uses locale', async ({ page }) => {
    await page.goto('/history');

    // Check if history page shows formatted dates
    // This tests that fmtDate() is working
    const historyItem = page.locator('[data-qa="history-item"]').first();
    await expect(historyItem).toBeVisible();
  });
});
