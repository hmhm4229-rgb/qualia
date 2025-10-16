import { test, expect } from '@playwright/test';

async function login(page: any) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([
    page.waitForURL(/\/dashboard$/),
    page.locator('[data-qa="login-submit"]').click(),
  ]);
}

test.describe('Invoices', () => {
  test('Settingsで領収書セクションが表示される（空でもOK）', async ({ page }) => {
    await login(page);
    await page.goto('/settings');
    await expect(page.locator('[data-qa="invoices-section"]')).toBeVisible();
    await expect(page.getByText('領収書 / 請求履歴')).toBeVisible();
  });

  test('APIがキー未設定でも空配列で応答する', async ({ request }) => {
    const r = await request.get('/api/billing/invoices');
    expect(r.ok()).toBeTruthy();
    const j = await r.json();
    expect(Array.isArray(j.items)).toBeTruthy();
  });
});
