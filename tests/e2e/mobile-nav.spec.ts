import { test, expect } from '@playwright/test';

async function login(page: any){
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([page.waitForURL(/\/dashboard$/), page.locator('[data-qa="login-submit"]').click()]);
}

test.describe('Mobile bottom nav', () => {
  test('ボトムナビが表示され、ナビゲートできる', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await login(page);
    await expect(page.locator('[data-qa="bottom-dashboard"]')).toBeVisible();
    await page.locator('[data-qa="bottom-drill"]').click();
    await expect(page).toHaveURL(/\/drill/);
    // 戻って設定へ
    await page.locator('[data-qa="bottom-settings"]').click();
    await expect(page).toHaveURL(/\/settings/);
  });
});
