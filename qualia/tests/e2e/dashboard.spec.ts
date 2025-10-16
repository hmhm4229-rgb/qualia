import { test, expect } from "@playwright/test";

test("Dashboard 基本UI", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: /連続|ミッション|進捗/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /模擬試験|ドリル/ })).toBeVisible();
});
