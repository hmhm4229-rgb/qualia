import { test, expect, Page } from '@playwright/test';
import { execSync } from 'node:child_process';

async function login(page: Page) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([page.waitForURL(/\/dashboard$/), page.locator('[data-qa="login-submit"]').click()]);
}

test.describe('Seed CLI', () => {
  test('CSV と NDJSON を投入できる', async ({ page }) => {
    await login(page);

    // CSV
    execSync('npx tsx scripts/seed-questions.ts --file seeds/otsu4.sample.csv --format csv --qualification otsu4', { stdio: 'inherit' });
    // NDJSON
    execSync('npx tsx scripts/seed-questions.ts --file seeds/otsu4.sample.ndjson --format ndjson --qualification otsu4', { stdio: 'inherit' });

    // 管理APIから存在を確認（既存の検索APIに合わせて調整）
    const list = await page.evaluate(async () => {
      const res = await fetch('/api/admin/questions?q=seed-cli-&page=1&pageSize=50');
      return res.json();
    });
    expect(Array.isArray(list.items)).toBeTruthy();
    expect(list.items.length).toBeGreaterThan(0);
  });
});
