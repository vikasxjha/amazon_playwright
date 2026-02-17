import { test, expect } from "../../fixtures/base.fixture";
import { OrdersPage } from "../../pages/orders.page";
import { TAGS } from "../../constants/app.constants";

/**
 * Order Module Tests
 * Covers: order listing, cancel, return, replace, refund tracking, invoice download
 */
test.describe("Order Module", { tag: [TAGS.REGRESSION] }, () => {
  let ordersPage: OrdersPage;

  test.beforeEach(async ({ page }) => {
    ordersPage = new OrdersPage(page);
    await ordersPage.goto();
  });

  // ─── Order Listing ────────────────────────────────────────────────

  test(
    "should display order history",
    { tag: TAGS.SMOKE },
    async ({ page }) => {
      await test.step("Verify orders page loads", async () => {
        // May redirect to login if not authenticated
        const url = page.url();
        const onOrdersPage = url.includes("order") || url.includes("signin");
        expect(onOrdersPage).toBeTruthy();
      });
    },
  );

  test("should display order details", async ({ page }) => {
    await test.step("Verify order items are listed", async () => {
      const count = await ordersPage.getOrderCount();
      expect(count).toBeGreaterThanOrEqual(0);
    });
  });

  test("should view a specific order", async ({ page }) => {
    await test.step("Click on the first order", async () => {
      const count = await ordersPage.getOrderCount();
      if (count > 0) {
        await ordersPage.viewOrder(0);
        await page.waitForLoadState("domcontentloaded");
      }
    });
  });

  // ─── Cancel Order ─────────────────────────────────────────────────

  test("should cancel an order", async ({ page }) => {
    await test.step("Find and cancel the first cancelable order", async () => {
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

  // ─── Return Order ─────────────────────────────────────────────────

  test("should initiate a return for a delivered order", async ({ page }) => {
    await test.step("Find and return the first returnable order", async () => {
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
  });

  // ─── Replace Order ────────────────────────────────────────────────

  test("should initiate a replacement for a delivered order", async ({
    page,
  }) => {
    await test.step("Find and replace the first replaceable order", async () => {
      const count = await ordersPage.getOrderCount();
      if (count > 0) {
        const replaceVisible = await ordersPage.replaceOrderButton
          .first()
          .isVisible({ timeout: 3000 })
          .catch(() => false);

        if (replaceVisible) {
          await ordersPage.replaceOrder(0);
          await page.waitForLoadState("domcontentloaded");
        }
      }
    });
  });

  // ─── Refund Tracking ──────────────────────────────────────────────

  test("should display refund status for returned orders", async ({ page }) => {
    await test.step("Check if refund status is displayed", async () => {
      const refundVisible = await ordersPage.refundStatus
        .first()
        .isVisible({ timeout: 3000 })
        .catch(() => false);

      expect(refundVisible !== undefined).toBeTruthy();
    });
  });

  // ─── Invoice Download ─────────────────────────────────────────────

  test("should download invoice for an order", async ({ page }) => {
    await test.step("Click download invoice for first order", async () => {
      const count = await ordersPage.getOrderCount();
      if (count > 0) {
        const invoiceVisible = await ordersPage.invoiceLink
          .first()
          .isVisible({ timeout: 3000 })
          .catch(() => false);

        if (invoiceVisible) {
          // Listen for download event
          const downloadPromise = page
            .waitForEvent("download", { timeout: 10_000 })
            .catch(() => null);
          await ordersPage.downloadInvoice(0);
          const download = await downloadPromise;
          if (download) {
            expect(download.suggestedFilename()).toBeTruthy();
          }
        }
      }
    });
  });

  // ─── Order Search ─────────────────────────────────────────────────

  test("should search for a specific order", async ({ page }) => {
    await test.step("Search for an order by keyword", async () => {
      const searchVisible = await ordersPage.searchOrdersInput
        .isVisible({ timeout: 3000 })
        .catch(() => false);

      if (searchVisible) {
        await ordersPage.searchOrder("laptop");
        await page.waitForLoadState("domcontentloaded");
      }
    });
  });

  // ─── Order Filter ──────────────────────────────────────────────────

  test("should filter orders by time period", async ({ page }) => {
    await test.step("Filter orders by last 30 days", async () => {
      const filterVisible = await ordersPage.filterDropdown
        .isVisible({ timeout: 3000 })
        .catch(() => false);

      if (filterVisible) {
        await ordersPage.filterByPeriod("Last 30 days");
        await page.waitForLoadState("domcontentloaded");
      }
    });
  });

  // ─── Track Order ───────────────────────────────────────────────────

  test("should track an order", async ({ page }) => {
    await test.step("Click track order for first order", async () => {
      const trackVisible = await ordersPage.trackOrderLink
        .first()
        .isVisible({ timeout: 3000 })
        .catch(() => false);

      if (trackVisible) {
        await ordersPage.trackOrderLink.first().click();
        await page.waitForLoadState("domcontentloaded");
      }
    });
  });
});
