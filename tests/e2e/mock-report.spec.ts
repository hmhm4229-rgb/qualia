import { test, expect } from '@playwright/test';

async function login(page: any) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([
    page.waitForURL(/\/dashboard$/),
    page.locator('[data-qa="login-submit"]').click()
  ]);
}

test.describe('Mock analysis report', () => {
  test('API returns report data and page loads', async ({ page, request }) => {
    await login(page);

    // dev用シードで模試＆回答分布を投入
    const seedResp = await request.post('/api/test/seed-weakness');
    expect(seedResp.ok()).toBe(true);

    const seed = await seedResp.json();
    expect(seed.ok).toBe(true);
    expect(seed.mockSessionId).toBeDefined();

    const id = seed.mockSessionId;

    // Test the report API directly
    const reportResp = await request.get(`/api/mock/sessions/${id}/report`);
    expect(reportResp.ok()).toBe(true);

    const reportData = await reportResp.json();
    expect(reportData.subjects).toBeDefined();
    expect(reportData.tags).toBeDefined();
    expect(reportData.recommendations).toBeDefined();

    // Navigate to report page
    await page.goto(`/mock/report/${id}`);

    // Page should at least load (either loading or content state)
    await expect(page.locator('main[data-page="mock-report"]')).toBeVisible({ timeout: 10000 });
  });
});
