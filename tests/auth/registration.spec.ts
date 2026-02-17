import { test, expect } from "../../fixtures/base.fixture";
import { RegistrationPage } from "../../pages/registration.page";
import { LoginPage } from "../../pages/login.page";
import {
  randomEmail,
  randomFullName,
  randomPassword,
  randomPhoneNumber,
} from "../../utils/data-generator";
import { TAGS } from "../../constants/app.constants";

/**
 * Registration Module Tests
 * Covers: registration flow, validation, duplicate prevention
 */
test.describe(
  "Registration Module",
  { tag: [TAGS.SANITY, TAGS.REGRESSION] },
  () => {
    let registrationPage: RegistrationPage;

    test.beforeEach(async ({ page }) => {
      registrationPage = new RegistrationPage(page);
      await registrationPage.goto();
    });

    test("should display the registration form with all required fields", async ({
      page,
    }) => {
      await test.step("Verify registration page elements are visible", async () => {
        await expect(registrationPage.nameInput).toBeVisible();
        await expect(registrationPage.emailInput).toBeVisible();
        await expect(registrationPage.passwordInput).toBeVisible();
        await expect(registrationPage.confirmPasswordInput).toBeVisible();
        await expect(registrationPage.createAccountButton).toBeVisible();
      });
    });

    test(
      "should register a new user successfully",
      { tag: TAGS.SMOKE },
      async ({ page }) => {
        const name = randomFullName();
        const email = randomEmail();
        const password = randomPassword();

        await test.step("Fill registration form and submit", async () => {
          await registrationPage.register(name, email, password);
        });

        await test.step("Verify successful registration", async () => {
          // After successful registration, user should be redirected away from the registration page
          await expect(page).not.toHaveURL(/register/);
        });
      },
    );

    test("should show error for existing email", async ({ page }) => {
      await test.step("Try registering with an existing email", async () => {
        await registrationPage.register(
          "Existing User",
          "existing@example.com",
          "Test@1234",
        );
      });

      await test.step("Verify error message is displayed", async () => {
        expect(await registrationPage.isErrorVisible()).toBeTruthy();
      });
    });

    test("should show error for weak password", async ({ page }) => {
      await test.step("Try registering with a weak password", async () => {
        await registrationPage.register(randomFullName(), randomEmail(), "123");
      });

      await test.step("Verify password error is displayed", async () => {
        expect(await registrationPage.isErrorVisible()).toBeTruthy();
      });
    });

    test("should show error for mismatched passwords", async ({ page }) => {
      await test.step("Fill name and email", async () => {
        await registrationPage.nameInput.fill(randomFullName());
        await registrationPage.emailInput.fill(randomEmail());
      });

      await test.step("Enter mismatched passwords", async () => {
        await registrationPage.passwordInput.fill("StrongPass@1");
        await registrationPage.confirmPasswordInput.fill("DifferentPass@2");
        await registrationPage.createAccountButton.click();
      });

      await test.step("Verify error is displayed", async () => {
        expect(await registrationPage.isErrorVisible()).toBeTruthy();
      });
    });

    test("should show error for empty required fields", async ({ page }) => {
      await test.step("Submit form without filling any fields", async () => {
        await registrationPage.createAccountButton.click();
      });

      await test.step("Verify validation errors are shown", async () => {
        expect(await registrationPage.isErrorVisible()).toBeTruthy();
      });
    });

    test("should navigate to login from registration page", async ({
      page,
    }) => {
      await test.step("Click the sign-in link", async () => {
        await registrationPage.signInLink.click();
      });

      await test.step("Verify navigation to login page", async () => {
        await expect(page).toHaveURL(/signin/);
      });
    });
  },
);
