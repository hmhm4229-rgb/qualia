import { test, expect } from '@playwright/test';
import type { Page, APIRequestContext } from '@playwright/test';

async function login(page: Page) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([
    page.waitForURL(/\/dashboard$/),
    page.locator('[data-qa="login-submit"]').click()
  ]);
}

async function seedQuestion(
  request: APIRequestContext,
  slug: string,
  tags: string[],
  subjectKey: 'law' | 'physchem' | 'property_fire' = 'law'
) {
  const r = await request.post('/api/admin/questions', {
    data: {
      subjectKey,
      slug,
      stem: `タグE2E: ${slug}`,
      explanation: 'E2E',
      difficulty: 1,
      tags,
      choices: [
        { label: 'A', text: 'A', isCorrect: true },
        { label: 'B', text: 'B', isCorrect: false },
        { label: 'C', text: 'C', isCorrect: false },
        { label: 'D', text: 'D', isCorrect: false }
      ]
    },
    headers: {
      'x-user-email': 'demo@example.com'
    }
  });
  return r.json();
}

test.describe('Tags admin', () => {
  test('改名→統合→削除 が反映される', async ({ page, request }) => {
    await login(page);

    // シード：3問 (tag = 引火点×1, 燃焼×2)
    const ts = Date.now();
    await seedQuestion(request, `tag-${ts}-1`, ['引火点'], 'law');
    await seedQuestion(request, `tag-${ts}-2`, ['燃焼'], 'law');
    await seedQuestion(request, `tag-${ts}-3`, ['燃焼'], 'law');

    // UIで開く
    await page.goto('/admin/tags');
    await expect(page.locator('[data-page="admin-tags"]')).toBeVisible();

    // --- 改名: 引火点 -> 引火温度
    page.once('dialog', d => d.accept('引火温度'));
    await page.locator('tr:has-text("引火点") [data-qa="btn-rename"]').click();
    await page.waitForTimeout(1000);
    // 一覧再取得
    await page.reload();
    await expect(page.locator('tr:has-text("引火温度")')).toBeVisible();

    // --- 統合: 燃焼 -> 引火温度
    page.once('dialog', d => d.accept('引火温度'));
    await page.locator('tr:has-text("燃焼") [data-qa="btn-merge"]').click();
    await page.waitForTimeout(1000);
    await page.reload();
    // 引火温度 の件数が 3 になっている想定 (引火点1 + 燃焼2 = 3)
    const row = page.locator('tr:has-text("引火温度")');
    await expect(row).toBeVisible();
    const cnt = await row.locator('td').nth(1).innerText();
    expect(Number(cnt)).toBeGreaterThanOrEqual(3);

    // --- 削除: 引火温度
    page.once('dialog', d => d.accept());
    await page.locator('tr:has-text("引火温度") [data-qa="btn-delete"]').click();
    await page.waitForTimeout(1000);
    await page.reload();
    // 一覧から消えている
    await expect(page.locator('tr:has-text("引火温度")')).toHaveCount(0);
  });
});
