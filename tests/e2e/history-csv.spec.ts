import { test, expect, Page } from '@playwright/test';

async function login(page: Page) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([
    page.waitForURL(/\/dashboard$/),
    page.locator('[data-qa="login-submit"]').click(),
  ]);
}

async function seedDrill(request: any) {
  // 1セッション作って回答
  const s = await request
    .post('/api/drill/sessions', { data: { subject: 'law' } })
    .then((r: any) => r.json());
  await request
    .post(`/api/drill/sessions/${s.sessionId}/answer`, {
      data: {
        questionId: s.items?.[0]?.id || 'q1',
        choiceId: 'c1',
        isCorrect: true,
        latencyMs: 800,
      },
    })
    .catch(() => {});
}

async function seedMock(request: any) {
  // 模試 → 提出（最低限）
  const m = await request.post('/api/mock/sessions', { data: {} }).then((r: any) => r.json());
  await request.post(`/api/mock/sessions/${m.sessionId}/submit`, { data: { answers: [] } });
}

test.describe('History CSV export', () => {
  test('attempts CSV がダウンロードできる', async ({ page, request }) => {
    await login(page);
    await seedDrill(request).catch(() => {});
    await seedMock(request).catch(() => {});

    const res = await request.get('/api/attempts/export.csv?kind=attempts');
    expect(res.status()).toBe(200);
    const text = await res.text();
    expect(text).toContain('attempt_id,kind,'); // ヘッダ
    expect(/,mock,/.test(text) || /,drill,/.test(text)).toBeTruthy();
  });

  test('answers CSV（明細）がダウンロードできる', async ({ page, request }) => {
    await login(page);
    await seedDrill(request).catch(() => {});
    const res = await request.get('/api/attempts/export.csv?kind=answers');
    expect(res.status()).toBe(200);
    const text = await res.text();
    expect(text).toContain('session_id,kind,created_at');
  });

  test('/history に CSV 出力バーが表示される', async ({ page }) => {
    await login(page);
    await page.goto('/history');
    await expect(page.locator('[data-qa="csv-bar"]')).toBeVisible();
    await expect(page.locator('[data-qa="sel-kind"]')).toBeVisible();
    await expect(page.locator('[data-qa="btn-download"]')).toBeVisible();
  });
});
