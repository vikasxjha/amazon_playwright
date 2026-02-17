import { test, expect } from "@playwright/test";

test.only("should have the correct title", async ({ page }) => {
  await page.goto("https://playwright.dev/");
  console.log("Page title:", await page.title());
  await expect(page).toHaveTitle(/Playwright/);
});
