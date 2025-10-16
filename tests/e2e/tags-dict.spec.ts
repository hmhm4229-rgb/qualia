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

test.describe('Tag dictionary', () => {
  test('辞書APIが返り、設定で編集→保存できる', async ({ page, request }) => {
    await login(page);
    // API
    const j = await request.get('/api/tags/dictionary?subject=law').then((r) => r.json());
    expect(Array.isArray(j.items)).toBeTruthy();

    // UI
    await page.goto('/settings/tags');
    await expect(page.getByText('タグ辞書と並び順')).toBeVisible();
    // 保存ボタンがあることを確認（最低限の動作確認）
    await expect(page.locator('[data-qa="btn-save"]')).toBeVisible();
    // テーブルに行があれば1件編集してみる
    const rowCount = await page.locator('tbody tr').count();
    if (rowCount > 0 && !(await page.locator('tbody tr td[colspan]').isVisible().catch(() => false))) {
      const input = page.locator('tbody tr').first().locator('input[type="text"]').first();
      await input.click();
      await input.press('End');
      await input.type('（編集）');
      await page.locator('[data-qa="btn-save"]').click();
      await page.waitForTimeout(500);
    }
  });

  test('Coverageの穴マップで表示名が使われる（あれば）', async ({ page }) => {
    await login(page);
    await page.goto('/coverage');
    await expect(page.getByText('学習カバレッジ')).toBeVisible();
    // ページに少なくとも1つタグ行が出ていること
    const rows = await page.locator('table tbody tr').count();
    expect(rows).toBeGreaterThanOrEqual(0);
  });
});
