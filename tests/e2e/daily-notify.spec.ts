import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

async function login(page: Page) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([
    page.waitForURL(/\/dashboard$/),
    page.locator('[data-qa="login-submit"]').click(),
  ]);
}

test.describe('Daily mission email (simulated)', () => {
  test('設定→cron(simulate)→outboxで確認', async ({ page, request }) => {
    await login(page);
    const now = new Date();
    const jstString = new Intl.DateTimeFormat('ja-JP', {
      timeZone: 'Asia/Tokyo',
      hour: '2-digit',
      hour12: false,
      minute: '2-digit',
    }).format(now);
    const hourMatch = jstString.match(/\d+/);
    const hour = hourMatch ? Number(hourMatch[0]) : 12;
    await request.post('/api/settings/prefs', { data: { dailyNotifyHour: hour } });

    const res = await request.post('/api/cron/notify-daily?onlyMe=1&force=1', {
      headers: { 'x-simulate': '1' },
    });
    expect(res.ok()).toBeTruthy();
    const j = await res.json();
    expect(j.sent).toBeGreaterThanOrEqual(1);

    const out = await request.get('/api/notifications/outbox').then((r) => r.json());
    expect(out.items.length).toBeGreaterThan(0);
    expect(out.items[0].subject).toContain('今日のミッション');
  });
});
