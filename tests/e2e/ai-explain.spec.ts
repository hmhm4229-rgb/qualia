import { test, expect } from '@playwright/test';

test.describe('AI Explanation Drafts', () => {
  test('shows AI draft after incorrect answer in drill', async ({ page }) => {
    // Set userId in localStorage
    await page.goto('/drill');
    await page.evaluate(() => {
      localStorage.setItem('qualia:userId', 'test-user-123');
    });

    // Mock the drill session and answer APIs
    await page.route('**/api/drill/sessions', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ sessionId: 'test-session-123' })
      });
    });

    await page.route('**/api/drill/next*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          items: [{
            id: 'q-test-1',
            slug: 'test-question-1',
            stem: 'テスト問題です',
            explanation: '既存の解説',
            choices: [
              { id: 'c1', label: '1', text: '正解の選択肢' },
              { id: 'c2', label: '2', text: '誤答の選択肢' }
            ]
          }]
        })
      });
    });

    // Mock incorrect answer response
    await page.route('**/api/drill/sessions/*/answer', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ correct: false })
      });
    });

    // Mock AI draft generation
    await page.route('**/api/explanations/draft', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          draft: {
            id: 'draft-123',
            draftText: 'これはAI生成の解説です。正解は選択肢1です。',
            sourceModel: 'template',
            tokens: 0
          },
          cached: false
        })
      });
    });

    await page.reload();
    await page.waitForLoadState('networkidle');

    // Wait for question to load
    await expect(page.getByText('テスト問題です')).toBeVisible();

    // Select incorrect answer
    await page.click('[data-qa="choice-2"]');

    // Submit answer
    await page.click('[data-qa="btn-answer"]');

    // Check feedback shows incorrect
    await expect(page.locator('[data-qa="feedback"]')).toContainText('不正解');

    // Check AI draft appears
    await expect(page.locator('[data-qa="ai-draft"]')).toBeVisible();
    await expect(page.locator('[data-qa="ai-draft"]')).toContainText('これはAI生成の解説です');

    // Check feedback buttons are present
    await expect(page.locator('[data-qa="feedback-helpful"]')).toBeVisible();
    await expect(page.locator('[data-qa="feedback-not-helpful"]')).toBeVisible();
  });

  test('admin can review and approve drafts', async ({ page }) => {
    // Set admin userId
    await page.goto('/admin/explanations');
    await page.evaluate(() => {
      localStorage.setItem('qualia:userId', 'admin-user-123');
    });

    // Mock admin API to return pending drafts
    await page.route('**/api/admin/explanations?*', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            drafts: [{
              id: 'draft-456',
              questionId: 'q-test-2',
              userId: 'user-789',
              chosenLabel: '2',
              draftText: 'ドラフト解説のサンプルテキスト',
              status: 'pending',
              sourceModel: 'template',
              tokens: 50,
              createdAt: new Date().toISOString(),
              avgRating: 4.5,
              feedbackCount: 2,
              question: {
                id: 'q-test-2',
                stem: '管理者向けテスト問題',
                slug: 'admin-test-1',
                choices: [
                  { label: '1', text: '正解', isCorrect: true },
                  { label: '2', text: '誤答', isCorrect: false }
                ]
              },
              user: {
                id: 'user-789',
                email: 'user@example.com',
                name: 'Test User'
              }
            }]
          })
        });
      } else if (route.request().method() === 'POST') {
        // Mock approval action
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            draft: {
              id: 'draft-456',
              status: 'approved'
            }
          })
        });
      }
    });

    await page.reload();
    await page.waitForLoadState('networkidle');

    // Check page loaded
    await expect(page.locator('h1')).toContainText('AI解説ドラフト審査');

    // Check draft appears in table
    await expect(page.getByText('管理者向けテスト問題')).toBeVisible();
    await expect(page.getByText('ドラフト解説のサンプルテキスト')).toBeVisible();

    // Check action buttons are present
    await expect(page.getByRole('button', { name: '承認' })).toBeVisible();
    await expect(page.getByRole('button', { name: '却下' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'スパム' })).toBeVisible();
  });

  test('handles rate limit error gracefully', async ({ page }) => {
    await page.goto('/drill');
    await page.evaluate(() => {
      localStorage.setItem('qualia:userId', 'test-user-456');
    });

    // Mock drill APIs
    await page.route('**/api/drill/sessions', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ sessionId: 'test-session-456' })
      });
    });

    await page.route('**/api/drill/next*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          items: [{
            id: 'q-test-3',
            slug: 'test-question-3',
            stem: 'レート制限テスト問題',
            explanation: '',
            choices: [
              { id: 'c1', label: '1', text: '正解' },
              { id: 'c2', label: '2', text: '誤答' }
            ]
          }]
        })
      });
    });

    await page.route('**/api/drill/sessions/*/answer', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ correct: false })
      });
    });

    // Mock rate limit error (429)
    await page.route('**/api/explanations/draft', async (route) => {
      await route.fulfill({
        status: 429,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Rate limit exceeded. Maximum 30 drafts per day.'
        })
      });
    });

    await page.reload();
    await page.waitForLoadState('networkidle');

    // Answer incorrectly
    await page.click('[data-qa="choice-2"]');
    await page.click('[data-qa="btn-answer"]');

    // Check error message is shown
    await expect(page.getByText('本日の生成上限に達しました')).toBeVisible();
  });
});
