import { test, expect } from '@playwright/test';

test('戻るで 1 ステップ戻る or Result に戻れる', async ({ page }) => {
  await page.goto('/drill?subject=physchem');

  const step = page.locator('[data-step]').first();
  const next = page.locator('[data-qa="next"]').or(page.getByRole('button', { name: /次へ|Next/i })).first();
  await next.click();

  const back = page.locator('[data-qa="back"]').or(page.getByRole('button', { name: /戻る|Back|前へ/i })).first();
  await back.click();

  const onResult = page.url().includes('/result');
  if (!onResult) {
    await expect(async () => {
      const val = await step.getAttribute('data-step');
      expect(val).not.toBe('2');
    }).toPass();
  }
});

