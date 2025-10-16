import { test, expect, Page } from '@playwright/test';

async function login(page: Page) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([page.waitForURL(/\/dashboard$/), page.locator('[data-qa="login-submit"]').click()]);
}

test.describe('Support center', () => {
  test('FAQが見えて問い合わせ送信できる', async ({ page }) => {
    await login(page);
    await page.goto('/support');
    await expect(page.locator('[data-page="support"]')).toBeVisible();
    await expect(page.getByText('よくある質問')).toBeVisible();

    await page.getByPlaceholder('you@example.com').fill('user@example.com');
    await page.getByPlaceholder('例：支払いについて').fill('課金の領収書について');
    await page.getByPlaceholder('できるだけ詳しくご記入ください').fill('4月分の領収書PDFが欲しいです。');
    await page.locator('[data-qa="btn-send-support"]').click();

    await expect(page.getByText('送信しました')).toBeVisible();

    // API直接確認
    const j = await page.evaluate(async () => {
      const res = await fetch('/api/support/tickets');
      return res.json();
    });
    expect((j.items||[]).length).toBeGreaterThan(0);
  });
});
