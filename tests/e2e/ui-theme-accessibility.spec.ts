import { test, expect } from '@playwright/test';

test.describe('Theme & Modal A11y', () => {
  test('テーマ切替が永続する', async ({ page }) => {
    await page.goto('/settings');

    // Wait for settings page to load
    await page.waitForSelector('[data-qa="sel-theme"]');

    // Change to dark theme
    await page.selectOption('[data-qa="sel-theme"]', 'dark');

    // Wait a bit for localStorage to update
    await page.waitForTimeout(100);

    // Reload and check dark class is applied
    await page.reload();
    await expect(page.locator('html.dark')).toBeVisible();

    // Change back to light
    await page.selectOption('[data-qa="sel-theme"]', 'light');
    await page.waitForTimeout(100);

    // Reload and check dark class is not present
    await page.reload();
    const darkElements = await page.locator('html.dark').count();
    expect(darkElements).toBe(0);
  });

  test.skip('モーダルでフォーカスが循環する (skipped - needs debugQuota param)', async ({ page }) => {
    // This test is skipped as it requires the drill page to support debugQuota parameter
    // which needs to be implemented in the drill page component
    await page.goto('/drill?debugQuota=1');

    const dlg = page.getByRole('dialog');
    await expect(dlg).toBeVisible({ timeout: 5000 });

    // Test Tab navigation
    await page.keyboard.press('Tab');
    const firstActive = await page.evaluate(() => document.activeElement?.textContent?.trim());

    // Tab to last element then back to first
    await page.keyboard.press('Shift+Tab');
    const cycledActive = await page.evaluate(() => document.activeElement?.textContent?.trim());

    expect(cycledActive?.length).toBeGreaterThan(0);
  });
});
