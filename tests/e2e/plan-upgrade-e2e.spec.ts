import { test, expect } from '@playwright/test';

async function login(page: { goto: (url: string) => Promise<unknown>; locator: (selector: string) => { fill: (value: string) => Promise<void>; click: () => Promise<void> }; waitForURL: (pattern: RegExp) => Promise<void> }) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([page.waitForURL(/\/dashboard$/), page.locator('[data-qa="login-submit"]').click()]);
}

test.describe('Plan upgrade E2E without Stripe', () => {
  test('Plan APIs and limit enforcement work', async ({ page }) => {
    await login(page);

    // Verify plan card exists on dashboard
    await expect(page.locator('[data-qa="plan-card"]')).toBeVisible();

    // Set to Free plan
    const setFree = await page.evaluate(async () => {
      const r = await fetch('/api/__dev__/subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planCode: 'free', status: 'active' })
      });
      const json = await r.json().catch(() => ({}));
      return { ok: r.ok, status: r.status, json };
    });
    expect(setFree.ok).toBe(true);

    // Reset today's answers
    await page.evaluate(async () => {
      await fetch('/api/__dev__/reset/today-answers', { method: 'POST' });
    });

    // Add 10 answers to reach Free limit
    await page.evaluate(async () => {
      await fetch('/api/__dev__/seed/answers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ n: 10 })
      });
    });

    // Check limit probe - should be 402 for Free with 10 answers
    const probe1 = await page.evaluate(async () => {
      const r = await fetch('/api/__dev__/probe/answer-limit', { method: 'POST' });
      return { status: r.status, ok: r.ok };
    });
    expect(probe1.status).toBe(402);

    // Upgrade to Pro
    const setPro = await page.evaluate(async () => {
      const r = await fetch('/api/__dev__/subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planCode: 'pro', status: 'active' })
      });
      return r.ok;
    });
    expect(setPro).toBe(true);

    // Check limit probe - should be 200 for Pro (unlimited)
    const probe2 = await page.evaluate(async () => {
      const r = await fetch('/api/__dev__/probe/answer-limit', { method: 'POST' });
      return { status: r.status, ok: r.ok };
    });
    expect(probe2.ok).toBe(true);
    expect(probe2.status).toBe(200);
  });
});
