import { test, expect } from '@playwright/test';

async function login(page: any) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([page.waitForURL(/\/dashboard$/), page.locator('[data-qa="login-submit"]').click()]);
}

test.describe('Onboarding prefs → missions/today', () => {
  test('受験日と日次目標を保存→Dashboardの目標値に反映', async ({ page, request }) => {
    await login(page);

    await page.goto('/onboarding');
    const today = new Date(); const y = today.getFullYear(); const m = String(today.getMonth()+1).padStart(2,'0'); const d = String(today.getDate()).padStart(2,'0');
    await page.locator('input[type="date"]').fill(`${y}-${m}-${d}`);
    await page.locator('input[type="number"]').nth(0).fill('25');
    await page.locator('input[type="number"]').nth(1).fill('40');
    await Promise.all([
      page.waitForURL(/\/dashboard$/),
      page.locator('[data-qa="onb-start"]').click(),
    ]);

    const j = await request.get('/api/missions/today').then(r=>r.json());
    expect(j.targetQuestions).toBe(25);
    expect(j.targetMinutes).toBe(40);

    await page.goto('/dashboard');
    await expect(page.locator('[data-qa="ring"]').first()).toBeVisible();
  });
});

