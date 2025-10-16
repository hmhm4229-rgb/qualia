import { test, expect } from '@playwright/test';
import type { APIRequestContext, Page } from '@playwright/test';

async function login(page: Page) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([
    page.waitForURL(/\/dashboard$/),
    page.locator('[data-qa="login-submit"]').click(),
  ]);
}

async function createQuestion(
  request: APIRequestContext,
  slug: string,
  subject: 'law' | 'physchem' | 'property_fire' = 'law',
) {
  const headers = { 'x-user-email': 'demo@example.com' };
  const response = await request.post('/api/admin/questions', {
    data: {
      subjectKey: subject,
      slug,
      stem: `CSV用: ${slug}`,
      explanation: 'E2E',
      difficulty: 1,
      tags: ['csv'],
      choices: [
        { label: 'A', text: 'A', isCorrect: true },
        { label: 'B', text: 'B', isCorrect: false },
        { label: 'C', text: 'C', isCorrect: false },
        { label: 'D', text: 'D', isCorrect: false },
      ],
    },
    headers,
  });
  expect(response.ok()).toBeTruthy();
  const created = (await response.json()) as { id: string };
  const detail = await request
    .get(`/api/admin/questions/${created.id}`, { headers })
    .then((res) => res.json());
  return detail;
}

test.describe('History CSV export', () => {
  test('APIでCSVがダウンロードできる', async ({ page, request }) => {
    await login(page);

    const headers = { 'x-user-email': 'demo@example.com' };
    const question = await createQuestion(request, `csv-${Date.now()}`, 'law');
    const session = await request
      .post('/api/drill/sessions', { data: { subject: 'law' }, headers })
      .then((res) => res.json());

    const wrongChoice = question.choices.find((choice: any) => choice.label !== 'A');
    expect(wrongChoice).toBeTruthy();

    await request.post(`/api/drill/sessions/${session.sessionId}/answer`, {
      data: {
        questionId: question.id,
        choiceId: wrongChoice.id,
        latencyMs: 2500,
        isCorrect: false,
      },
      headers,
    });

    const response = await request.get('/api/attempts/export?type=drill&subject=law', {
      headers,
    });
    expect(response.ok()).toBeTruthy();
    const text = await response.text();
    expect(text).toContain('kind');
    expect(text).toContain('drill');
    expect(text).toContain('question_id');
  });

  test('UIボタンが表示される', async ({ page }) => {
    await login(page);
    await page.goto('/history');
    await expect(page.locator('[data-qa="csv-bar"]')).toBeVisible();
    await expect(page.locator('[data-qa="btn-export-csv"]')).toBeVisible();
  });
});
