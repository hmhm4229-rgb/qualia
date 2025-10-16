import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

async function login(page: Page) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([
    page.waitForURL(/\/dashboard$/),
    page.locator('[data-qa="login-submit"]').click()
  ]);
}

const CSV1 = `slug,subjectKey,stem,explanation,difficulty,tags,correct,A,B,C,D
"law-0001",law,"危険物とは？","定義の説明",2,"定義;基礎","B","水","石油","ガソリン","砂"
"pc-0001",physchem,"引火点は？","最低温度のこと",1,"引火点","C","10℃","20℃","30℃","40℃"`;

const CSV2 = `slug,subjectKey,stem,explanation,difficulty,tags,correct,A,B,C,D
"law-0001",law,"危険物とは？(更新)","定義の説明(更新)",3,"定義;基礎","B","水","石油","ガソリン","砂"
"pc-0001",physchem,"引火点は？(更新)","最低温度のこと(更新)",2,"引火点","C","10℃","20℃","30℃","40℃"`;

test.describe('CSV Import', () => {
  test('作成→更新が動く', async ({ page, request }) => {
    await login(page);

    // 1) 作成
    const r1 = await request
      .post('/api/admin/questions/import', {
        data: { csv: CSV1 },
        headers: { 'x-user-email': 'demo@example.com' }
      })
      .then(r => r.json());
    expect(r1.ok).toBeTruthy();
    expect(r1.created).toBe(2);

    // 2) 更新
    const r2 = await request
      .post('/api/admin/questions/import', {
        data: { csv: CSV2 },
        headers: { 'x-user-email': 'demo@example.com' }
      })
      .then(r => r.json());
    expect(r2.ok).toBeTruthy();
    expect(r2.updated).toBe(2);

    // 3) UIからも成功表示が出る
    await page.goto('/admin/questions/import');
    await page.fill('textarea', CSV2);
    await Promise.all([
      page.waitForResponse(
        res => res.url().includes('/api/admin/questions/import') && res.request().method() === 'POST'
      ),
      page.locator('[data-qa="btn-import"]').click()
    ]);
    await expect(page.locator('[data-qa="import-result"]')).toContainText('更新 2 件');

    // 4) 問い合わせ（任意）：法令の問題が取得できること
    const qs = await request
      .get('/api/questions?qualification=otsu4&subject=law&limit=50')
      .then(r => r.json());
    const slugs = qs.items.map((x: { slug: string }) => x.slug);
    expect(slugs).toContain('law-0001');
  });
});
