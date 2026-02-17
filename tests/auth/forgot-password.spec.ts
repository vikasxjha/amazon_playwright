import { test, expect } from "../../fixtures/base.fixture";
import { LoginPage } from "../../pages/login.page";
import { users } from "../../test-data/users";
import { TAGS } from "../../constants/app.constants";

/**
 * Forgot & Reset Password Tests
 * Covers: forgot password flow, password reset
 */
test.describe("Forgot / Reset Password", { tag: [TAGS.REGRESSION] }, () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test("should navigate to forgot password page", async ({ page }) => {
    await test.step("Click forgot password link from login", async () => {
      await loginPage.clickForgotPassword();
    });

    await test.step("Verify forgot password page is displayed", async () => {
      await expect(page).toHaveURL(/forgotpassword/);
    });
  });

  test("should show error for unregistered email on password reset", async ({
    page,
  }) => {
    await test.step("Navigate to forgot password page", async () => {
      await loginPage.clickForgotPassword();
    });

    await test.step("Enter an unregistered email and submit", async () => {
      const emailInput = page.getByRole("textbox", { name: /email|phone/i });
      await emailInput.fill("unregistered_user_xyz@nowhere.com");
      await page.getByRole("button", { name: /continue/i }).click();
    });

    await test.step("Verify error for non-existent account", async () => {
      const errorMsg = page.locator(".a-alert-content");
      await expect(errorMsg).toBeVisible();
    });
  });

  test("should accept valid email for password reset", async ({ page }) => {
    await test.step("Navigate to forgot password page", async () => {
      await loginPage.clickForgotPassword();
    });

    await test.step("Enter a valid registered email", async () => {
      const emailInput = page.getByRole("textbox", { name: /email|phone/i });
      await emailInput.fill(users.validUser.email);
      await page.getByRole("button", { name: /continue/i }).click();
    });

    await test.step("Verify OTP/verification step is displayed", async () => {
      // After submitting valid email, should proceed to OTP or verification
      const otpInput = page.getByRole("textbox", {
        name: /otp|code|verification/i,
      });
      const otpVisible = await otpInput
        .isVisible({ timeout: 5000 })
        .catch(() => false);
      // The page should have advanced past the initial forgot password form
      expect(otpVisible || !page.url().includes("forgotpassword")).toBeTruthy();
    });
  });
});
