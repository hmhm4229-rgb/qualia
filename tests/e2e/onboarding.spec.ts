import { test, expect } from '@playwright/test';

function ymdPlus(days:number){
  const d = new Date(); d.setDate(d.getDate()+days);
  const y = d.getFullYear(), m = String(d.getMonth()+1).padStart(2,'0'), dd = String(d.getDate()).padStart(2,'0');
  return `${y}-${m}-${dd}`;
}

async function login(page: any) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([page.waitForURL(/\/dashboard$/), page.locator('[data-qa="login-submit"]').click()]);
}

test.describe('Onboarding → Dashboard', () => {
  test('受験日と目標を設定するとダッシュボードに反映される', async ({ page, request }) => {
    await login(page);

    await page.goto('/onboarding');
    await expect(page.locator('[data-page="onboarding"]')).toBeVisible();
    await page.fill('[data-qa="in-exam"]', ymdPlus(30));
    await page.fill('[data-qa="in-mins"]', '25');
    await Promise.all([
      page.waitForURL(/\/dashboard$/),
      page.locator('[data-qa="btn-start"]').click(),
    ]);

    await expect(page.locator('[data-qa="ob-card"]')).toContainText(/残り/);

    // API でも拾える
    const me = await request.get('/api/users/me').then(r=>r.json());
    expect(me.dailyTargetMinutes).toBe(25);
  });
});
