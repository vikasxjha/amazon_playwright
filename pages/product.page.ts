import { Page, Locator } from "@playwright/test";
import { BasePage } from "./base.page";

/**
 * Product Detail Page Object Model
 */
export class ProductPage extends BasePage {
  readonly productTitle: Locator;
  readonly productPrice: Locator;
  readonly productRating: Locator;
  readonly reviewCount: Locator;
  readonly addToCartButton: Locator;
  readonly buyNowButton: Locator;
  readonly quantityDropdown: Locator;
  readonly imageGallery: Locator;
  readonly thumbnailImages: Locator;
  readonly mainImage: Locator;
  readonly variantOptions: Locator;
  readonly deliveryPincodeInput: Locator;
  readonly deliveryCheckButton: Locator;
  readonly deliveryInfo: Locator;
  readonly reviewsSection: Locator;
  readonly writeReviewButton: Locator;
  readonly addToWishlistButton: Locator;
  readonly inStockLabel: Locator;
  readonly outOfStockLabel: Locator;
  readonly productDescription: Locator;
  readonly sellerInfo: Locator;

  constructor(page: Page) {
    super(page);
    this.productTitle = page.locator("#productTitle");
    this.productPrice = page.locator(".a-price .a-offscreen").first();
    this.productRating = page.locator("#acrPopover");
    this.reviewCount = page.locator("#acrCustomerReviewText");
    this.addToCartButton = page.getByRole("button", { name: /add to cart/i });
    this.buyNowButton = page.getByRole("button", { name: /buy now/i });
    this.quantityDropdown = page.locator("#quantity");
    this.imageGallery = page.locator("#altImages");
    this.thumbnailImages = page.locator("#altImages .a-button-thumbnail img");
    this.mainImage = page.locator("#landingImage, #imgBlkFront");
    this.variantOptions = page.locator(
      "#variation_size_name, #variation_color_name",
    );
    this.deliveryPincodeInput = page.locator(
      "#GLUXZipUpdateInput, #glow-ingress-line2",
    );
    this.deliveryCheckButton = page.getByRole("button", { name: /check/i });
    this.deliveryInfo = page.locator(
      "#deliveryMessageMirId, #mir-layout-DELIVERY_BLOCK",
    );
    this.reviewsSection = page.locator(
      "#reviews-medley-footer, #customer-reviews-content",
    );
    this.writeReviewButton = page.getByRole("link", { name: /write.*review/i });
    this.addToWishlistButton = page.getByRole("button", {
      name: /add to wish list/i,
    });
    this.inStockLabel = page
      .locator("#availability")
      .filter({ hasText: /in stock/i });
    this.outOfStockLabel = page
      .locator("#availability")
      .filter({ hasText: /out of stock|unavailable/i });
    this.productDescription = page.locator(
      "#productDescription, #feature-bullets",
    );
    this.sellerInfo = page.locator("#sellerProfileTriggerId, #merchant-info");
  }

  /** Get the product title text */
  async getProductTitle(): Promise<string> {
    return (await this.productTitle.textContent())?.trim() || "";
  }

  /** Get the product price */
  async getProductPrice(): Promise<string> {
    return (await this.productPrice.textContent())?.trim() || "";
  }

  /** Get the rating value */
  async getRating(): Promise<string> {
    return (await this.productRating.getAttribute("title")) || "";
  }

  /** Get total number of reviews */
  async getReviewCount(): Promise<string> {
    return (await this.reviewCount.textContent())?.trim() || "";
  }

  /** Add product to cart */
  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
  }

  /** Click Buy Now */
  async buyNow(): Promise<void> {
    await this.buyNowButton.click();
  }

  /** Select a specific quantity */
  async selectQuantity(qty: number): Promise<void> {
    await this.quantityDropdown.selectOption(qty.toString());
  }

  /** Select a product variant by text */
  async selectVariant(variantText: string): Promise<void> {
    await this.variantOptions.getByText(variantText).click();
  }

  /** Check delivery pincode availability */
  async checkDelivery(pincode: string): Promise<void> {
    await this.deliveryPincodeInput.fill(pincode);
    await this.deliveryCheckButton.click();
  }

  /** Check if product is in stock */
  async isInStock(): Promise<boolean> {
    return this.inStockLabel.isVisible();
  }

  /** Click on a thumbnail image */
  async clickThumbnail(index: number): Promise<void> {
    await this.thumbnailImages.nth(index).click();
  }

  /** Get the count of thumbnail images */
  async getThumbnailCount(): Promise<number> {
    return this.thumbnailImages.count();
  }

  /** Navigate to reviews section */
  async scrollToReviews(): Promise<void> {
    await this.reviewsSection.scrollIntoViewIfNeeded();
  }
}
