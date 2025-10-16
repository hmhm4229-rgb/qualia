import { test, expect, Page } from '@playwright/test';

async function login(page: Page) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([
    page.waitForURL(/\/dashboard$/),
    page.locator('[data-qa="login-submit"]').click(),
  ]);
}

test.describe('Roadmap', () => {
  test('ロードマップが表示され、試験日と残り日数が見える', async ({ page }) => {
    await login(page);
    await page.goto('/roadmap');
    await expect(page.getByText('学習ジャーニー')).toBeVisible();
    await expect(page.getByText('試験日', { exact: true }).first()).toBeVisible();
    const hasDays = await page.locator('text=残り').count();
    expect(hasDays).toBeGreaterThan(0);
  });

  test('試験日を更新できる', async ({ page }) => {
    await login(page);
    await page.goto('/roadmap');
    await page.waitForTimeout(1000); // ロード待機
    const input = page.locator('[data-qa="input-exam-date"]').first();
    await input.fill('2030-01-15');
    await page.locator('[data-qa="btn-save-exam"]').click();
    await page.waitForTimeout(2000); // 保存とリロード待機
    await expect(page.getByText('2030-01-15')).toBeVisible();
  });

  test('Dashboardにロードマップカードが表示される', async ({ page }) => {
    await login(page);
    await expect(page.locator('[data-qa="roadmap-card"]')).toBeVisible();
    await expect(page.getByText('試験日まで')).toBeVisible();
  });
});
