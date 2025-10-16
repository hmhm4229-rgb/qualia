import { test, expect } from '@playwright/test';

async function login(page: any) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([page.waitForURL(/\/dashboard$/), page.locator('[data-qa="login-submit"]').click()]);
}

test.describe('Admin Question Editor', () => {
  test('作成→編集→プレビュー→削除', async ({ page }) => {
    await login(page);
    await page.goto('/admin/questions/editor');
    await expect(page.locator('[data-page="admin-q-editor"]')).toBeVisible();

    // 作成
    await page.fill('[data-qa="in-slug"]', 'ed-001');
    await page.selectOption('[data-qa="in-subject"]', 'law');
    await page.fill('[data-qa="in-stem"]', '編集E2E: 本文①');
    await page.fill('[data-qa="in-expl"]', '解説①');
    await page.fill('[data-qa="in-A"]', 'A1');
    await page.fill('[data-qa="in-B"]', 'B1');
    await page.fill('[data-qa="in-C"]', 'C1');
    await page.fill('[data-qa="in-D"]', 'D1');
    await page.locator('label:has-text("正解") input').nth(2).check(); // C を正解
    await Promise.all([
      page.waitForResponse(r => r.url().endsWith('/api/admin/questions') && r.request().method()==='POST'),
      page.locator('[data-qa="btn-save"]').click(),
    ]);
    await expect(page.locator('[data-qa="save-msg"]')).toContainText(/作成|更新/);

    // 一覧から選択→編集
    await page.locator('[data-qa="q-search"]').fill('ed-001');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(500);
    await page.locator('[data-qa="row-ed-001"]').click();
    await page.waitForTimeout(500); // Wait for form to load
    await page.fill('[data-qa="in-stem"]', '編集E2E: 本文②');
    await page.locator('label:has-text("正解") input').first().check(); // A を正解に変更
    await Promise.all([
      page.waitForResponse(r => r.url().endsWith('/api/admin/questions') && r.request().method()==='POST'),
      page.locator('[data-qa="btn-save"]').click(),
    ]);
    await page.waitForTimeout(300);

    // プレビュー
    await page.locator('[data-qa="btn-preview"]').click();
    await expect(page.locator('[data-qa="preview"]')).toBeVisible();
    await expect(page.locator('[data-qa="preview"]').getByText('編集E2E: 本文②')).toBeVisible();

    // 削除
    page.once('dialog', d => d.accept());
    await page.locator('[data-qa="btn-preview"]').click(); // 編集画面に戻るため
    await page.locator('[data-qa="btn-delete"]').click();
    await page.waitForTimeout(200);
    await page.fill('[data-qa="q-search"]', 'ed-001');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    await expect(page.locator('[data-qa="row-ed-001"]')).toHaveCount(0);
  });
});
