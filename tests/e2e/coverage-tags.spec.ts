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

async function seedQuestions(request: any) {
  const headers = { 'x-user-email': 'demo@example.com' };
  const tags = [
    ['定義', '法令'],
    ['数量', '指定数量'],
    ['危険物', '分類'],
  ];
  for (let i = 0; i < tags.length; i++) {
    for (let k = 0; k < 4; k++) {
      await request.post('/api/admin/questions', {
        headers,
        data: {
          subjectKey: 'law',
          slug: `cv-${i}-${k}-${Date.now()}`,
          stem: `カバレッジ #${i}-${k}`,
          explanation: '',
          difficulty: 1,
          tags: tags[i],
          choices: [
            { label: 'A', text: 'A', isCorrect: true },
            { label: 'B', text: 'B', isCorrect: false },
            { label: 'C', text: 'C', isCorrect: false },
            { label: 'D', text: 'D', isCorrect: false },
          ],
        },
      });
    }
  }
}

async function seedAnswers(request: any) {
  // タグ「定義」を2問、「危険物」を1問だけ解いた履歴にする（正誤は混ぜる）
  const headers = { 'x-user-email': 'demo@example.com' };
  const list = await request.get('/api/admin/questions?q=cv-').then((r: any) => r.json());
  const items = list.items || [];
  for (let i = 0; i < 3; i++) {
    const sess = await request
      .post('/api/drill/sessions', { headers, data: { subject: 'law' } })
      .then((r: any) => r.json());
    const qid = items[i]?.id;
    await request.post(`/api/drill/sessions/${sess.sessionId}/answer`, {
      headers,
      data: { questionId: qid, choiceId: 'dummy', isCorrect: i % 2 === 0, latencyMs: 700 },
    });
  }
}

test.describe('Coverage tags', () => {
  test('APIが行を返し、/coverageで表示＆CTAが出る', async ({ page, request }) => {
    await login(page);
    await seedQuestions(request);
    await seedAnswers(request);

    const j = await request
      .get('/api/coverage/tags?qualification=otsu4&subject=law')
      .then((r) => r.json());
    expect(Array.isArray(j.items)).toBeTruthy();
    expect(j.items.length).toBeGreaterThan(0);

    await page.goto('/coverage');
    await expect(page.locator('[data-page="coverage"]')).toBeVisible();
    await expect(page.locator('table')).toBeVisible();
    // 何かしらの「集中ドリル」CTA
    await expect(page.locator('a:has-text("集中ドリル")').first()).toBeVisible();
  });
});
