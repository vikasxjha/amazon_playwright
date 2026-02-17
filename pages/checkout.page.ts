import { Page, Locator } from "@playwright/test";
import { BasePage } from "./base.page";
import { ROUTES } from "../constants/app.constants";

/**
 * Checkout Page Object Model
 */
export class CheckoutPage extends BasePage {
  readonly addressSection: Locator;
  readonly addNewAddressLink: Locator;
  readonly editAddressLink: Locator;
  readonly deleteAddressLink: Locator;
  readonly addressFullName: Locator;
  readonly addressPhone: Locator;
  readonly addressPincode: Locator;
  readonly addressStreet: Locator;
  readonly addressCity: Locator;
  readonly addressState: Locator;
  readonly saveAddressButton: Locator;
  readonly deliverHereButton: Locator;
  readonly orderSummary: Locator;
  readonly totalAmount: Locator;
  readonly taxAmount: Locator;
  readonly shippingCharges: Locator;
  readonly placeOrderButton: Locator;
  readonly paymentSection: Locator;
  readonly orderConfirmation: Locator;

  constructor(page: Page) {
    super(page);
    this.addressSection = page.locator(
      ".ship-to-this-address, #address-ui-widgets-enterAddressFormContainer",
    );
    this.addNewAddressLink = page.getByRole("link", {
      name: /add a new address/i,
    });
    this.editAddressLink = page.getByRole("link", { name: /edit/i }).first();
    this.deleteAddressLink = page
      .getByRole("link", { name: /remove|delete/i })
      .first();
    this.addressFullName = page.getByRole("textbox", { name: /full name/i });
    this.addressPhone = page.getByRole("textbox", { name: /phone|mobile/i });
    this.addressPincode = page.getByRole("textbox", { name: /pin.*code|zip/i });
    this.addressStreet = page.getByRole("textbox", {
      name: /address|street|area/i,
    });
    this.addressCity = page.getByRole("textbox", { name: /city|town/i });
    this.addressState = page.locator(
      "select[name*='state'], #address-ui-widgets-enterAddressStateOrRegion",
    );
    this.saveAddressButton = page.getByRole("button", {
      name: /save|use this address/i,
    });
    this.deliverHereButton = page.getByRole("button", {
      name: /deliver.*here|use this address/i,
    });
    this.orderSummary = page.locator("#order-summary, .order-summary");
    this.totalAmount = page.locator(
      ".grand-total-price, #subtotals-marketplace-table .a-text-bold",
    );
    this.taxAmount = page.locator(".tax-amount");
    this.shippingCharges = page
      .locator(".shipping-price, #subtotals-marketplace-table")
      .filter({ hasText: /shipping/i });
    this.placeOrderButton = page.getByRole("button", { name: /place.*order/i });
    this.paymentSection = page.locator("#payment-information, .payment-info");
    this.orderConfirmation = page.locator(
      ".a-alert-success, #thank-you-message",
    );
  }

  /** Navigate to checkout */
  async goto(): Promise<void> {
    await this.navigateTo(ROUTES.CHECKOUT);
  }

  /** Add a new shipping address */
  async addAddress(
    fullName: string,
    phone: string,
    pincode: string,
    street: string,
    city: string,
    state: string,
  ): Promise<void> {
    await this.addNewAddressLink.click();
    await this.addressFullName.fill(fullName);
    await this.addressPhone.fill(phone);
    await this.addressPincode.fill(pincode);
    await this.addressStreet.fill(street);
    await this.addressCity.fill(city);
    if (await this.addressState.isVisible()) {
      await this.addressState.selectOption({ label: state });
    }
    await this.saveAddressButton.click();
  }

  /** Select deliver to this address */
  async deliverHere(): Promise<void> {
    await this.deliverHereButton.click();
  }

  /** Get total order amount */
  async getTotalAmount(): Promise<string> {
    return (await this.totalAmount.textContent())?.trim() || "";
  }

  /** Place the order */
  async placeOrder(): Promise<void> {
    await this.placeOrderButton.click();
  }

  /** Check if order confirmation is visible */
  async isOrderConfirmed(): Promise<boolean> {
    return this.orderConfirmation.isVisible();
  }
}
