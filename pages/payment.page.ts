import { Page, Locator } from "@playwright/test";
import { BasePage } from "./base.page";

/**
 * Payment Page Object Model
 */
export class PaymentPage extends BasePage {
  readonly cardNumberInput: Locator;
  readonly cardExpiryInput: Locator;
  readonly cardCVVInput: Locator;
  readonly cardNameInput: Locator;
  readonly payWithCardButton: Locator;
  readonly upiInput: Locator;
  readonly verifyUPIButton: Locator;
  readonly payWithUPIButton: Locator;
  readonly codOption: Locator;
  readonly walletOption: Locator;
  readonly netBankingOption: Locator;
  readonly paymentError: Locator;
  readonly paymentSuccess: Locator;
  readonly paymentMethods: Locator;
  readonly selectedPaymentMethod: Locator;
  readonly processingSpinner: Locator;
  readonly timeoutMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.cardNumberInput = page.getByRole("textbox", { name: /card number/i });
    this.cardExpiryInput = page.getByRole("textbox", { name: /expiry|valid/i });
    this.cardCVVInput = page.getByRole("textbox", { name: /cvv|cvc/i });
    this.cardNameInput = page.getByRole("textbox", { name: /name on card/i });
    this.payWithCardButton = page.getByRole("button", {
      name: /pay.*card|use.*card/i,
    });
    this.upiInput = page.getByRole("textbox", { name: /upi/i });
    this.verifyUPIButton = page.getByRole("button", { name: /verify/i });
    this.payWithUPIButton = page.getByRole("button", { name: /pay.*upi/i });
    this.codOption = page.getByRole("radio", { name: /cash on delivery|cod/i });
    this.walletOption = page.getByRole("radio", { name: /wallet|amazon pay/i });
    this.netBankingOption = page.getByRole("radio", { name: /net banking/i });
    this.paymentError = page
      .locator(".a-alert-content")
      .filter({ hasText: /payment.*failed|declined|error/i });
    this.paymentSuccess = page.locator(".a-alert-success, #thank-you-message");
    this.paymentMethods = page.locator("#payment-method, .payment-methods");
    this.selectedPaymentMethod = page.locator(
      "[data-selected='true'], .selected-payment",
    );
    this.processingSpinner = page.locator(
      ".processing, .spinner, [aria-label='Processing']",
    );
    this.timeoutMessage = page
      .locator(".a-alert")
      .filter({ hasText: /timeout|timed out/i });
  }

  /** Pay with a credit/debit card */
  async payWithCard(
    cardNum: string,
    expiry: string,
    cvv: string,
    name: string,
  ): Promise<void> {
    await this.cardNumberInput.fill(cardNum);
    await this.cardExpiryInput.fill(expiry);
    await this.cardCVVInput.fill(cvv);
    await this.cardNameInput.fill(name);
    await this.payWithCardButton.click();
  }

  /** Pay with UPI */
  async payWithUPI(upiId: string): Promise<void> {
    await this.upiInput.fill(upiId);
    await this.verifyUPIButton.click();
    await this.payWithUPIButton.click();
  }

  /** Select Cash on Delivery */
  async selectCOD(): Promise<void> {
    await this.codOption.click();
  }

  /** Select wallet payment */
  async selectWallet(): Promise<void> {
    await this.walletOption.click();
  }

  /** Check if payment failed */
  async isPaymentFailed(): Promise<boolean> {
    return this.paymentError.isVisible();
  }

  /** Check if payment succeeded */
  async isPaymentSuccessful(): Promise<boolean> {
    return this.paymentSuccess.isVisible();
  }

  /** Check if payment timed out */
  async isPaymentTimedOut(): Promise<boolean> {
    return this.timeoutMessage.isVisible();
  }
}
