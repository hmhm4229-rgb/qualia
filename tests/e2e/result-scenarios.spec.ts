import { test, expect } from '@playwright/test';

test.describe('Result Scenarios', () => {
  test('flagged law visible', async ({ page }) => {
    await page.goto('/result?law=35&physchem=62&property_fire=70');
    await expect(page.getByRole('heading', { name: '判定結果' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '次のアクション' })).toBeVisible();
    await expect(page.locator('[data-subject="law"][data-flagged="true"]')).toBeVisible();
  });

  test('CTA physchem shown', async ({ page }) => {
    await page.goto('/result?law=45&physchem=39&property_fire=80');
    await expect(page.getByRole('heading', { name: '判定結果' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '次のアクション' })).toBeVisible();
    await expect(page.locator('a[href="/drill?subject=physchem"]')).toBeVisible();
  });

  test('CTA navigates to drill', async ({ page }) => {
    // 任意の subject で CTA が出るケース（property_fire を未満に）
    await page.goto('/result?law=60&physchem=55&property_fire=38');
    await expect(page.getByRole('heading', { name: '判定結果' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '次のアクション' })).toBeVisible();
    const cta = page.locator('a[href^="/drill?subject="]').first();
    await expect(cta).toBeVisible();
    await cta.click();
    await expect(page).toHaveURL(/\/drill\?subject=\w+/);
  });
});

