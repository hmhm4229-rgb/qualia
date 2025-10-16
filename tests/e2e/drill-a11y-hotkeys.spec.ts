import { test, expect, type Page, type APIRequestContext } from '@playwright/test';

async function login(page: Page) {
  await page.goto('/login');
  await page.locator('[data-qa="login-email"]').fill('demo@example.com');
  await page.locator('[data-qa="login-password"]').fill('demo');
  await Promise.all([page.waitForURL(/\/dashboard$/), page.locator('[data-qa="login-submit"]').click()]);
}

async function seedQ(request: APIRequestContext) {
  const r = await request.post('/api/admin/questions', {
    data: {
      subjectKey: 'law',
      slug: `hk-${Date.now()}`,
      stem: 'ホットキーE2E：正解はB',
      explanation: '解説テキスト',
      difficulty: 1,
      tags: ['hotkeys'],
      choices: [
        { label: 'A', text: 'A', isCorrect: false },
        { label: 'B', text: 'B', isCorrect: true },
        { label: 'C', text: 'C', isCorrect: false },
        { label: 'D', text: 'D', isCorrect: false },
      ],
    },
  });
  return r.json();
}

test.describe('Drill hotkeys & a11y', () => {
  test('数字/英字/Enter/E/N/? が動く', async ({ page, request }) => {
    await login(page);
    await seedQ(request);

    await page.goto('/drill?subject=law&limit=1');
    await expect(page.locator('[data-qa="sr-status"]')).toBeAttached();
    await expect(page.locator('[data-qa="choice-A"]')).toBeVisible();

    // 2 -> B を選択
    await page.keyboard.press('2');
    await page.waitForTimeout(200);
    await expect(page.locator('[data-qa="choice-B"]')).toHaveAttribute('aria-checked', 'true');

    // Enter で回答 → sr-status に 正解/不正解 のいずれかが入る
    await page.keyboard.press('Enter');
    await page.waitForTimeout(500);
    const srText = await page.locator('[data-qa="sr-status"]').textContent();
    expect(srText).toMatch(/正解|不正解/);

    // E で解説を開閉（btn-explain がある前提）
    await page.keyboard.press('KeyE');
    await page.waitForTimeout(300);
    await expect(page.locator('[data-qa="explanation"]')).toBeVisible();

    // ? でヘルプトグル（ホットキーオーバーレイ出現）
    await page.keyboard.press('?');
    await expect(page.getByText('ショートカット')).toBeVisible();

    // もう一度 ? でヘルプ閉じる
    await page.keyboard.press('?');
    await expect(page.getByText('ショートカット')).not.toBeVisible();
  });

  test('A/B/C/D キーで選択できる', async ({ page, request }) => {
    await login(page);
    await seedQ(request);

    await page.goto('/drill?subject=law&limit=1');
    await expect(page.locator('[data-qa="choice-A"]')).toBeVisible();

    // A キーで選択
    await page.keyboard.press('KeyA');
    await page.waitForTimeout(200);
    await expect(page.locator('[data-qa="choice-A"]')).toHaveAttribute('aria-checked', 'true');

    // B キーで選択
    await page.keyboard.press('KeyB');
    await expect(page.locator('[data-qa="choice-B"]')).toHaveAttribute('aria-checked', 'true');

    // C キーで選択
    await page.keyboard.press('KeyC');
    await expect(page.locator('[data-qa="choice-C"]')).toHaveAttribute('aria-checked', 'true');

    // D キーで選択
    await page.keyboard.press('KeyD');
    await expect(page.locator('[data-qa="choice-D"]')).toHaveAttribute('aria-checked', 'true');
  });

  test('J/K で選択肢を移動できる', async ({ page, request }) => {
    await login(page);
    await seedQ(request);

    await page.goto('/drill?subject=law&limit=1');

    // 最初の選択肢にフォーカス
    await page.locator('[data-qa="choice-A"]').focus();

    // J で次へ移動
    await page.keyboard.press('KeyJ');
    await expect(page.locator('[data-qa="choice-B"]')).toHaveAttribute('aria-checked', 'true');

    // J でさらに次へ
    await page.keyboard.press('KeyJ');
    await expect(page.locator('[data-qa="choice-C"]')).toHaveAttribute('aria-checked', 'true');

    // K で前へ戻る
    await page.keyboard.press('KeyK');
    await expect(page.locator('[data-qa="choice-B"]')).toHaveAttribute('aria-checked', 'true');
  });

  test('radiogroup と role="radio" が存在する', async ({ page, request }) => {
    await login(page);
    await seedQ(request);

    await page.goto('/drill?subject=law&limit=1');

    // radiogroup の存在確認
    const radiogroup = page.locator('[role="radiogroup"]');
    await expect(radiogroup).toBeVisible();

    // radio 要素が4つ存在
    const radios = page.locator('[role="radio"]');
    await expect(radios).toHaveCount(4);

    // 各 radio に aria-checked 属性がある
    for (let i = 0; i < 4; i++) {
      await expect(radios.nth(i)).toHaveAttribute('aria-checked');
    }
  });
});
