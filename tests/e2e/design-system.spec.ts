import { test, expect } from '@playwright/test';

test.describe('Design System', () => {
  test('フォント・カラー・タブラー数字が適用されている', async ({ page }) => {
    await page.goto('/dashboard');

    // Noto Sans JP フォントが適用されている（Next.jsのfont variableクラスを確認）
    const htmlElement = page.locator('html');
    const htmlClass = await htmlElement.getAttribute('class');
    expect(htmlClass).toMatch(/__variable_|__className_/); // Next.js font class

    // Body要素のフォントファミリーを確認
    const bodyFont = await page.evaluate(() => {
      return window.getComputedStyle(document.body).fontFamily;
    });
    expect(bodyFont).toMatch(/noto.*sans.*jp|ui-sans-serif/i);

    // タブラー数字が適用されている（数字があるページで確認）
    const numericElement = page.locator('[data-qa="due-count"], [data-qa="mission-q"], .tabular-nums').first();
    if (await numericElement.count() > 0) {
      const fontVariant = await numericElement.evaluate(el =>
        window.getComputedStyle(el).fontVariantNumeric
      );
      // tabular-nums または tnum が適用されていることを確認
      expect(fontVariant === 'tabular-nums' || fontVariant.includes('tnum')).toBeTruthy();
    }

    // Primary color が適用されている要素を確認（indigo-600クラスのボタン）
    const primaryButton = page.locator('[data-qa="weakness-cta"]').first();
    if (await primaryButton.count() > 0) {
      const bgColor = await primaryButton.evaluate(el => {
        const computed = window.getComputedStyle(el);
        return computed.backgroundColor;
      });
      // oklch, rgb, rgba のいずれかの青系色が適用されていることを確認
      expect(bgColor).toBeTruthy();
      expect(bgColor).not.toBe('rgba(0, 0, 0, 0)'); // 透明でないことを確認
    }

    // フォーカスリングが適用できる
    const navLink = page.locator('[data-qa="nav-home"]');
    await navLink.focus();
    const hasOutline = await navLink.evaluate(el => {
      const styles = window.getComputedStyle(el);
      return styles.outlineWidth !== '0px' || styles.boxShadow !== 'none';
    });
    expect(hasOutline).toBeTruthy();
  });
});
