import { test, expect } from '@playwright/test';

async function login(page: any) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([page.waitForURL(/\/dashboard$/), page.locator('[data-qa="login-submit"]').click()]);
}

test('Result → 弱点ドリル クリックで loop が +1', async ({ page }) => {
  await login(page);

  await page.goto('/dashboard');
  const beforeText = await page.locator('[data-qa="loop-count"]').innerText().catch(()=> '0');
  const before = Number(beforeText || '0');

  await page.goto('/result?law=30&physchem=70&property_fire=80');
  await Promise.all([
    page.waitForURL(/\/drill\?subject=law/),
    page.locator('a[data-qa="weakness-cta"][href="/drill?subject=law"]').click(),
  ]);

  await page.goto('/dashboard');
  const after = Number(await page.locator('[data-qa="loop-count"]').innerText());
  expect(after).toBe(before + 1);
});

