import { Page, Locator } from "@playwright/test";
import { BasePage } from "./base.page";
import { ROUTES } from "../constants/app.constants";

/**
 * Login Page Object Model
 */
export class LoginPage extends BasePage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly continueButton: Locator;
  readonly signInButton: Locator;
  readonly createAccountLink: Locator;
  readonly forgotPasswordLink: Locator;
  readonly errorMessage: Locator;
  readonly captchaContainer: Locator;
  readonly rememberMeCheckbox: Locator;
  readonly otpInput: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.getByRole("textbox", { name: /email|phone/i });
    this.passwordInput = page.getByRole("textbox", { name: /password/i });
    this.continueButton = page.getByRole("button", { name: /continue/i });
    this.signInButton = page.getByRole("button", { name: /sign.in/i });
    this.createAccountLink = page.getByRole("link", {
      name: /create.*account/i,
    });
    this.forgotPasswordLink = page.getByRole("link", {
      name: /forgot.*password/i,
    });
    this.errorMessage = page.locator(
      ".a-alert-content, #auth-error-message-box",
    );
    this.captchaContainer = page.locator("#auth-captcha-image-container");
    this.rememberMeCheckbox = page.getByRole("checkbox", {
      name: /remember me/i,
    });
    this.otpInput = page.getByRole("textbox", { name: /otp|code/i });
  }

  /** Navigate to login page */
  async goto(): Promise<void> {
    await this.navigateTo(ROUTES.LOGIN);
  }

  /** Perform login with email and password */
  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.continueButton.click();
    await this.passwordInput.fill(password);
    await this.signInButton.click();
  }

  /** Enter email/phone and continue */
  async enterEmail(email: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.continueButton.click();
  }

  /** Enter password and submit */
  async enterPassword(password: string): Promise<void> {
    await this.passwordInput.fill(password);
    await this.signInButton.click();
  }

  /** Click forgot password link */
  async clickForgotPassword(): Promise<void> {
    await this.forgotPasswordLink.click();
  }

  /** Click create new account */
  async clickCreateAccount(): Promise<void> {
    await this.createAccountLink.click();
  }

  /** Check if error message is displayed */
  async isErrorVisible(): Promise<boolean> {
    return this.errorMessage.isVisible();
  }

  /** Get error message text */
  async getErrorMessage(): Promise<string> {
    return (await this.errorMessage.textContent()) || "";
  }

  /** Enter OTP code */
  async enterOTP(otp: string): Promise<void> {
    await this.otpInput.fill(otp);
  }
}
