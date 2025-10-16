import { test, expect } from '@playwright/test';

test.describe('Result → Drill 1タップ導線', () => {
  test('law が最弱 → CTA が law を指し、1タップで /drill へ', async ({ page }) => {
    await page.goto('/result?law=35&physchem=62&property_fire=70');

    // 判定見出しの安定ロケータ（前工程で導入済み想定）
    await expect(page.getByRole('heading', { name: '判定結果' })).toBeVisible();

    // law が flagged
    await expect(page.locator('[data-subject="law"][data-flagged="true"]').first()).toBeVisible();

    // CTA が law を指す
    const cta = page.locator('a[href="/drill?subject=law"]').first();
    await expect(cta).toBeVisible();

    // 1タップで Drill へ
    await Promise.all([
      page.waitForURL(/\/drill\?subject=law/),
      cta.click(),
    ]);
    await expect(page.locator('[data-page="drill"][data-subject="law"]')).toBeVisible();
  });
});
