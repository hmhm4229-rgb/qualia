import { test, expect, Page, APIRequestContext } from '@playwright/test';

async function login(page: Page) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([
    page.waitForURL(/\/dashboard$/),
    page.locator('[data-qa="login-submit"]').click(),
  ]);
}

async function seedQuestions(request: APIRequestContext) {
  const headers = { 'x-user-email': 'demo@example.com' };
  const ids: string[] = [];
  for (let i = 0; i < 10; i++) {
    const response = await request.post('/api/admin/questions', {
      headers,
      data: {
        subjectKey: 'law',
        slug: `wf-${i}-${Date.now()}-${Math.random()}`,
        stem: `wrongFirst シード #${i}`,
        explanation: 'E2E wrongFirst test',
        difficulty: 1,
        tags: ['wf', 'law'],
        choices: [
          { label: 'A', text: 'A', isCorrect: false },
          { label: 'B', text: 'B', isCorrect: true },
          { label: 'C', text: 'C', isCorrect: false },
          { label: 'D', text: 'D', isCorrect: false },
        ],
      },
    });
    if (!response.ok()) {
      const errorBody = await response.text();
      console.error(`Failed to create question ${i}: ${response.status()} - ${errorBody}`);
    }
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    ids.push(data.id);
  }
  return ids;
}

async function makeWrongHistory(request: APIRequestContext, ids: string[], nWrong = 3) {
  const headers = { 'x-user-email': 'demo@example.com' };
  // 直近N問をわざと誤答として記録
  for (let i = 0; i < nWrong; i++) {
    const sess = await request.post('/api/drill/sessions', {
      data: { subject: 'law' },
    });
    const sessData = await sess.json();

    const qDetail = await request.get(`/api/admin/questions/${ids[i]}`, { headers });
    const qData = await qDetail.json();
    const wrongChoice = qData.choices.find((c: { isCorrect: boolean }) => !c.isCorrect);

    await request.post(`/api/drill/sessions/${sessData.sessionId}/answer`, {
      data: { questionId: ids[i], choiceId: wrongChoice.id, isCorrect: false, latencyMs: 500 },
    });
  }
}

test.describe('Drill wrongFirst', () => {
  test('wrongFirst=1 で直近誤答が先頭に来る', async ({ page, request }) => {
    await login(page);
    const ids = await seedQuestions(request);
    await makeWrongHistory(request, ids, 3);

    const res = await request.get('/api/questions?subject=law&limit=5&wrongFirst=1');
    expect(res.ok()).toBeTruthy();
    const json = await res.json();
    const firstIds = (json.items || []).map((x: { id: string }) => x.id);

    // 直近誤答3件のうち、少なくとも1件は先頭ブロックに含まれるはず
    const hasWrongInTop = firstIds.slice(0, 3).some((id: string) => ids.slice(0, 3).includes(id));
    expect(hasWrongInTop).toBeTruthy();
  });

  test('exclude で既出を除外できる', async ({ page, request }) => {
    await login(page);
    const ids = await seedQuestions(request);

    // 最初の2つを除外指定
    const ex = ids.slice(0, 2).join(',');
    const res = await request.get(
      `/api/questions?subject=law&limit=10&wrongFirst=1&exclude=${ex}`
    );
    expect(res.ok()).toBeTruthy();
    const json = await res.json();
    const got = (json.items || []).map((x: { id: string }) => x.id);

    // 除外したIDが結果に含まれないことを確認
    const hasExcluded = got.some((id: string) => ids.slice(0, 2).includes(id));
    expect(hasExcluded).toBeFalsy();
  });

  test('UIで直近誤答優先チェックボックスを切り替えできる', async ({ page }) => {
    await page.goto('/drill');

    // 直近誤答優先をチェック
    const wrongFirstCheckbox = page.locator('input[type="checkbox"]:near(:text("直近誤答優先"))').first();
    await wrongFirstCheckbox.check();

    // 適用ボタンをクリック
    await page.click('[data-qa="btn-apply-drill-filter"]');

    // URLにwrongFirst=1が含まれることを確認
    await expect(page).toHaveURL(/wrongFirst=1/);
  });

  test('wrongFirst と subject/tags を併用できる', async ({ page, request }) => {
    await login(page);
    const ids = await seedQuestions(request);
    await makeWrongHistory(request, ids, 2);

    const res = await request.get(
      '/api/questions?subject=law&tags=wf&limit=5&wrongFirst=1'
    );
    expect(res.ok()).toBeTruthy();
    const json = await res.json();
    expect(json.items).toBeDefined();
    expect(json.filters.wrongFirst).toBe(true);
    expect(json.filters.subject).toBe('law');
  });

  test('excludeCount がレスポンスに含まれる', async ({ page, request }) => {
    await login(page);
    const ids = await seedQuestions(request);

    const ex = ids.slice(0, 3).join(',');
    const res = await request.get(
      `/api/questions?subject=law&limit=10&wrongFirst=1&exclude=${ex}`
    );
    expect(res.ok()).toBeTruthy();
    const json = await res.json();
    expect(json.excludeCount).toBe(3);
  });
});
