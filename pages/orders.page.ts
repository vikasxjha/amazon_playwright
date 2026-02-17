import { Page, Locator } from "@playwright/test";
import { BasePage } from "./base.page";
import { ROUTES } from "../constants/app.constants";

/**
 * Orders Page Object Model
 */
export class OrdersPage extends BasePage {
  readonly orderItems: Locator;
  readonly orderIdLink: Locator;
  readonly cancelOrderButton: Locator;
  readonly returnOrderButton: Locator;
  readonly replaceOrderButton: Locator;
  readonly trackOrderLink: Locator;
  readonly invoiceLink: Locator;
  readonly refundStatus: Locator;
  readonly orderStatus: Locator;
  readonly searchOrdersInput: Locator;
  readonly filterDropdown: Locator;
  readonly orderTotal: Locator;
  readonly orderDate: Locator;
  readonly deliveryDate: Locator;

  constructor(page: Page) {
    super(page);
    this.orderItems = page.locator(".order-card, .a-box-group .order");
    this.orderIdLink = page.locator(
      ".yohtmlc-order-id, [data-component='orderIdLink']",
    );
    this.cancelOrderButton = page.getByRole("link", { name: /cancel/i });
    this.returnOrderButton = page.getByRole("link", { name: /return/i });
    this.replaceOrderButton = page.getByRole("link", { name: /replace/i });
    this.trackOrderLink = page.getByRole("link", { name: /track/i });
    this.invoiceLink = page.getByRole("link", { name: /invoice|download/i });
    this.refundStatus = page
      .locator(".refund-status, .a-section")
      .filter({ hasText: /refund/i });
    this.orderStatus = page
      .locator(".shipment-status, .a-section")
      .filter({ hasText: /delivered|shipped|processing/i });
    this.searchOrdersInput = page.getByRole("textbox", {
      name: /search.*order/i,
    });
    this.filterDropdown = page.locator("#time-filter, #orderFilter");
    this.orderTotal = page.locator(".yohtmlc-order-total, .order-total");
    this.orderDate = page.locator(".order-date, .a-color-secondary").first();
    this.deliveryDate = page.locator(".delivery-status, .expected-delivery");
  }

  /** Navigate to orders page */
  async goto(): Promise<void> {
    await this.navigateTo(ROUTES.ORDERS);
  }

  /** Get total number of orders displayed */
  async getOrderCount(): Promise<number> {
    return this.orderItems.count();
  }

  /** Click on a specific order to view details */
  async viewOrder(index: number): Promise<void> {
    await this.orderIdLink.nth(index).click();
  }

  /** Cancel a specific order */
  async cancelOrder(index: number): Promise<void> {
    await this.orderItems.nth(index).locator(this.cancelOrderButton).click();
  }

  /** Return a specific order */
  async returnOrder(index: number): Promise<void> {
    await this.orderItems.nth(index).locator(this.returnOrderButton).click();
  }

  /** Replace a specific order */
  async replaceOrder(index: number): Promise<void> {
    await this.orderItems.nth(index).locator(this.replaceOrderButton).click();
  }

  /** Download invoice for an order */
  async downloadInvoice(index: number): Promise<void> {
    await this.orderItems.nth(index).locator(this.invoiceLink).click();
  }

  /** Search for a specific order */
  async searchOrder(query: string): Promise<void> {
    await this.searchOrdersInput.fill(query);
    await this.page.keyboard.press("Enter");
  }

  /** Filter orders by time period */
  async filterByPeriod(period: string): Promise<void> {
    await this.filterDropdown.selectOption({ label: period });
  }
}
