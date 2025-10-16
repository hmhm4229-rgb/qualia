import { test, expect } from '@playwright/test';

test.describe('Mock  Result', () => {
  test('Mock 画面が開ける & ボタンがある', async ({ page }) => {
    await page.goto('/mock');
    await expect(page.getByRole('heading', { name: '模試' })).toBeVisible();
    await expect(page.getByRole('button', { name: '模試をはじめる' })).toBeVisible();
  });

  test('Result: 40%未満の科目が data-flagged になる（law が 35%）', async ({ page }) => {
    await page.goto('/result?law=35&physchem=62&property_fire=70');
    await expect(page.locator('[data-subject="law"]')).toHaveAttribute('data-flagged', 'true');
  });

  test('Result: physchem が 39% のとき CTA が /drill?subject=physchem', async ({ page }) => {
    await page.goto('/result?law=45&physchem=39&property_fire=80');
    await expect(page.locator('a[href="/drill?subject=physchem"]')).toBeVisible();
  });
});
