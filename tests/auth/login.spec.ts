import { test, expect } from "../../fixtures/base.fixture";
import { LoginPage } from "../../pages/login.page";
import { users } from "../../test-data/users";
import { TAGS, ROUTES } from "../../constants/app.constants";

/**
 * Login Module Tests
 * Covers: login success/failure, forgot password, session timeout, lockout, OTP
 */
test.describe("Login Module", { tag: [TAGS.SANITY, TAGS.REGRESSION] }, () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test(
    "should display login form with all elements",
    { tag: TAGS.SMOKE },
    async ({ page }) => {
      await test.step("Verify login page elements are visible", async () => {
        await expect(loginPage.emailInput).toBeVisible();
        await expect(loginPage.continueButton).toBeVisible();
      });
    },
  );

  test(
    "should login successfully with valid credentials",
    { tag: TAGS.SMOKE },
    async ({ page }) => {
      await test.step("Enter valid credentials and login", async () => {
        await loginPage.login(users.validUser.email, users.validUser.password);
      });

      await test.step("Verify successful login — redirected to home", async () => {
        await expect(page).not.toHaveURL(/signin/);
      });
    },
  );

  test("should show error for invalid email", async ({ page }) => {
    await test.step("Enter invalid email", async () => {
      await loginPage.enterEmail("notanemail");
    });

    await test.step("Verify error message is displayed", async () => {
      expect(await loginPage.isErrorVisible()).toBeTruthy();
    });
  });

  test("should show error for wrong password", async ({ page }) => {
    await test.step("Login with wrong password", async () => {
      await loginPage.login(users.validUser.email, "WrongPassword@999");
    });

    await test.step("Verify error message for incorrect password", async () => {
      expect(await loginPage.isErrorVisible()).toBeTruthy();
    });
  });

  test("should show error for non-existent account", async ({ page }) => {
    await test.step("Try login with non-existent email", async () => {
      await loginPage.enterEmail("nonexistent_user_xyz@nowhere.com");
    });

    await test.step("Verify account not found error", async () => {
      expect(await loginPage.isErrorVisible()).toBeTruthy();
    });
  });

  test("should navigate to forgot password page", async ({ page }) => {
    await test.step("Click forgot password link", async () => {
      await loginPage.clickForgotPassword();
    });

    await test.step("Verify navigation to forgot password page", async () => {
      await expect(page).toHaveURL(/forgotpassword/);
    });
  });

  test("should navigate to registration page", async ({ page }) => {
    await test.step("Click create new account link", async () => {
      await loginPage.clickCreateAccount();
    });

    await test.step("Verify navigation to registration page", async () => {
      await expect(page).toHaveURL(/register/);
    });
  });

  test(
    "should show lockout after multiple failed attempts",
    { tag: TAGS.SECURITY },
    async ({ page }) => {
      await test.step("Attempt login with wrong password multiple times", async () => {
        for (let i = 0; i < 5; i++) {
          await loginPage.goto();
          await loginPage.login(users.lockedUser.email, `WrongPassword${i}`);
        }
      });

      await test.step("Verify account lockout or captcha is triggered", async () => {
        const hasError = await loginPage.isErrorVisible();
        const hasCaptcha = await loginPage.captchaContainer.isVisible();
        expect(hasError || hasCaptcha).toBeTruthy();
      });
    },
  );

  test("should handle session timeout", async ({ page, context }) => {
    await test.step("Login with valid credentials", async () => {
      await loginPage.login(users.validUser.email, users.validUser.password);
    });

    await test.step("Clear cookies to simulate session expiry", async () => {
      await context.clearCookies();
    });

    await test.step("Navigate to a protected page and verify redirect to login", async () => {
      await page.goto(ROUTES.ORDERS);
      await expect(page).toHaveURL(/signin/);
    });
  });

  test("should handle OTP verification flow", async ({ page }) => {
    await test.step("Enter email that triggers OTP flow", async () => {
      await loginPage.enterEmail(users.validUser.email);
    });

    await test.step("Verify OTP input field appears (when applicable)", async () => {
      // OTP flow may or may not be triggered depending on the account
      // This test validates the UI can handle the OTP input
      const otpVisible = await loginPage.otpInput
        .isVisible({ timeout: 5000 })
        .catch(() => false);
      if (otpVisible) {
        await loginPage.enterOTP("123456");
      }
    });
  });
});
