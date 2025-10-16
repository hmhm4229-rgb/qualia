import { test, expect } from '@playwright/test';

async function login(page: import('@playwright/test').Page) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([
    page.waitForURL(/\/dashboard$/),
    page.locator('[data-qa="login-submit"]').click(),
  ]);
}

test.describe('Pricing & Checkout (stub)', () => {
  test('APIがスタブURLを返す', async ({ page }) => {
    await login(page);
    const result = await page.evaluate(async () => {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planCode: 'light' })
      });
      return res.json();
    });
    expect(String(result.url)).toContain('checkout-stub');
  });

  test('UIにプランが表示される', async ({ page }) => {
    await login(page);
    await page.goto('/pricing');
    await expect(page.locator('[data-page="pricing"]')).toBeVisible();
    await expect(page.locator('[data-qa="buy-light"]')).toBeVisible();
    await expect(page.locator('[data-qa="buy-pro"]')).toBeVisible();
  });
});
