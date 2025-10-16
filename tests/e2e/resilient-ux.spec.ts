import { test, expect } from '@playwright/test';

test.describe('Resilient UX', () => {
  test('オフラインバナーが表示される', async ({ page, context }) => {
    await page.goto('http://localhost:3000/drill');
    await page.waitForLoadState('networkidle');

    // オフラインバナーは最初は表示されていない
    const banner = page.locator('text=オフラインです');
    await expect(banner).toBeHidden();

    // オフラインに切り替え
    await context.setOffline(true);
    await page.evaluate(() => window.dispatchEvent(new Event('offline')));
    await page.waitForTimeout(100);

    // バナーが表示される
    await expect(banner).toBeVisible();

    // オンラインに戻す
    await context.setOffline(false);
    await page.evaluate(() => window.dispatchEvent(new Event('online')));
    await page.waitForTimeout(100);

    // バナーが非表示になる
    await expect(banner).toBeHidden();
  });

  test('PrefetchLink: ホバーでルートがプリフェッチされる', async ({ page }) => {
    await page.goto('http://localhost:3000/drill');
    await page.waitForLoadState('networkidle');

    // ボトムナビが表示されるのを待つ
    const historyLink = page.locator('[data-qa="bottom-history"]');
    await historyLink.waitFor({ state: 'visible', timeout: 10000 });

    // ホバーでプリフェッチ
    await historyLink.hover();
    await page.waitForTimeout(200);

    // ページ遷移が高速化されることを確認
    const start = Date.now();
    await historyLink.click();
    await page.waitForURL('**/history');
    const elapsed = Date.now() - start;

    // プリフェッチのおかげで速く遷移できる
    expect(elapsed).toBeLessThan(2000);
  });

  test('タッチアクション: ボタンに300ms遅延がない', async ({ page }) => {
    await page.goto('http://localhost:3000/drill');
    await page.waitForSelector('[data-qa="btn-answer"]', { timeout: 10000 });

    // touch-actionプロパティが適用されている
    const button = page.locator('[data-qa="btn-answer"]');
    const touchAction = await button.evaluate(el => getComputedStyle(el).touchAction);
    expect(touchAction).toBe('manipulation');
  });

  test('Cache-Control: ヘッダーがAPIレスポンスに含まれる', async ({ page }) => {
    // /api/drill/nextのレスポンスヘッダーを確認
    const response = await page.request.get('http://localhost:3000/api/drill/next?subject=law');
    const cacheControl = response.headers()['cache-control'];
    expect(cacheControl).toContain('max-age=');
    expect(cacheControl).toContain('stale-while-revalidate=');
  });

  test('オフライン時の楽観的UI更新', async ({ page, context }) => {
    await page.goto('http://localhost:3000/drill');

    // ページが完全にロードされるのを待つ
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('[data-qa="question-title"]', { timeout: 15000 });

    // 選択肢が表示されるのを待つ
    const choice = page.locator('[role="radio"]').first();
    await choice.waitFor({ state: 'visible', timeout: 10000 });
    await choice.click();

    // オフラインに切り替え
    await context.setOffline(true);
    await page.evaluate(() => window.dispatchEvent(new Event('offline')));
    await page.waitForTimeout(200);

    // 回答ボタンをクリック
    await page.click('[data-qa="btn-answer"]');

    // 楽観的UI: フィードバックがすぐに表示される
    await page.waitForSelector('[data-qa="feedback"]', { timeout: 3000 });
    const feedback = page.locator('[data-qa="feedback"]');
    await expect(feedback).toBeVisible();

    // オフライン保存メッセージが表示される
    const srStatus = page.locator('[data-qa="sr-status"]');
    const srText = await srStatus.textContent();
    expect(srText).toContain('オフライン保存');
  });
});
