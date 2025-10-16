import { test, expect } from '@playwright/test';

async function login(page: { goto: (url: string) => Promise<unknown>; locator: (selector: string) => { fill: (value: string) => Promise<void>; click: () => Promise<void> }; waitForURL: (pattern: RegExp) => Promise<void> }) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([page.waitForURL(/\/dashboard$/), page.locator('[data-qa="login-submit"]').click()]);
}

test.describe('Plan limits', () => {
  test('Dashboard displays plan information', async ({ page }) => {
    await login(page);
    // Dashboard should show plan card
    const planCard = page.locator('[data-qa="plan-card"]');
    await expect(planCard).toBeVisible();
    // Plan should be displayed (could be FREE, LIGHT, or PRO)
    await expect(planCard).toContainText('現在のプラン');
  });

  test('Pricingページが開ける', async ({ page }) => {
    await page.goto('/pricing');
    await expect(page.getByText('Pricing')).toBeVisible();
    await expect(page.getByText('Free')).toBeVisible();
  });
});
