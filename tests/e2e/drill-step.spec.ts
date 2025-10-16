import { test, expect } from '@playwright/test';

test('次へで 1 ステップ進む', async ({ page }) => {
  await page.goto('/drill?subject=physchem');

  // 現在ステップの読み取り（data-step が無ければ追加を許可）
  const step = page.locator('[data-step]').first();
  const stepBefore = await step.getAttribute('data-step');

  const next = page.locator('[data-qa="next"]').or(page.getByRole('button', { name: /次へ|Next/i })).first();
  await next.click();

  // URL か data-step のどちらかで進捗を確認
  await expect(page).toHaveURL(/\/drill\?subject=\w+(?:&|\?)?(.+)?/);
  await expect(async () => {
    const after = await step.getAttribute('data-step');
    expect(after === null ? stepBefore : after).not.toBe(stepBefore);
  }).toPass();
});

