import { test, expect } from '@playwright/test';

test.describe('Global Nav', () => {
  test('ヘッダー表示とリンク存在', async ({ page }) => {
    await page.goto('/');
    const nav = page.locator('[data-qa="nav-root"]');
    await expect(nav).toBeVisible();
    for (const qa of [
      'nav-home','nav-dashboard','nav-drill','nav-mock',
      'nav-history','nav-flashcards','nav-pricing','nav-settings'
    ]) {
      await expect(page.locator(`[data-qa="${qa}"]`)).toBeVisible();
    }
  });

  test('主要リンクに遷移できる', async ({ page }) => {
    const checks: Array<{qa: string, url: RegExp, marker?: RegExp}> = [
      { qa: 'nav-dashboard',  url: /\/dashboard$/,                marker: /dashboard/i },
      { qa: 'nav-drill',      url: /\/drill\?subject=law/,        }, // data-page="drill" があればOK
      { qa: 'nav-history',    url: /\/history$/,                  },
      { qa: 'nav-flashcards', url: /\/flashcards$/,               },
      { qa: 'nav-pricing',    url: /\/pricing$/,                  },
      { qa: 'nav-settings',   url: /\/settings$/,                 },
    ];
    for (const c of checks) {
      await page.goto('/');
      await page.locator(`[data-qa="${c.qa}"]`).click();
      await expect(page).toHaveURL(c.url);
    }
  });
});
