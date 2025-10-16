import { test, expect } from '@playwright/test';

test.describe('Dashboard weakness and mission', () => {
  test('弱点Top3とミッションが表示される', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.locator('[data-page="dashboard"]')).toBeVisible();

    // Wait for API calls to complete
    await page.waitForTimeout(1000);

    // Check mission section exists
    const missionSection = page.locator('[data-qa="mission"]');
    await expect(missionSection).toBeVisible();
    await expect(missionSection.getByText('今日のミッション')).toBeVisible();

    // Verify mission data from API
    await expect(page.locator('[data-qa="mission-q"]')).toHaveText('12/30');
    await expect(page.locator('[data-qa="mission-m"]')).toHaveText('10/25');
    await expect(page.locator('[data-qa="mission-streak"]')).toHaveText('3日');

    // Check weakness section exists
    await expect(page.getByText('弱点Top3')).toBeVisible();
    const weaknessTop3 = page.locator('[data-qa="weakness-top3"]');
    await expect(weaknessTop3).toBeVisible();

    // Check weakness items are displayed
    const weaknessItems = page.locator('[data-qa="weakness-item"]');
    await expect(weaknessItems).toHaveCount(3);

    // Check first item is physchem (top1 from API)
    const firstItem = weaknessItems.first();
    await expect(firstItem).toHaveAttribute('data-subject', 'physchem');
    await expect(firstItem).toContainText('物理・化学');
    await expect(firstItem).toContainText('42%');

    // Check CTA button exists and has physchem link (first weakness item from API)
    const weaknessCTA = page.locator('[data-qa="weakness-cta"]');
    await expect(weaknessCTA).toBeVisible();
    await expect(weaknessCTA).toHaveAttribute('href', '/drill?subject=physchem');
  });
});
