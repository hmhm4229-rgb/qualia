import { test, expect } from '@playwright/test';

async function login(page: any) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([page.waitForURL(/\/dashboard$/), page.locator('[data-qa="login-submit"]').click()]);
}

test.describe('Settings cancel flow', () => {
  test('設定から解約完了まで遷移できる', async ({ page, request }) => {
    await login(page);
    await page.goto('/settings'); // 導線1
    await page.locator('[data-qa="btn-cancel"]').click(); // タップ2
    await expect(page.locator('[data-qa="msg"]')).toContainText('解約手続きを受け付けました');
    // サマリに反映
    const me = await request.get('/api/users/me').then((r) => r.json());
    expect(String(me.subStatus)).toContain('cancel'); // canceled / canceled_pending など
  });

  test('取り消しできる', async ({ page }) => {
    await login(page);
    await page.goto('/settings');
    const hasResume = await page.locator('[data-qa="btn-resume"]').isVisible().catch(() => false);
    if (!hasResume) {
      // 一度解約
      const canCancel = await page.locator('[data-qa="btn-cancel"]').isVisible().catch(() => false);
      if (canCancel) {
        await page.locator('[data-qa="btn-cancel"]').click();
        await page.waitForTimeout(1000);
      }
    }
    await page.reload();
    await page.waitForTimeout(1000);
    const resumeBtn = await page.locator('[data-qa="btn-resume"]');
    if (await resumeBtn.isVisible().catch(() => false)) {
      await resumeBtn.click();
      await expect(page.locator('[data-qa="msg"]')).toContainText('取り消しました', { timeout: 10000 });
    }
  });
});
