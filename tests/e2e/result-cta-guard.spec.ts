import { test, expect } from '@playwright/test';

test.describe('Result CTA guard', () => {
  test('Result CTA has valid subject and navigates', async ({ page }) => {
    await page.goto('/result?law=45&physchem=39&property_fire=80');
    const cta = page.locator('a[href="/drill?subject=physchem"]').first();
    await expect(cta).toBeVisible();
    await cta.click();
    await expect(page).toHaveURL(/\/drill\?subject=physchem/);
    await expect(page.locator('[data-page="drill"][data-subject="physchem"]')).toBeVisible();
  });

  test('Invalid subject redirects to default', async ({ page }) => {
    await page.goto('/drill?subject=unknown');
    await expect(page).toHaveURL(/\/drill\?subject=law/);
    await expect(page.locator('[data-page="drill"][data-subject="law"]')).toBeVisible();
  });
});

