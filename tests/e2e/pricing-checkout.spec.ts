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

test.describe('Pricing → checkout(sim) → webhook(sim) → cancel', () => {
  test('Subscribe to Pro and cancel', async ({ page, request }) => {
    await login(page);

    const before = await request.get('/api/subscriptions/me').then((res) => res.json());
    expect(
      before.status === 'none' ||
        before.status === 'canceled' ||
        before.plan === 'free' ||
        before.plan === undefined,
    ).toBeTruthy();

    await page.goto('/pricing');
    await expect(page.locator('[data-page="pricing"]')).toBeVisible();

    await Promise.all([
      page.waitForURL(/\/pricing\/success/),
      page.locator('[data-qa="cta-pro"]').click(),
    ]);
    await expect(page.locator('[data-page="pricing-success"]')).toBeVisible();

    await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes('/api/stripe/webhook?simulate=1') && res.request().method() === 'POST',
      ),
      page.locator('[data-qa="btn-sim-activate"]').click(),
    ]);

    const activated = await request.get('/api/subscriptions/me').then((res) => res.json());
    expect(activated.status).toBe('active');
    expect(activated.plan).toBe('pro');

    const cancelRes = await request.post('/api/settings/cancel');
    expect(cancelRes.ok()).toBeTruthy();

    const after = await request.get('/api/subscriptions/me').then((res) => res.json());
    expect(after.status).toBe('canceled');
  });
});
