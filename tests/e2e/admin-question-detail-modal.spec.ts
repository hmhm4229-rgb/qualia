import { test, expect, Page } from '@playwright/test';

async function login(page: Page) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([page.waitForURL(/\/dashboard$/), page.locator('[data-qa="login-submit"]').click()]);
}

async function seedQuestion(request: any) {
  const headers = { 'x-user-email': 'demo@example.com' };
  const slug = `mdl-${Date.now()}`;
  const r = await request.post('/api/admin/questions', {
    headers,
    data: {
      subjectKey: 'law',
      slug,
      stem: 'モーダル編集のテスト',
      explanation: '',
      difficulty: 2,
      tags: ['初期', 'テスト'],
      choices: [
        { label: 'A', text: 'A', isCorrect: true },
        { label: 'B', text: 'B', isCorrect: false },
        { label: 'C', text: 'C', isCorrect: false },
        { label: 'D', text: 'D', isCorrect: false },
      ]
    }
  });
  const result = await r.json();
  return { ...result, slug }; // slugを明示的に返す
}

test.describe('Admin Question Detail Modal', () => {
  test('詳細を開いて、難易度とタグを保存できる', async ({ page, request }) => {
    await login(page);
    const q = await seedQuestion(request);

    await page.goto('/admin/questions/editor');

    // 検索ボックスでslugを検索して、作成した問題を表示
    await page.locator('[data-qa="q-search"]').fill(q.slug);

    // 一覧が出るのを待つ（検索後に少し待つ）
    await page.waitForTimeout(1000);
    await page.waitForSelector('tbody tr', { timeout: 10000 });

    // 先頭行の「詳細」を押す
    const btn = page.locator('[data-qa="btn-detail"]').first();
    await btn.waitFor({ state: 'visible', timeout: 5000 });
    await btn.click();

    // モーダルが開くのを待つ
    const modal = page.locator('[data-qa="q-modal"]');
    await expect(modal).toBeVisible();

    // 値を編集（モーダル内の要素を明示的に選択）
    await modal.locator('[data-qa="f-difficulty"]').selectOption('3');
    await modal.locator('[data-qa="f-tags"]').fill('初期, 変更後, 特訓');
    await modal.locator('[data-qa="f-subject"]').selectOption('physchem');

    // 保存（モーダル内の保存ボタンを使用）
    await modal.locator('[data-qa="btn-save"]').click();
    await expect(modal).toBeHidden({ timeout: 5000 });

    // APIで反映を確認
    const headers = { 'x-user-email': 'demo@example.com' };
    const list = await request.get(`/api/admin/questions?q=${q.slug}&page=1&pageSize=10`, { headers }).then((r: any) => r.json());
    const item = (list.items || []).find((x: any) => x.slug === q.slug);
    expect(item).toBeTruthy();
    expect(item.difficulty).toBe(3);
    expect(Array.isArray(item.tags)).toBeTruthy();
    // タグに「変更後」が含まれることを確認
    expect(item.tags).toContain('変更後');
  });
});
