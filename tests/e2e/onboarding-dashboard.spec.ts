import { test, expect } from '@playwright/test';

test.describe('Onboarding → Dashboard', () => {
  test('入力して「はじめる」で保存→Dashboardへ', async ({ page }) => {
    await page.goto('/onboarding');
    await expect(page.locator('[data-page="onboarding"]')).toBeVisible();

    const dt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const iso = dt.toISOString().slice(0, 10);
    await page.locator('[data-qa="exam-date"]').fill(iso);
    await page.locator('[data-qa="goal-minutes"]').fill('30');

    const notif = page.locator('[data-qa="notif-ok"]');
    if (await notif.isVisible()) {
      await notif.check({ force: true });
    }

    await Promise.all([
      page.waitForURL(/\/dashboard$/),
      page.locator('[data-qa="start"]').click(),
    ]);

    await expect(page.locator('[data-page="dashboard"]')).toBeVisible();
    await expect(page.locator('[data-qa="goal-minutes-val"]')).toHaveText(/30/);
    await expect(page.locator('[data-qa="weakness-cta"]')).toHaveAttribute('href', '/drill?subject=law');
  });

  test('スキップで既定値を保存→Dashboardへ', async ({ page }) => {
    await page.goto('/onboarding');
    await expect(page.locator('[data-page="onboarding"]')).toBeVisible();

    await Promise.all([
      page.waitForURL(/\/dashboard$/),
      page.locator('[data-qa="skip"]').click(),
    ]);

    await expect(page.locator('[data-page="dashboard"]')).toBeVisible();
    await expect(page.locator('[data-qa="goal-minutes-val"]')).toHaveText(/20/);
  });
});

