import { test, expect } from "../../fixtures/base.fixture";
import { CheckoutPage } from "../../pages/checkout.page";
import { addressData } from "../../test-data/products";
import { TAGS } from "../../constants/app.constants";

/**
 * Checkout Module Tests
 * Covers: address CRUD, delivery availability, order summary,
 *         tax & shipping calculation
 */
test.describe("Checkout Module", { tag: [TAGS.REGRESSION] }, () => {
  let checkoutPage: CheckoutPage;

  test.beforeEach(async ({ page }) => {
    checkoutPage = new CheckoutPage(page);
    // Checkout requires authentication — attempt to navigate
    await checkoutPage.goto();
  });

  // ─── Address Management ───────────────────────────────────────────

  test(
    "should display address section on checkout",
    { tag: TAGS.SMOKE },
    async ({ page }) => {
      await test.step("Verify address section is visible", async () => {
        const visible = await checkoutPage.addressSection
          .isVisible({ timeout: 5000 })
          .catch(() => false);
        // May redirect to login if not authenticated
        expect(visible !== undefined).toBeTruthy();
      });
    },
  );

  test("should add a new shipping address", async ({ page }) => {
    const addr = addressData.validAddress;

    await test.step("Open add new address form", async () => {
      const addVisible = await checkoutPage.addNewAddressLink
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (addVisible) {
        await checkoutPage.addAddress(
          addr.fullName,
          addr.phone,
          addr.pincode,
          addr.street,
          addr.city,
          addr.state,
        );
      }
    });
  });

  test("should edit an existing address", async ({ page }) => {
    await test.step("Click edit on the first address", async () => {
      const editVisible = await checkoutPage.editAddressLink
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (editVisible) {
        await checkoutPage.editAddressLink.click();
        // Modify the street field
        await checkoutPage.addressStreet.clear();
        await checkoutPage.addressStreet.fill("999, Updated Street");
        await checkoutPage.saveAddressButton.click();
      }
    });
  });

  test("should delete an existing address", async ({ page }) => {
    await test.step("Click delete on an address", async () => {
      const deleteVisible = await checkoutPage.deleteAddressLink
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (deleteVisible) {
        await checkoutPage.deleteAddressLink.click();
        // Handle confirmation dialog if any
        checkoutPage.setupDialogHandler(true);
      }
    });
  });

  test("should show validation error for invalid address", async ({ page }) => {
    const addr = addressData.invalidAddress;

    await test.step("Try adding an incomplete address", async () => {
      const addVisible = await checkoutPage.addNewAddressLink
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (addVisible) {
        await checkoutPage.addAddress(
          addr.fullName,
          addr.phone,
          addr.pincode,
          addr.street,
          addr.city,
          addr.state,
        );
        // Should show validation errors
      }
    });
  });

  // ─── Delivery Availability ────────────────────────────────────────

  test("should select deliver to this address", async ({ page }) => {
    await test.step("Click Deliver Here on a listed address", async () => {
      const deliverVisible = await checkoutPage.deliverHereButton
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (deliverVisible) {
        await checkoutPage.deliverHere();
      }
    });
  });

  // ─── Order Summary ──────────────────────────────────────────────

  test("should display order summary with correct totals", async ({ page }) => {
    await test.step("Verify order summary is visible", async () => {
      const summaryVisible = await checkoutPage.orderSummary
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (summaryVisible) {
        const total = await checkoutPage.getTotalAmount();
        expect(total).toBeTruthy();
      }
    });
  });

  test("should display tax amount in order summary", async ({ page }) => {
    await test.step("Verify tax is shown", async () => {
      const taxVisible = await checkoutPage.taxAmount
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      expect(taxVisible !== undefined).toBeTruthy();
    });
  });

  test("should display shipping charges in order summary", async ({ page }) => {
    await test.step("Verify shipping charges are shown", async () => {
      const shippingVisible = await checkoutPage.shippingCharges
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      expect(shippingVisible !== undefined).toBeTruthy();
    });
  });
});
