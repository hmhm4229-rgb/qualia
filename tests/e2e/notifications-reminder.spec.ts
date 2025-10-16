import { test, expect, Page } from '@playwright/test';

async function login(page: Page) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([page.waitForURL(/\/dashboard$/), page.locator('[data-qa="login-submit"]').click()]);
}

test.describe('Daily Reminder & Streak', () => {
  test('保存→強制送信→ベルで見える', async ({ page, request }) => {
    await login(page);
    await page.goto('/settings');

    // ReminderSectionが読み込まれるまで待つ
    await page.waitForTimeout(500);

    // ONに設定してから保存
    await page.locator('select').first().selectOption('1');
    await page.locator('[data-qa="btn-save-reminder"]').click();
    await page.waitForTimeout(500);

    // 強制送信（ログインユーザのみ）
    const res = await request.get('/api/cron/notifications/run?force=1');
    expect(res.status()).toBe(200);

    // ダッシュボードでベルにバッジ
    await page.goto('/dashboard');
    await expect(page.locator('[data-qa="btn-bell"]')).toBeVisible();
    await page.locator('[data-qa="btn-bell"]').click();
    await expect(page.getByText('今日のミッションを開始しましょう')).toBeVisible();

    // ストリークバッジが表示（0日でも表示される）
    await expect(page.locator('[data-qa="badge-streak"]')).toBeVisible();
  });
});
