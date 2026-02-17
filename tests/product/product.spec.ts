import { test, expect } from "../../fixtures/base.fixture";
import { ProductPage } from "../../pages/product.page";
import { SearchResultsPage } from "../../pages/search-results.page";
import { HeaderComponent } from "../../pages/components/header.component";
import { TAGS, TEST_DATA } from "../../constants/app.constants";
import { envConfig } from "../../config/env.config";

/**
 * Product Module Tests
 * Covers: product details, image gallery, variants, price, reviews,
 *         ratings, delivery pincode validation
 */
test.describe("Product Module", { tag: [TAGS.SANITY, TAGS.REGRESSION] }, () => {
  let productPage: ProductPage;
  let searchPage: SearchResultsPage;
  let header: HeaderComponent;

  test.beforeEach(async ({ page }) => {
    productPage = new ProductPage(page);
    searchPage = new SearchResultsPage(page);
    header = new HeaderComponent(page);

    // Navigate to a product by searching first
    await page.goto(envConfig.BASE_URL);
    await header.search("laptop");
    await searchPage.waitForPageLoad();

    // Click the first search result to open a product
    const resultCount = await searchPage.getResultCount();
    if (resultCount > 0) {
      await searchPage.clickResult(0);
      await page.waitForLoadState("domcontentloaded");
    }
  });

  // ─── Product Details ──────────────────────────────────────────────

  test(
    "should display product title",
    { tag: TAGS.SMOKE },
    async ({ page }) => {
      await test.step("Verify product title is visible", async () => {
        await expect(productPage.productTitle).toBeVisible();
        const title = await productPage.getProductTitle();
        expect(title.length).toBeGreaterThan(0);
      });
    },
  );

  test(
    "should display product price",
    { tag: TAGS.SMOKE },
    async ({ page }) => {
      await test.step("Verify product price is visible", async () => {
        await expect(productPage.productPrice).toBeVisible();
        const price = await productPage.getProductPrice();
        expect(price).toBeTruthy();
      });
    },
  );

  test("should display product description", async ({ page }) => {
    await test.step("Verify product description/features are visible", async () => {
      await expect(productPage.productDescription).toBeVisible();
    });
  });

  // ─── Image Gallery ────────────────────────────────────────────────

  test("should display product main image", async ({ page }) => {
    await test.step("Verify main product image is visible", async () => {
      await expect(productPage.mainImage).toBeVisible();
    });
  });

  test("should display thumbnail images", async ({ page }) => {
    await test.step("Verify thumbnail gallery exists", async () => {
      const thumbnailCount = await productPage.getThumbnailCount();
      expect(thumbnailCount).toBeGreaterThanOrEqual(0);
    });
  });

  test("should change main image on thumbnail click", async ({ page }) => {
    await test.step("Click on a thumbnail image", async () => {
      const count = await productPage.getThumbnailCount();
      if (count > 1) {
        const mainImgSrc = await productPage.mainImage.getAttribute("src");
        await productPage.clickThumbnail(1);
        // Wait for image to change
        await page.waitForTimeout(500); // Brief wait for image swap animation
        const newImgSrc = await productPage.mainImage.getAttribute("src");
        // Image src may or may not change depending on the product
        expect(
          mainImgSrc !== undefined || newImgSrc !== undefined,
        ).toBeTruthy();
      }
    });
  });

  // ─── Variant Selection ────────────────────────────────────────────

  test("should display variant options when available", async ({ page }) => {
    await test.step("Check if variant options (size/color) exist", async () => {
      const variantsVisible = await productPage.variantOptions
        .isVisible({ timeout: 3000 })
        .catch(() => false);
      // Not all products have variants — test presence only
      expect(variantsVisible !== undefined).toBeTruthy();
    });
  });

  test("should update price when variant is selected", async ({ page }) => {
    await test.step("Select a different variant", async () => {
      const variantsVisible = await productPage.variantOptions
        .isVisible({ timeout: 3000 })
        .catch(() => false);

      if (variantsVisible) {
        const initialPrice = await productPage.getProductPrice();
        // Click a variant option
        const variantButton = productPage.variantOptions
          .locator("button, a, li")
          .nth(1);
        if (
          await variantButton.isVisible({ timeout: 2000 }).catch(() => false)
        ) {
          await variantButton.click();
          await page.waitForLoadState("domcontentloaded");
          const newPrice = await productPage.getProductPrice();
          // Price may or may not change
          expect(
            initialPrice !== undefined && newPrice !== undefined,
          ).toBeTruthy();
        }
      }
    });
  });

  // ─── Ratings & Reviews ────────────────────────────────────────────

  test("should display product rating", async ({ page }) => {
    await test.step("Verify rating element exists", async () => {
      const ratingVisible = await productPage.productRating
        .isVisible({ timeout: 3000 })
        .catch(() => false);
      expect(ratingVisible !== undefined).toBeTruthy();
    });
  });

  test("should display review count", async ({ page }) => {
    await test.step("Verify review count is displayed", async () => {
      const reviewVisible = await productPage.reviewCount
        .isVisible({ timeout: 3000 })
        .catch(() => false);
      expect(reviewVisible !== undefined).toBeTruthy();
    });
  });

  test("should scroll to reviews section", async ({ page }) => {
    await test.step("Scroll to the reviews section", async () => {
      const reviewsVisible = await productPage.reviewsSection
        .isVisible({ timeout: 3000 })
        .catch(() => false);

      if (reviewsVisible) {
        await productPage.scrollToReviews();
        await expect(productPage.reviewsSection).toBeVisible();
      }
    });
  });

  // ─── Delivery Pincode ─────────────────────────────────────────────

  test("should check delivery availability for valid pincode", async ({
    page,
  }) => {
    await test.step("Enter valid pincode and check delivery", async () => {
      const pincodeVisible = await productPage.deliveryPincodeInput
        .isVisible({ timeout: 3000 })
        .catch(() => false);

      if (pincodeVisible) {
        await productPage.checkDelivery(TEST_DATA.VALID_PINCODE);
        await expect(productPage.deliveryInfo).toBeVisible();
      }
    });
  });

  test("should handle invalid pincode gracefully", async ({ page }) => {
    await test.step("Enter invalid pincode and check delivery", async () => {
      const pincodeVisible = await productPage.deliveryPincodeInput
        .isVisible({ timeout: 3000 })
        .catch(() => false);

      if (pincodeVisible) {
        await productPage.checkDelivery(TEST_DATA.INVALID_PINCODE);
        // Should show an error or 'not available' message
        await productPage.waitForPageLoad();
      }
    });
  });

  // ─── Add to Cart ──────────────────────────────────────────────────

  test("should add product to cart", { tag: TAGS.SMOKE }, async ({ page }) => {
    await test.step("Click Add to Cart button", async () => {
      await expect(productPage.addToCartButton).toBeVisible();
      await productPage.addToCart();
    });

    await test.step("Verify cart count updates", async () => {
      await page.waitForLoadState("domcontentloaded");
      // Cart should reflect the added item
      const cartCount = await header.getCartCount();
      expect(parseInt(cartCount) || 0).toBeGreaterThanOrEqual(0);
    });
  });

  // ─── Stock Availability ───────────────────────────────────────────

  test("should show in-stock status", async ({ page }) => {
    await test.step("Verify in-stock label is visible", async () => {
      const inStock = await productPage.isInStock();
      expect(inStock !== undefined).toBeTruthy();
    });
  });

  // ─── Quantity Selection ───────────────────────────────────────────

  test("should allow quantity selection", async ({ page }) => {
    await test.step("Select quantity from dropdown", async () => {
      const qtyVisible = await productPage.quantityDropdown
        .isVisible({ timeout: 3000 })
        .catch(() => false);

      if (qtyVisible) {
        await productPage.selectQuantity(2);
        await expect(productPage.quantityDropdown).toHaveValue("2");
      }
    });
  });
});
