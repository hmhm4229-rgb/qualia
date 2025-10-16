import { test, expect } from '@playwright/test';

test.describe('History backed by DB', () => {
  test('Mock提出→Historyに1件以上→CSV出力ヘッダ', async ({ page, request }) => {
    // まずモックを1件作成して提出
    const mk = await request.post('/api/mock/sessions');
    expect(mk.ok()).toBeTruthy();
    const { sessionId } = await mk.json();
    const sub = await request.post(`/api/mock/sessions/${sessionId}/submit`, { data: { answers: {} } });
    expect(sub.ok()).toBeTruthy();

    // History に表示される
    await page.goto('/history');
    await expect(page.locator('[data-page="history"]')).toBeVisible();
    // ensure at least one history item
    const count = await page.locator('[data-qa="history-item"]').count();
    expect(count).toBeGreaterThan(0);

    // CSV のヘッダ検証（既存テスト互換）
    const res = await request.get('/api/attempts/export');
    expect(res.ok()).toBeTruthy();
    const body = await res.text();
    expect(body.startsWith('"attempt_id","kind","started_at"')).toBeTruthy();
  });
});

