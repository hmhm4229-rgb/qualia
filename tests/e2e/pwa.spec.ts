import { test, expect } from '@playwright/test';

test.describe('PWA', () => {
  test('manifest が提供される', async ({ request }) => {
    const r = await request.get('/manifest.webmanifest');
    expect(r.ok()).toBeTruthy();
    const j = await r.json();
    expect(j.name).toContain('Qualia');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sizes = j.icons.map((i: any) => i.sizes);
    expect(sizes).toContain('192x192');
    expect(sizes).toContain('512x512');
  });

  test('Service Worker が登録される', async ({ page }) => {
    await page.goto('/dashboard');

    // Wait for SW to be registered
    await page.waitForFunction(
      () => !!(navigator.serviceWorker && navigator.serviceWorker.controller),
      { timeout: 10000 }
    );

    // Check that SW is active
    const swRegistered = await page.evaluate(() => {
      return navigator.serviceWorker.controller !== null;
    });

    expect(swRegistered).toBeTruthy();
  });

  test('オフラインページが存在する', async ({ page }) => {
    await page.goto('/offline');
    await page.waitForLoadState('domcontentloaded');
    await expect(page.locator('h1:has-text("オフラインです")')).toBeVisible();
    await expect(page.locator('button:has-text("再読み込み")')).toBeVisible();
  });
});
