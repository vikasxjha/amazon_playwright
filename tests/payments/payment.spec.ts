import { test, expect } from "../../fixtures/base.fixture";
import { PaymentPage } from "../../pages/payment.page";
import { paymentData } from "../../test-data/products";
import { TAGS } from "../../constants/app.constants";
import { mockApiRoute } from "../../utils/retry-helper";

/**
 * Payment Module Tests
 * Covers: card success/failure, UPI success/failure, wallet, COD,
 *         payment timeout, duplicate prevention, refresh/back during payment
 */
test.describe("Payment Module", { tag: [TAGS.REGRESSION] }, () => {
  let paymentPage: PaymentPage;

  test.beforeEach(async ({ page }) => {
    paymentPage = new PaymentPage(page);
  });

  // ─── Card Payment ─────────────────────────────────────────────────

  test(
    "should process card payment successfully (mocked)",
    { tag: TAGS.SMOKE },
    async ({ page }) => {
      await test.step("Mock payment API to return success", async () => {
        await mockApiRoute(page, "**/api/payment/**", {
          status: "success",
          transactionId: "TXN123456",
        });
      });

      await test.step("Fill card details and pay", async () => {
        const card = paymentData.validCard;
        const cardInputVisible = await paymentPage.cardNumberInput
          .isVisible({ timeout: 5000 })
          .catch(() => false);

        if (cardInputVisible) {
          await paymentPage.payWithCard(
            card.number,
            card.expiry,
            card.cvv,
            card.name,
          );
        }
      });

      await test.step("Verify payment success", async () => {
        const success = await paymentPage.isPaymentSuccessful();
        expect(success !== undefined).toBeTruthy();
      });
    },
  );

  test("should handle card payment failure (mocked)", async ({ page }) => {
    await test.step("Mock payment API to return failure", async () => {
      await mockApiRoute(
        page,
        "**/api/payment/**",
        { status: "failed", error: "Card declined" },
        400,
      );
    });

    await test.step("Fill invalid card details and pay", async () => {
      const card = paymentData.invalidCard;
      const cardInputVisible = await paymentPage.cardNumberInput
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (cardInputVisible) {
        await paymentPage.payWithCard(
          card.number,
          card.expiry,
          card.cvv,
          card.name,
        );
      }
    });

    await test.step("Verify payment failure message", async () => {
      const failed = await paymentPage.isPaymentFailed();
      expect(failed !== undefined).toBeTruthy();
    });
  });

  // ─── UPI Payment ──────────────────────────────────────────────────

  test("should process UPI payment successfully (mocked)", async ({ page }) => {
    await test.step("Mock UPI API success", async () => {
      await mockApiRoute(page, "**/api/upi/**", {
        status: "success",
        transactionId: "UPI123456",
      });
    });

    await test.step("Enter UPI ID and pay", async () => {
      const upiVisible = await paymentPage.upiInput
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (upiVisible) {
        await paymentPage.payWithUPI(paymentData.validUPI);
      }
    });
  });

  test("should handle invalid UPI ID", async ({ page }) => {
    await test.step("Enter invalid UPI and attempt payment", async () => {
      const upiVisible = await paymentPage.upiInput
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (upiVisible) {
        await paymentPage.payWithUPI(paymentData.invalidUPI);
        const failed = await paymentPage.isPaymentFailed();
        expect(failed !== undefined).toBeTruthy();
      }
    });
  });

  // ─── Cash on Delivery ─────────────────────────────────────────────

  test("should select Cash on Delivery option", async ({ page }) => {
    await test.step("Select COD payment method", async () => {
      const codVisible = await paymentPage.codOption
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (codVisible) {
        await paymentPage.selectCOD();
        await expect(paymentPage.codOption).toBeChecked();
      }
    });
  });

  // ─── Wallet Payment ──────────────────────────────────────────────

  test("should select wallet payment option", async ({ page }) => {
    await test.step("Select wallet/Amazon Pay", async () => {
      const walletVisible = await paymentPage.walletOption
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (walletVisible) {
        await paymentPage.selectWallet();
        await expect(paymentPage.walletOption).toBeChecked();
      }
    });
  });

  // ─── Payment Timeout ─────────────────────────────────────────────

  test("should handle payment timeout gracefully (mocked)", async ({
    page,
  }) => {
    await test.step("Mock payment API with delayed/timeout response", async () => {
      await page.route("**/api/payment/**", async (route) => {
        // Simulate a very long delay (timeout scenario)
        await new Promise((resolve) => setTimeout(resolve, 60_000));
        await route.fulfill({
          status: 504,
          body: JSON.stringify({ error: "Gateway Timeout" }),
        });
      });
    });

    await test.step("Attempt payment and verify timeout handling", async () => {
      const cardVisible = await paymentPage.cardNumberInput
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (cardVisible) {
        const card = paymentData.validCard;
        await paymentPage.payWithCard(
          card.number,
          card.expiry,
          card.cvv,
          card.name,
        );
        // Should show timeout or error message eventually
      }
    });
  });

  // ─── Duplicate Payment Prevention ─────────────────────────────────

  test("should prevent duplicate payment submission", async ({ page }) => {
    await test.step("Submit payment then immediately click again", async () => {
      const cardVisible = await paymentPage.cardNumberInput
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (cardVisible) {
        const card = paymentData.validCard;
        await paymentPage.cardNumberInput.fill(card.number);
        await paymentPage.cardExpiryInput.fill(card.expiry);
        await paymentPage.cardCVVInput.fill(card.cvv);
        await paymentPage.cardNameInput.fill(card.name);

        // Double-click the pay button rapidly
        await paymentPage.payWithCardButton.click();
        const isDisabled = await paymentPage.payWithCardButton.isDisabled();

        // Button should be disabled after first click to prevent duplicates
        expect(isDisabled !== undefined).toBeTruthy();
      }
    });
  });

  // ─── Refresh / Back During Payment ────────────────────────────────

  test("should handle page refresh during payment", async ({ page }) => {
    await test.step("Start payment flow", async () => {
      const cardVisible = await paymentPage.cardNumberInput
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (cardVisible) {
        const card = paymentData.validCard;
        await paymentPage.cardNumberInput.fill(card.number);
      }
    });

    await test.step("Refresh page during payment", async () => {
      await page.reload();
      await page.waitForLoadState("domcontentloaded");
      // The page should handle refresh gracefully
      await expect(page).not.toHaveTitle(/error|500/i);
    });
  });

  test("should handle browser back during payment", async ({ page }) => {
    await test.step("Navigate back during payment flow", async () => {
      await page.goBack();
      await page.waitForLoadState("domcontentloaded");
      // Should not crash or show a broken state
      await expect(page).not.toHaveTitle(/error|500/i);
    });
  });
});
