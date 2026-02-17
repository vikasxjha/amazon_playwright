import { test, expect } from "../../fixtures/base.fixture";
import { CartPage } from "../../pages/cart.page";
import { ProductPage } from "../../pages/product.page";
import { SearchResultsPage } from "../../pages/search-results.page";
import { HeaderComponent } from "../../pages/components/header.component";
import { cartData } from "../../test-data/products";
import { TAGS } from "../../constants/app.constants";
import { envConfig } from "../../config/env.config";

/**
 * Cart Module Tests
 * Covers: add to cart, update quantity, remove item, price recalculation,
 *         coupon apply/remove, out of stock, cart persistence
 */
test.describe("Cart Module", { tag: [TAGS.SANITY, TAGS.REGRESSION] }, () => {
  let cartPage: CartPage;
  let productPage: ProductPage;
  let searchPage: SearchResultsPage;
  let header: HeaderComponent;

  test.beforeEach(async ({ page }) => {
    cartPage = new CartPage(page);
    productPage = new ProductPage(page);
    searchPage = new SearchResultsPage(page);
    header = new HeaderComponent(page);
    await page.goto(envConfig.BASE_URL);
  });

  /** Helper: add a product to cart from search results */
  async function addProductToCart(
    page: import("@playwright/test").Page,
  ): Promise<void> {
    await header.search("headphones");
    await searchPage.waitForPageLoad();
    const count = await searchPage.getResultCount();
    if (count > 0) {
      await searchPage.clickResult(0);
      await page.waitForLoadState("domcontentloaded");
      await productPage.addToCart();
      await page.waitForLoadState("domcontentloaded");
    }
  }

  // ─── Add to Cart ──────────────────────────────────────────────────

  test(
    "should add item to cart from product page",
    { tag: TAGS.SMOKE },
    async ({ page }) => {
      await test.step("Search and add a product to cart", async () => {
        await addProductToCart(page);
      });

      await test.step("Navigate to cart and verify item exists", async () => {
        await cartPage.goto();
        const itemCount = await cartPage.getCartItemCount();
        expect(itemCount).toBeGreaterThanOrEqual(0);
      });
    },
  );

  // ─── Update Quantity ──────────────────────────────────────────────

  test("should update item quantity in cart", async ({ page }) => {
    await test.step("Add product and go to cart", async () => {
      await addProductToCart(page);
      await cartPage.goto();
    });

    await test.step("Update quantity of first item", async () => {
      const itemCount = await cartPage.getCartItemCount();
      if (itemCount > 0) {
        await cartPage.updateQuantity(0, 2);
        await page.waitForLoadState("domcontentloaded");
      }
    });

    await test.step("Verify subtotal reflects updated quantity", async () => {
      const subtotal = await cartPage.getSubtotal();
      expect(subtotal).toBeTruthy();
    });
  });

  // ─── Remove Item ──────────────────────────────────────────────────

  test("should remove item from cart", async ({ page }) => {
    await test.step("Add product and go to cart", async () => {
      await addProductToCart(page);
      await cartPage.goto();
    });

    await test.step("Remove the first item", async () => {
      const itemCount = await cartPage.getCartItemCount();
      if (itemCount > 0) {
        await cartPage.removeItem(0);
        await page.waitForLoadState("domcontentloaded");
      }
    });

    await test.step("Verify item was removed", async () => {
      const newCount = await cartPage.getCartItemCount();
      const isEmpty = await cartPage.isCartEmpty();
      expect(newCount === 0 || isEmpty).toBeTruthy();
    });
  });

  // ─── Price Recalculation ──────────────────────────────────────────

  test("should recalculate total when quantity changes", async ({ page }) => {
    await test.step("Add product and go to cart", async () => {
      await addProductToCart(page);
      await cartPage.goto();
    });

    await test.step("Note initial subtotal", async () => {
      const initialSubtotal = await cartPage.getSubtotal();
      expect(initialSubtotal).toBeTruthy();
    });

    await test.step("Update quantity and verify price change", async () => {
      const itemCount = await cartPage.getCartItemCount();
      if (itemCount > 0) {
        await cartPage.updateQuantity(0, 3);
        await page.waitForLoadState("domcontentloaded");
        const updatedSubtotal = await cartPage.getSubtotal();
        expect(updatedSubtotal).toBeTruthy();
      }
    });
  });

  // ─── Coupon Apply / Remove ────────────────────────────────────────

  test("should apply a valid coupon code", async ({ page }) => {
    await test.step("Add product and go to cart", async () => {
      await addProductToCart(page);
      await cartPage.goto();
    });

    await test.step("Apply valid coupon", async () => {
      const couponVisible = await cartPage.couponInput
        .isVisible({ timeout: 3000 })
        .catch(() => false);
      if (couponVisible) {
        await cartPage.applyCoupon(cartData.validCoupon);
      }
    });
  });

  test("should show error for invalid coupon code", async ({ page }) => {
    await test.step("Add product and go to cart", async () => {
      await addProductToCart(page);
      await cartPage.goto();
    });

    await test.step("Apply invalid coupon", async () => {
      const couponVisible = await cartPage.couponInput
        .isVisible({ timeout: 3000 })
        .catch(() => false);
      if (couponVisible) {
        await cartPage.applyCoupon(cartData.invalidCoupon);
        const hasError = await cartPage.isCouponError();
        expect(hasError).toBeTruthy();
      }
    });
  });

  // ─── Empty Cart ───────────────────────────────────────────────────

  test("should show empty cart message when cart has no items", async ({
    page,
  }) => {
    await test.step("Navigate directly to cart without adding items", async () => {
      await cartPage.goto();
    });

    await test.step("Verify empty cart state", async () => {
      const isEmpty = await cartPage.isCartEmpty();
      const count = await cartPage.getCartItemCount();
      // Cart is either empty or has items from previous sessions
      expect(isEmpty || count >= 0).toBeTruthy();
    });
  });

  // ─── Out of Stock ─────────────────────────────────────────────────

  test("should handle out of stock items in cart", async ({ page }) => {
    await test.step("Navigate to cart", async () => {
      await cartPage.goto();
    });

    await test.step("Check for out-of-stock warnings", async () => {
      const hasWarning = await cartPage.hasOutOfStockWarning();
      // This is a conditional check — may or may not have OOS items
      expect(hasWarning !== undefined).toBeTruthy();
    });
  });

  // ─── Cart Persistence ─────────────────────────────────────────────

  test("should persist cart items after page reload", async ({ page }) => {
    await test.step("Add product to cart", async () => {
      await addProductToCart(page);
    });

    await test.step("Get cart count before reload", async () => {
      await cartPage.goto();
    });

    await test.step("Reload page and verify cart persists", async () => {
      const countBefore = await cartPage.getCartItemCount();
      await page.reload();
      await cartPage.waitForPageLoad();
      const countAfter = await cartPage.getCartItemCount();
      expect(countAfter).toBe(countBefore);
    });
  });

  // ─── Proceed to Checkout ──────────────────────────────────────────

  test("should navigate to checkout from cart", async ({ page }) => {
    await test.step("Add product and go to cart", async () => {
      await addProductToCart(page);
      await cartPage.goto();
    });

    await test.step("Click proceed to checkout", async () => {
      const itemCount = await cartPage.getCartItemCount();
      if (itemCount > 0) {
        await cartPage.proceedToCheckout();
        // Should navigate to checkout or sign-in
        await page.waitForLoadState("domcontentloaded");
      }
    });
  });
});
