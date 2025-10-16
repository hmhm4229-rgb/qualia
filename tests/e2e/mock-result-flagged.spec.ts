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

async function mkQ(
  request: APIRequestContext,
  subjectKey: 'law' | 'physchem' | 'property_fire',
  slug: string,
  correct: 'A' | 'B' | 'C' | 'D'
) {
  const labels = ['A', 'B', 'C', 'D'] as const;
  const r = await request.post('/api/admin/questions', {
    data: {
      qualificationCode: 'otsu4',
      subjectKey,
      slug,
      stem: `結果テスト: ${slug}`,
      explanation: 'E2E',
      difficulty: 1,
      tags: ['result'],
      choices: labels.map(l => ({
        label: l,
        text: `${slug}-${l}`,
        isCorrect: l === correct
      }))
    },
    headers: {
      'x-user-email': 'demo@example.com'
    }
  });
  const json = await r.json();
  if (!json.id || !json.choices) {
    throw new Error(`Failed to create question: ${JSON.stringify(json)}`);
  }
  return json;
}

test.describe('Mock result with flagged subjects', () => {
  test('物理化学が <40% で赤強調＆CTA表示', async ({ page, request }) => {
    await login(page);

    // データ：物理化学2問（うち正解0）、法令2問（正解2）
    const qP1 = await mkQ(request, 'physchem', 'mr-p1', 'B');
    const qP2 = await mkQ(request, 'physchem', 'mr-p2', 'C');
    const qL1 = await mkQ(request, 'law', 'mr-l1', 'A');
    const qL2 = await mkQ(request, 'law', 'mr-l2', 'D');

    const sess = await request.post('/api/mock/sessions', {
      data: { qualification: 'otsu4' }
    }).then(r => r.json());

    // 物理化学：誤答×2
    await request.post(`/api/mock/sessions/${sess.sessionId}/answer`, {
      data: {
        questionId: qP1.id,
        choiceId: qP1.choices.find((c: any) => c.label !== 'B').id,
        isCorrect: false,
        latencyMs: 7000,
        subjectKey: 'physchem'
      }
    });
    await request.post(`/api/mock/sessions/${sess.sessionId}/answer`, {
      data: {
        questionId: qP2.id,
        choiceId: qP2.choices.find((c: any) => c.label !== 'C').id,
        isCorrect: false,
        latencyMs: 7000,
        subjectKey: 'physchem'
      }
    });

    // 法令：正答×2
    await request.post(`/api/mock/sessions/${sess.sessionId}/answer`, {
      data: {
        questionId: qL1.id,
        choiceId: qL1.choices.find((c: any) => c.label === 'A').id,
        isCorrect: true,
        latencyMs: 5000,
        subjectKey: 'law'
      }
    });
    await request.post(`/api/mock/sessions/${sess.sessionId}/answer`, {
      data: {
        questionId: qL2.id,
        choiceId: qL2.choices.find((c: any) => c.label === 'D').id,
        isCorrect: true,
        latencyMs: 5000,
        subjectKey: 'law'
      }
    });

    // 結果ページへ
    await page.goto(`/mock/${sess.sessionId}/result`);
    await expect(page.locator('[data-page="mock-result"]')).toBeVisible();

    // 物理化学の行が赤強調＆CTAあり
    const row = page.locator('[data-qa="row-physchem"]');
    await expect(row).toHaveClass(/bg-red-50/);
    await expect(row.locator('[data-qa="cta-weak-physchem"]')).toBeVisible();

    // CTAリンクが /drill?subject=physchem である
    const href = await row.locator('[data-qa="cta-weak-physchem"]').getAttribute('href');
    expect(href).toMatch(/\?subject=physchem/);

    // 足切りバッジ（赤い注意書き）が出る
    await expect(row).toContainText('足切り');
  });
});
