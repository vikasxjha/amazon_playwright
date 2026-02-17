import { Page, Locator } from "@playwright/test";
import { BasePage } from "./base.page";

/**
 * Header component — shared across all pages.
 * Contains navigation, search bar, cart icon, and user menu.
 */
export class HeaderComponent {
  readonly page: Page;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly cartIcon: Locator;
  readonly cartCount: Locator;
  readonly signInLink: Locator;
  readonly accountMenu: Locator;
  readonly ordersLink: Locator;
  readonly logo: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchInput = page.getByRole("textbox", { name: /search/i });
    this.searchButton = page.getByRole("button", { name: /search/i });
    this.cartIcon = page.getByRole("link", { name: /cart/i });
    this.cartCount = page.locator("#nav-cart-count");
    this.signInLink = page
      .getByTestId("nav-signin-link")
      .or(page.locator("#nav-link-accountList"));
    this.accountMenu = page.locator("#nav-link-accountList");
    this.ordersLink = page.getByRole("link", { name: /orders/i });
    this.logo = page.getByRole("link", { name: /logo/i }).first();
  }

  /** Search for a keyword */
  async search(keyword: string): Promise<void> {
    await this.searchInput.fill(keyword);
    await this.searchButton.click();
  }

  /** Navigate to cart */
  async goToCart(): Promise<void> {
    await this.cartIcon.click();
  }

  /** Navigate to sign-in page */
  async goToSignIn(): Promise<void> {
    await this.signInLink.click();
  }

  /** Get the cart item count */
  async getCartCount(): Promise<string> {
    return (await this.cartCount.textContent()) || "0";
  }

  /** Navigate to home via logo */
  async goToHome(): Promise<void> {
    await this.logo.click();
  }
}
