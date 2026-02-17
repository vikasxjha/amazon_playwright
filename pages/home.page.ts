import { Page, Locator } from "@playwright/test";
import { BasePage } from "./base.page";

/**
 * Home Page Object Model
 */
export class HomePage extends BasePage {
  readonly heroCarousel: Locator;
  readonly categoryCards: Locator;
  readonly dealOfTheDay: Locator;
  readonly trendingProducts: Locator;
  readonly footer: Locator;
  readonly signInButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heroCarousel = page
      .locator("#desktop-banner, .a-carousel-viewport")
      .first();
    this.categoryCards = page.locator(
      ".a-cardui, [data-component-type='s-impression-counter']",
    );
    this.dealOfTheDay = page.locator("#deal-of-the-day, .deal-card");
    this.trendingProducts = page.locator(".trending-products, .best-sellers");
    this.footer = page.locator("#navFooter, footer");
    this.signInButton = page.getByRole("link", { name: /sign in/i });
  }

  /** Navigate to home page */
  async goto(): Promise<void> {
    await this.navigateTo("/");
  }

  /** Check if home page is loaded */
  async isLoaded(): Promise<boolean> {
    return this.heroCarousel.isVisible();
  }
}
