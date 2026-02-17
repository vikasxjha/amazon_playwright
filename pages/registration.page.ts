import { Page, Locator } from "@playwright/test";
import { BasePage } from "./base.page";
import { ROUTES } from "../constants/app.constants";

/**
 * Registration Page Object Model
 */
export class RegistrationPage extends BasePage {
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly phoneInput: Locator;
  readonly createAccountButton: Locator;
  readonly errorMessage: Locator;
  readonly successMessage: Locator;
  readonly signInLink: Locator;

  constructor(page: Page) {
    super(page);
    this.nameInput = page.getByRole("textbox", { name: /name/i });
    this.emailInput = page.getByRole("textbox", { name: /email/i });
    this.passwordInput = page.locator("#ap_password");
    this.confirmPasswordInput = page.locator("#ap_password_check");
    this.phoneInput = page.getByRole("textbox", { name: /phone|mobile/i });
    this.createAccountButton = page.getByRole("button", {
      name: /create.*account/i,
    });
    this.errorMessage = page.locator(".a-alert-content");
    this.successMessage = page.locator(".a-alert-success");
    this.signInLink = page.getByRole("link", { name: /sign.in/i });
  }

  /** Navigate to registration page */
  async goto(): Promise<void> {
    await this.navigateTo(ROUTES.REGISTER);
  }

  /** Fill registration form and submit */
  async register(
    name: string,
    email: string,
    password: string,
    phone?: string,
  ): Promise<void> {
    await this.nameInput.fill(name);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.confirmPasswordInput.fill(password);
    if (phone) {
      await this.phoneInput.fill(phone);
    }
    await this.createAccountButton.click();
  }

  /** Check if error message is displayed */
  async isErrorVisible(): Promise<boolean> {
    return this.errorMessage.isVisible();
  }

  /** Get error message text */
  async getErrorMessage(): Promise<string> {
    return (await this.errorMessage.textContent()) || "";
  }
}
