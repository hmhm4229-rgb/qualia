import { test, expect } from '@playwright/test';

async function login(page: any) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([page.waitForURL(/\/dashboard$/), page.locator('[data-qa="login-submit"]').click()]);
}

test.describe('Theme, Icons, and Japanese UI', () => {
  test('日本語ラベルとダークテーマ切替が動く', async ({ page }) => {
    await login(page);

    // ボトムナビの日本語ラベル確認
    const bottomNav = page.locator('nav[aria-label="ボトムナビ"]');
    await expect(bottomNav.getByRole('link', { name: 'ホーム' })).toBeVisible();
    await expect(bottomNav.getByRole('link', { name: 'ドリル' })).toBeVisible();
    await expect(bottomNav.getByRole('link', { name: '模試' })).toBeVisible();
    await expect(bottomNav.getByRole('link', { name: '履歴' })).toBeVisible();
    await expect(bottomNav.getByRole('link', { name: '設定' })).toBeVisible();

    // アイコン(svg) が存在確認
    const dashboardIcon = page.locator('nav [data-qa="bottom-dashboard"] svg');
    await expect(dashboardIcon).toBeVisible();

    // 設定ページへ移動
    await bottomNav.getByRole('link', { name: '設定' }).click();
    await page.waitForLoadState('networkidle');

    // テーマ選択が存在することを確認
    const themeSelect = page.locator('[data-qa="theme-select"]');
    await expect(themeSelect).toBeVisible();

    // ダークテーマに変更
    await themeSelect.selectOption('dark');

    // html に dark クラスが付くことを確認
    const hasDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    expect(hasDark).toBeTruthy();

    // ライトテーマに戻す
    await themeSelect.selectOption('light');

    // dark クラスが外れることを確認
    const hasDark2 = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    expect(hasDark2).toBeFalsy();

    // システム設定に戻す
    await themeSelect.selectOption('system');
  });

  test('Lucide icons are rendered in BottomNav', async ({ page }) => {
    await login(page);

    // 各ボトムナビアイテムにSVGアイコンが含まれることを確認
    const navItems = ['dashboard', 'drill', 'mock', 'history', 'settings'];
    for (const item of navItems) {
      const svg = page.locator(`nav [data-qa="bottom-${item}"] svg`);
      await expect(svg).toBeVisible();
    }
  });

  test('Cards use new design token classes', async ({ page }) => {
    await login(page);
    await page.goto('/settings');
    await page.waitForLoadState('networkidle');

    // card クラスを持つ要素が存在することを確認
    const cards = page.locator('.card');
    const count = await cards.count();
    expect(count).toBeGreaterThan(0);
  });
});
