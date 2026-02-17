import { Page, Locator } from "@playwright/test";
import { BasePage } from "./base.page";
import { ROUTES } from "../constants/app.constants";

/**
 * Cart Page Object Model
 */
export class CartPage extends BasePage {
  readonly cartItems: Locator;
  readonly cartSubtotal: Locator;
  readonly proceedToCheckoutButton: Locator;
  readonly emptyCartMessage: Locator;
  readonly quantityDropdown: Locator;
  readonly deleteButton: Locator;
  readonly saveForLaterButton: Locator;
  readonly couponInput: Locator;
  readonly applyCouponButton: Locator;
  readonly couponSuccessMessage: Locator;
  readonly couponErrorMessage: Locator;
  readonly removeCouponLink: Locator;
  readonly itemPrice: Locator;
  readonly itemTitle: Locator;
  readonly outOfStockWarning: Locator;

  constructor(page: Page) {
    super(page);
    this.cartItems = page.locator(
      "[data-name='Active Items'] .sc-list-item, .sc-item-content-group",
    );
    this.cartSubtotal = page.locator(
      "#sc-subtotal-amount-activecart, #sc-subtotal-label-activecart",
    );
    this.proceedToCheckoutButton = page.getByRole("button", {
      name: /proceed to checkout/i,
    });
    this.emptyCartMessage = page
      .locator(".sc-empty-cart, #sc-active-cart")
      .filter({ hasText: /cart is empty/i });
    this.quantityDropdown = page.locator(
      "[data-action='a-dropdown-button'] .a-dropdown-prompt",
    );
    this.deleteButton = page.getByRole("button", { name: /delete/i });
    this.saveForLaterButton = page.getByRole("button", {
      name: /save for later/i,
    });
    this.couponInput = page.getByRole("textbox", { name: /coupon|gift card/i });
    this.applyCouponButton = page.getByRole("button", { name: /apply/i });
    this.couponSuccessMessage = page
      .locator(".a-alert-success")
      .filter({ hasText: /applied/i });
    this.couponErrorMessage = page
      .locator(".a-alert-content")
      .filter({ hasText: /invalid|expired/i });
    this.removeCouponLink = page.getByRole("link", { name: /remove/i });
    this.itemPrice = page.locator(".sc-product-price, .sc-item-price");
    this.itemTitle = page.locator(".sc-product-title, .sc-item-title");
    this.outOfStockWarning = page
      .locator(".sc-list-item-content")
      .filter({ hasText: /out of stock|unavailable/i });
  }

  /** Navigate to cart page */
  async goto(): Promise<void> {
    await this.navigateTo(ROUTES.CART);
  }

  /** Get count of items in cart */
  async getCartItemCount(): Promise<number> {
    return this.cartItems.count();
  }

  /** Get subtotal amount text */
  async getSubtotal(): Promise<string> {
    return (await this.cartSubtotal.textContent())?.trim() || "";
  }

  /** Update quantity for a specific item */
  async updateQuantity(itemIndex: number, quantity: number): Promise<void> {
    await this.cartItems
      .nth(itemIndex)
      .locator("select")
      .selectOption(quantity.toString());
  }

  /** Remove an item from cart */
  async removeItem(itemIndex: number): Promise<void> {
    await this.cartItems
      .nth(itemIndex)
      .locator("[data-action='delete']")
      .click();
  }

  /** Apply a coupon code */
  async applyCoupon(code: string): Promise<void> {
    await this.couponInput.fill(code);
    await this.applyCouponButton.click();
  }

  /** Proceed to checkout */
  async proceedToCheckout(): Promise<void> {
    await this.proceedToCheckoutButton.click();
  }

  /** Check if cart is empty */
  async isCartEmpty(): Promise<boolean> {
    return this.emptyCartMessage.isVisible();
  }

  /** Check if coupon was applied successfully */
  async isCouponApplied(): Promise<boolean> {
    return this.couponSuccessMessage.isVisible();
  }

  /** Check if there's a coupon error */
  async isCouponError(): Promise<boolean> {
    return this.couponErrorMessage.isVisible();
  }

  /** Check for out-of-stock warnings */
  async hasOutOfStockWarning(): Promise<boolean> {
    return this.outOfStockWarning.isVisible();
  }
}
