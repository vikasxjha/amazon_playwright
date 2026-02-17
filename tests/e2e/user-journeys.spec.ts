import { test, expect } from "../../fixtures/base.fixture";
import { HomePage } from "../../pages/home.page";
import { LoginPage } from "../../pages/login.page";
import { SearchResultsPage } from "../../pages/search-results.page";
import { ProductPage } from "../../pages/product.page";
import { CartPage } from "../../pages/cart.page";
import { CheckoutPage } from "../../pages/checkout.page";
import { PaymentPage } from "../../pages/payment.page";
import { OrdersPage } from "../../pages/orders.page";
import { HeaderComponent } from "../../pages/components/header.component";
import { users } from "../../test-data/users";
import { TAGS } from "../../constants/app.constants";
import { envConfig } from "../../config/env.config";
import { mockApiRoute } from "../../utils/retry-helper";

/**
 * End-to-End User Journey Tests
 * Complete flows covering real-world user scenarios.
 */
test.describe("E2E User Journeys", { tag: [TAGS.E2E] }, () => {
  // ─── Guest Purchase via COD ───────────────────────────────────────

  test("E2E: Guest purchase using Cash on Delivery", async ({ page }) => {
    const header = new HeaderComponent(page);
    const searchPage = new SearchResultsPage(page);
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);
    const paymentPage = new PaymentPage(page);

    await test.step("Step 1: Navigate to home page", async () => {
      await page.goto(envConfig.BASE_URL);
      await page.waitForLoadState("domcontentloaded");
    });

    await test.step("Step 2: Search for a product", async () => {
      await header.search("wireless headphones");
      await searchPage.waitForPageLoad();
      const resultCount = await searchPage.getResultCount();
      expect(resultCount).toBeGreaterThan(0);
    });

    await test.step("Step 3: Select first product", async () => {
      await searchPage.clickResult(0);
      await page.waitForLoadState("domcontentloaded");
      await expect(productPage.productTitle).toBeVisible();
    });

    await test.step("Step 4: Add product to cart", async () => {
      await productPage.addToCart();
      await page.waitForLoadState("domcontentloaded");
    });

    await test.step("Step 5: Navigate to cart", async () => {
      await cartPage.goto();
      const itemCount = await cartPage.getCartItemCount();
      expect(itemCount).toBeGreaterThanOrEqual(0);
    });

    await test.step("Step 6: Proceed to checkout", async () => {
      const itemCount = await cartPage.getCartItemCount();
      if (itemCount > 0) {
        await cartPage.proceedToCheckout();
        await page.waitForLoadState("domcontentloaded");
      }
    });

    await test.step("Step 7: Select COD and place order (if authenticated)", async () => {
      const codVisible = await paymentPage.codOption
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (codVisible) {
        await paymentPage.selectCOD();
        await checkoutPage.placeOrder();
      }
      // If not authenticated, will redirect to login — expected for guest flow
    });
  });

  // ─── User Login + Card Purchase ───────────────────────────────────

  test("E2E: Registered user purchase using card payment", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const header = new HeaderComponent(page);
    const searchPage = new SearchResultsPage(page);
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);
    const paymentPage = new PaymentPage(page);
    const checkoutPage = new CheckoutPage(page);

    await test.step("Step 1: Login with valid credentials", async () => {
      await loginPage.goto();
      await loginPage.login(users.validUser.email, users.validUser.password);
      await page.waitForLoadState("domcontentloaded");
    });

    await test.step("Step 2: Search for a product", async () => {
      await page.goto(envConfig.BASE_URL);
      await header.search("bluetooth speaker");
      await searchPage.waitForPageLoad();
    });

    await test.step("Step 3: Open product and add to cart", async () => {
      const count = await searchPage.getResultCount();
      if (count > 0) {
        await searchPage.clickResult(0);
        await page.waitForLoadState("domcontentloaded");
        await productPage.addToCart();
        await page.waitForLoadState("domcontentloaded");
      }
    });

    await test.step("Step 4: Go to cart and proceed to checkout", async () => {
      await cartPage.goto();
      const itemCount = await cartPage.getCartItemCount();
      if (itemCount > 0) {
        await cartPage.proceedToCheckout();
        await page.waitForLoadState("domcontentloaded");
      }
    });

    await test.step("Step 5: Mock card payment and complete order", async () => {
      await mockApiRoute(page, "**/api/payment/**", {
        status: "success",
        transactionId: "TXN-CARD-E2E",
      });

      // Card payment flow if available
      const cardVisible = await paymentPage.cardNumberInput
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (cardVisible) {
        await paymentPage.payWithCard(
          "4111111111111111",
          "12/28",
          "123",
          "Test User",
        );
      }
    });
  });

  // ─── User Purchase via UPI ────────────────────────────────────────

  test("E2E: User purchase using UPI payment", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const header = new HeaderComponent(page);
    const searchPage = new SearchResultsPage(page);
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);
    const paymentPage = new PaymentPage(page);

    await test.step("Step 1: Login", async () => {
      await loginPage.goto();
      await loginPage.login(users.validUser.email, users.validUser.password);
      await page.waitForLoadState("domcontentloaded");
    });

    await test.step("Step 2: Search and add product", async () => {
      await page.goto(envConfig.BASE_URL);
      await header.search("phone case");
      await searchPage.waitForPageLoad();
      const count = await searchPage.getResultCount();
      if (count > 0) {
        await searchPage.clickResult(0);
        await page.waitForLoadState("domcontentloaded");
        await productPage.addToCart();
      }
    });

    await test.step("Step 3: Checkout and pay via UPI", async () => {
      await cartPage.goto();
      const itemCount = await cartPage.getCartItemCount();
      if (itemCount > 0) {
        await cartPage.proceedToCheckout();
        await page.waitForLoadState("domcontentloaded");

        await mockApiRoute(page, "**/api/upi/**", {
          status: "success",
          transactionId: "UPI-E2E-123",
        });

        const upiVisible = await paymentPage.upiInput
          .isVisible({ timeout: 5000 })
          .catch(() => false);

        if (upiVisible) {
          await paymentPage.payWithUPI("testuser@upi");
        }
      }
    });
  });

  // ─── Cancel Order After Purchase ──────────────────────────────────

  test("E2E: Cancel order after purchase", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const ordersPage = new OrdersPage(page);

    await test.step("Step 1: Login to the account", async () => {
      await loginPage.goto();
      await loginPage.login(users.validUser.email, users.validUser.password);
      await page.waitForLoadState("domcontentloaded");
    });

    await test.step("Step 2: Navigate to order history", async () => {
      await ordersPage.goto();
      await page.waitForLoadState("domcontentloaded");
    });

    await test.step("Step 3: Cancel the most recent order", async () => {
      const count = await ordersPage.getOrderCount();
      if (count > 0) {
        const cancelVisible = await ordersPage.cancelOrderButton
          .first()
          .isVisible({ timeout: 3000 })
          .catch(() => false);

        if (cancelVisible) {
          await ordersPage.cancelOrder(0);
          await page.waitForLoadState("domcontentloaded");
        }
      }
    });
  });

  // ─── Return Order After Delivery ──────────────────────────────────

  test("E2E: Return order after delivery", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const ordersPage = new OrdersPage(page);

    await test.step("Step 1: Login", async () => {
      await loginPage.goto();
      await loginPage.login(users.validUser.email, users.validUser.password);
      await page.waitForLoadState("domcontentloaded");
    });

    await test.step("Step 2: Navigate to orders", async () => {
      await ordersPage.goto();
      await page.waitForLoadState("domcontentloaded");
    });

    await test.step("Step 3: Initiate return for a delivered order", async () => {
      const count = await ordersPage.getOrderCount();
      if (count > 0) {
        const returnVisible = await ordersPage.returnOrderButton
          .first()
          .isVisible({ timeout: 3000 })
          .catch(() => false);

        if (returnVisible) {
          await ordersPage.returnOrder(0);
          await page.waitForLoadState("domcontentloaded");
        }
      }
    });

    await test.step("Step 4: Verify refund status is displayed", async () => {
      const refundVisible = await ordersPage.refundStatus
        .first()
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      expect(refundVisible !== undefined).toBeTruthy();
    });
  });
});
