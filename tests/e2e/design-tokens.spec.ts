import { test, expect } from '@playwright/test';

test.describe('Design tokens', () => {
  test('root CSS vars & tabular-nums & focus ring', async ({ page }) => {
    await page.goto('/pricing');
    await expect(page.locator('[data-page="pricing"]')).toBeVisible();

    const brand = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--brand-600').trim()
    );
    expect(brand.toLowerCase()).toBe('#2563eb');

    const price = page.locator('.tabular-nums').first();
    if (await price.count()) {
      const fv = await price.evaluate((el) => getComputedStyle(el).fontVariantNumeric);
      expect(fv).toContain('tabular-nums');
    } else {
      test.skip(true, 'tabular-nums element not found on this page');
    }

    const cta = page.locator('[data-qa="cta-pro"], [data-qa^="cta-"]').first();
    await cta.focus();
    const outline = await cta.evaluate((el) => getComputedStyle(el).outlineColor);
    expect(outline).not.toBe('rgba(0, 0, 0, 0)');
  });
});
