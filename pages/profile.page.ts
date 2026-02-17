import { Page, Locator } from "@playwright/test";
import { BasePage } from "./base.page";
import { ROUTES } from "../constants/app.constants";

/**
 * Profile / Account Page Object Model
 */
export class ProfilePage extends BasePage {
  readonly profileName: Locator;
  readonly editNameLink: Locator;
  readonly emailField: Locator;
  readonly editEmailLink: Locator;
  readonly phoneField: Locator;
  readonly editPhoneLink: Locator;
  readonly passwordSection: Locator;
  readonly changePasswordLink: Locator;
  readonly currentPasswordInput: Locator;
  readonly newPasswordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly saveChangesButton: Locator;
  readonly addressBook: Locator;
  readonly addAddressLink: Locator;
  readonly deleteAccountLink: Locator;
  readonly successMessage: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.profileName = page.locator("#customer-profile-name, .profile-name");
    this.editNameLink = page.getByRole("link", { name: /edit.*name/i });
    this.emailField = page.locator("#customer-email, .profile-email");
    this.editEmailLink = page.getByRole("link", { name: /edit.*email/i });
    this.phoneField = page.locator("#customer-phone, .profile-phone");
    this.editPhoneLink = page.getByRole("link", { name: /edit.*phone/i });
    this.passwordSection = page.locator("#password-section, .password-change");
    this.changePasswordLink = page.getByRole("link", {
      name: /change.*password/i,
    });
    this.currentPasswordInput = page.getByRole("textbox", {
      name: /current password/i,
    });
    this.newPasswordInput = page.getByRole("textbox", {
      name: /new password/i,
    });
    this.confirmPasswordInput = page.getByRole("textbox", {
      name: /re-enter|confirm/i,
    });
    this.saveChangesButton = page.getByRole("button", { name: /save/i });
    this.addressBook = page.locator("#address-book, .address-list");
    this.addAddressLink = page.getByRole("link", { name: /add.*address/i });
    this.deleteAccountLink = page.getByRole("link", {
      name: /close.*account|delete.*account/i,
    });
    this.successMessage = page.locator(".a-alert-success");
    this.errorMessage = page
      .locator(".a-alert-content")
      .filter({ hasText: /error|invalid|failed/i });
  }

  /** Navigate to profile page */
  async goto(): Promise<void> {
    await this.navigateTo(ROUTES.PROFILE);
  }

  /** Get the profile name */
  async getProfileName(): Promise<string> {
    return (await this.profileName.textContent())?.trim() || "";
  }

  /** Update the display name */
  async updateName(newName: string): Promise<void> {
    await this.editNameLink.click();
    const nameInput = this.page.getByRole("textbox", { name: /name/i });
    await nameInput.clear();
    await nameInput.fill(newName);
    await this.saveChangesButton.click();
  }

  /** Update phone number */
  async updatePhone(newPhone: string): Promise<void> {
    await this.editPhoneLink.click();
    const phoneInput = this.page.getByRole("textbox", {
      name: /phone|mobile/i,
    });
    await phoneInput.clear();
    await phoneInput.fill(newPhone);
    await this.saveChangesButton.click();
  }

  /** Change password */
  async changePassword(currentPwd: string, newPwd: string): Promise<void> {
    await this.changePasswordLink.click();
    await this.currentPasswordInput.fill(currentPwd);
    await this.newPasswordInput.fill(newPwd);
    await this.confirmPasswordInput.fill(newPwd);
    await this.saveChangesButton.click();
  }

  /** Delete account */
  async deleteAccount(): Promise<void> {
    await this.deleteAccountLink.click();
  }

  /** Check if success message is visible */
  async isSuccessVisible(): Promise<boolean> {
    return this.successMessage.isVisible();
  }
}
