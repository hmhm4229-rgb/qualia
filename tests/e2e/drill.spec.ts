import { test, expect } from '@playwright/test';

test('Drill 画面が開ける', async ({ page }) => {
  await page.goto('/drill?subject=physchem');
  await expect(page.locator('[data-page="drill"]')).toBeVisible();
});
