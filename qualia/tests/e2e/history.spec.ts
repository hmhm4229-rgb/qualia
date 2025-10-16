import { test, expect } from "@playwright/test";

test("履歴: CSVボタン", async ({ page }) => {
  await page.goto("/attempts");
  await expect(page.getByRole("link", { name: /CSV出力/ })).toBeVisible();
});
