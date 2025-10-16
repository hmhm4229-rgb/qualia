import { test, expect } from '@playwright/test';

test.describe('Search & Sort smoke', () => {
  test('検索キーワードで絞り込みできる', async ({ page }) => {
    await page.goto('/attempts');

    const searchBox = page.getByRole('searchbox').first()
      .or(page.locator('[data-qa="search"]'));

    const list = page.locator('[data-qa="result-list"], [data-page="result"]');
    const items = list.locator('[data-qa="result-item"]');
    const before = await items.count();

    await searchBox.fill('law');
    await page.waitForTimeout(100);

    const filtered = await items.allTextContents();
    expect(filtered.length).toBeLessThanOrEqual(before);
    const q = /law/i;
    for (const t of filtered) {
      expect(q.test(t)).toBeTruthy();
    }
  });

  test('スコアで降順ソートできる', async ({ page }) => {
    await page.goto('/attempts');

    const sortToggle = page.getByRole('button', { name: /並び替え|ソート|score|得点|順位|降順|昇順/i }).first()
      .or(page.locator('[data-qa="sort-toggle"]')).first();

    await sortToggle.click();
    await page.waitForTimeout(100);

    const scores = await page
      .locator('[data-qa="result-item"]')
      .evaluateAll(nodes => nodes.map(n => Number(n.getAttribute('data-score'))).filter(n => !Number.isNaN(n)));

    expect(scores.length).toBeGreaterThan(1);
    for (let i = 1; i < scores.length; i++) {
      expect(scores[i - 1]).toBeGreaterThanOrEqual(scores[i]);
    }
  });
});

