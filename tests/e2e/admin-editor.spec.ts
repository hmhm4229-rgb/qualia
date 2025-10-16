import { test, expect } from '@playwright/test';

async function login(page: any) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([page.waitForURL(/\/dashboard$/), page.locator('[data-qa="login-submit"]').click()]);
}

test.describe('Admin Question Editor', () => {
  test('create -> list -> edit -> delete (smoke)', async ({ page }) => {
    await login(page);
    // 新規作成
    await page.goto('/admin/questions/new');
    await page.locator('select').first().selectOption('law');
    const slug = `law-e2e-${Date.now()}`;
    await page.getByPlaceholder('law-002').fill(slug);
    await page.locator('textarea').first().fill('E2E用問題文');
    await page.locator('textarea').nth(1).fill('E2E用解説');
    // 選択肢
    const inputs = page.locator('.flex-1.border.rounded.px-2.py-1');
    await inputs.nth(0).fill('選択肢A');
    await inputs.nth(1).fill('選択肢B');
    await inputs.nth(2).fill('選択肢C');
    await inputs.nth(3).fill('選択肢D');
    await page.locator('input[type="radio"]').nth(1).check(); // Bを正解
    await page.locator('[data-qa="admin-save"]').click();

    // 一覧
    await page.waitForURL(/\/admin\/questions$/);
    const itemCount = await page.locator('[data-qa="admin-list"] [data-qa="admin-item"]').count();
    expect(itemCount).toBeGreaterThan(0);

    // 先頭を開いて編集
    await page.locator('[data-qa="admin-item"]').first().click();
    await page.locator('textarea').first().fill('E2E用問題文(編集)');
    await page.locator('[data-qa="admin-update"]').click();
    await page.waitForURL(/\/admin\/questions$/);

    // 再度開いて削除
    await page.locator('[data-qa="admin-item"]').first().click();
    page.on('dialog', d => d.accept());
    await page.locator('[data-qa="admin-delete"]').click();
    await page.waitForURL(/\/admin\/questions$/);
  });

  test('CSV import minimal', async ({ page }) => {
    await login(page);
    await page.goto('/admin/questions/import');
    await page.locator('[data-qa="admin-import-run"]').click();
    await expect(page.getByText(/完了: 成功/)).toBeVisible();
  });
});
