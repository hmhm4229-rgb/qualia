import { test, expect } from '@playwright/test';

test.describe('Mock  Result', () => {
  test('Mock 画面が開ける', async ({ page }) => {
    await page.goto('/mock');
    await expect(page.getByRole('heading', { name: '模試' })).toBeVisible();
  });

  test('Result 画面が開ける（採点後に遷移できる想定）', async ({ page }) => {
    await page.goto('/result');
    await expect(page.getByRole('heading', { name: '判定結果' })).toBeVisible();
  });
});
