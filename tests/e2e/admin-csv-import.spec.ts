import { test, expect } from '@playwright/test';

async function login(page: import('@playwright/test').Page) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([page.waitForURL(/\/dashboard$/), page.locator('[data-qa="login-submit"]').click()]);
}

const CSV = `slug,subjectKey,stem,explanation,difficulty,tags,choiceA,choiceB,choiceC,choiceD,correct
imp-001,law,"インポ1","","2","導入,法令","A1","B1","C1","D1","A"
imp-002,physchem,"インポ2","説明",3,"物理化学|基礎","Aa","Bb","Cc","Dd","B"
`;

test.describe('Admin CSV Import', () => {
  test('API validate → import → 問題が作成される', async ({ page }) => {
    await login(page);

    // validate
    let result = await page.evaluate(async (csv) => {
      const res = await fetch('/api/admin/questions/import?mode=validate', {
        method: 'POST',
        headers: { 'Content-Type': 'text/csv' },
        body: csv
      });
      return { status: res.status, json: await res.json() };
    }, CSV);

    expect(result.status).toBe(200);
    expect(result.json.ok).toBeTruthy();
    expect(result.json.rows).toBe(2);

    // import
    result = await page.evaluate(async (csv) => {
      const res = await fetch('/api/admin/questions/import?mode=import&upsert=1', {
        method: 'POST',
        headers: { 'Content-Type': 'text/csv' },
        body: csv
      });
      return { status: res.status, json: await res.json() };
    }, CSV);

    expect(result.status).toBe(200);
    expect(result.json.ok).toBeTruthy();
    expect((result.json.created?.length || 0) + (result.json.updated?.length || 0)).toBeGreaterThanOrEqual(2);

    // GETで確認
    const list = await page.evaluate(async () => {
      const res = await fetch('/api/admin/questions?q=imp-001&page=1&pageSize=10');
      return res.json();
    });
    expect((list.items||[]).some((x:any)=>x.slug==='imp-001')).toBeTruthy();
  });

  test('UIが表示される', async ({ page }) => {
    await login(page);
    await page.goto('/admin/questions/import');
    await expect(page.locator('[data-qa="import-page"]')).toBeVisible();
    await expect(page.locator('[data-qa="btn-validate"]')).toBeVisible();
    await expect(page.locator('[data-qa="btn-import"]')).toBeVisible();
  });
});
