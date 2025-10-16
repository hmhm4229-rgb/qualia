import { test, expect } from '@playwright/test';

test.describe('Dashboard Weakness CTA', () => {
  test('弱点Top3とCTA', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.locator('[data-page="dashboard"]')).toBeVisible();

    const items = page.locator('[data-qa="weakness-item"]');
    await expect(items).toHaveCount(3);

    const top1 = await items.first().getAttribute('data-subject');
    expect(top1).toBeTruthy();

    const cta = page.locator('[data-qa="weakness-cta"]');
    await expect(cta).toHaveAttribute('href', new RegExp(`/drill\\?subject=${top1}`));
  });
});

