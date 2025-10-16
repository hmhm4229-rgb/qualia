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

async function createQuestion(request: APIRequestContext, diff: number, slug: string) {
  const response = await request.post('/api/admin/questions', {
    data: {
      subjectKey: 'law',
      slug,
      stem: `E2E ADAPT diff=${diff}`,
      explanation: 'E2E',
      difficulty: diff,
      tags: ['adapt'],
      choices: [
        { label: 'A', text: 'A', isCorrect: true },
        { label: 'B', text: 'B', isCorrect: false },
        { label: 'C', text: 'C', isCorrect: false },
        { label: 'D', text: 'D', isCorrect: false },
      ],
    },
  });
  expect(response.ok()).toBeTruthy();
  return response.json();
}

test.describe('Adaptive drill', () => {
  test('正答・高速→難易度が上がる / 誤答・遅い→下がる', async ({ page, request }) => {
    await login(page);

    for (let i = 1; i <= 3; i += 1) {
      await createQuestion(request, 1, `law-adapt-easy-${i}`);
      await createQuestion(request, 5, `law-adapt-hard-${i}`);
    }

    for (let i = 0; i < 3; i += 1) {
      const next = await request
        .get('/api/drill/next?subject=law&tag=adapt&limit=1')
        .then((res) => res.json());
      const qid = next.items[0].id;

      const session = await request
        .post('/api/drill/sessions', { data: { subject: 'law' } })
        .then((res) => res.json());
      const detail = await request
        .get(`/api/admin/questions/${qid}`)
        .then((res) => res.json());
      const correct = detail.choices.find((c: { isCorrect: boolean }) => c.isCorrect);
      await request.post(`/api/drill/sessions/${session.sessionId}/answer`, {
        data: { questionId: qid, choiceId: correct.id, latencyMs: 3000 },
      });
      await request.post(`/api/drill/sessions/${session.sessionId}/finish`);
    }

    const up = await request
      .get('/api/drill/next?subject=law&tag=adapt&limit=1')
      .then((res) => res.json());
    expect(up.meta.target).toBeGreaterThanOrEqual(2);

    const q2 = up.items[0].id;
    const session2 = await request
      .post('/api/drill/sessions', { data: { subject: 'law' } })
      .then((res) => res.json());
    const detail2 = await request
      .get(`/api/admin/questions/${q2}`)
      .then((res) => res.json());
    const wrong = detail2.choices.find((c: { isCorrect: boolean }) => !c.isCorrect);
    await request.post(`/api/drill/sessions/${session2.sessionId}/answer`, {
      data: { questionId: q2, choiceId: wrong.id, latencyMs: 25000 },
    });
    await request.post(`/api/drill/sessions/${session2.sessionId}/finish`);

    const down = await request
      .get('/api/drill/next?subject=law&tag=adapt&limit=1')
      .then((res) => res.json());
    expect(down.meta.target).toBeLessThanOrEqual(4);
  });
});
