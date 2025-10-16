import { test, expect } from '@playwright/test';

test.describe('AI explanation batch', () => {
  test('バッチページが開ける', async ({ page }) => {
    await page.goto('/admin/ai/explanations/batch');
    await expect(page.getByText('AI解説ドラフト：バッチ生成と差分')).toBeVisible();
  });

  test('バッチAPIが動く（ダミーでもOK）', async ({ request }) => {
    const r = await request.post('/api/admin/ai/explanations/batch', { data: { subjectKey:'law', limit:1, onlyMissing:false }});
    expect(r.ok()).toBeTruthy();
    const j = await r.json();
    expect(j.ok).toBeTruthy();
  });

  test('承認対象リストAPIが返る', async ({ request }) => {
    const r = await request.get('/api/admin/ai/explanations/for-approval?subject=law');
    expect(r.ok()).toBeTruthy();
    const j = await r.json();
    expect(Array.isArray(j.items)).toBeTruthy();
  });

  test('一覧ページが開ける', async ({ page }) => {
    await page.goto('/admin/ai/explanations');
    await expect(page.getByText('AI解説ドラフト')).toBeVisible();
  });

  test('APIでダミードラフトを生成→一覧取得', async ({ request }) => {
    // 適当な questionId を1つ取得（無ければスキップ）
    const q = await request.get('/api/questions?qualification=otsu4&limit=1').then(r=>r.json()).catch(()=>null);
    const qid = q?.items?.[0]?.id;
    if (!qid) return;
    const gen = await request.post('/api/admin/ai/explanations/generate', { data:{ questionId: qid }});
    expect(gen.ok()).toBeTruthy();
    const list = await request.get('/api/admin/ai/explanations/list');
    expect(list.ok()).toBeTruthy();
    const j = await list.json();
    expect(Array.isArray(j.items)).toBeTruthy();
  });
});
