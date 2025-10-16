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

test.describe('RBAC & RateLimit', () => {
  test('admin で /api/admin にアクセスできる（dev自動admin）', async ({ page }) => {
    await login(page);
    const result = await page.evaluate(async () => {
      const res = await fetch('/api/admin/questions?page=1&pageSize=1');
      return { status: res.status, ok: res.ok };
    });
    expect([200, 204]).toContain(result.status); // データが無くても200を想定
  });

  test('RateLimit: 6回目で429（テスト用エンドポイント）', async ({ page }) => {
    await login(page);
    let last = 200;
    for (let i = 0; i < 6; i++) {
      const r = await page.evaluate(async () => {
        const res = await fetch('/api/rl-test');
        return res.status;
      });
      last = r;
    }
    expect(last).toBe(429);
  });
});
