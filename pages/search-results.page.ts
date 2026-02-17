import { Page, Locator } from "@playwright/test";
import { BasePage } from "./base.page";

/**
 * Search Results Page Object Model
 */
export class SearchResultsPage extends BasePage {
  readonly searchResults: Locator;
  readonly resultItems: Locator;
  readonly noResultsMessage: Locator;
  readonly sortDropdown: Locator;
  readonly filterSidebar: Locator;
  readonly paginationNext: Locator;
  readonly paginationPrev: Locator;
  readonly resultCount: Locator;
  readonly suggestionsDropdown: Locator;
  readonly priceFilterMin: Locator;
  readonly priceFilterMax: Locator;
  readonly categoryFilter: Locator;
  readonly ratingFilter: Locator;
  readonly brandFilter: Locator;

  constructor(page: Page) {
    super(page);
    this.searchResults = page.locator(
      ".s-main-slot, [data-component-type='s-search-results']",
    );
    this.resultItems = page.locator("[data-component-type='s-search-result']");
    this.noResultsMessage = page
      .locator(".a-section")
      .filter({ hasText: /no results/i });
    this.sortDropdown = page.getByRole("button", { name: /sort by/i });
    this.filterSidebar = page.locator("#s-refinements");
    this.paginationNext = page.getByRole("link", { name: /next/i });
    this.paginationPrev = page.getByRole("link", { name: /previous/i });
    this.resultCount = page
      .locator(".sg-col-inner .a-section .a-text-normal")
      .first();
    this.suggestionsDropdown = page.locator(
      ".s-suggestion-container, #nav-flyout-searchAjax",
    );
    this.priceFilterMin = page.locator("#low-price");
    this.priceFilterMax = page.locator("#high-price");
    this.categoryFilter = page.locator("#s-refinements .a-section").first();
    this.ratingFilter = page.locator("[aria-label*='star']");
    this.brandFilter = page.locator("#brandsRefinements");
  }

  /** Get the count of search result items */
  async getResultCount(): Promise<number> {
    return this.resultItems.count();
  }

  /** Click on a specific search result by index */
  async clickResult(index: number): Promise<void> {
    await this.resultItems.nth(index).click();
  }

  /** Sort results by a given option */
  async sortBy(option: string): Promise<void> {
    await this.sortDropdown.click();
    await this.page
      .getByRole("option", { name: new RegExp(option, "i") })
      .click();
  }

  /** Navigate to next page of results */
  async goToNextPage(): Promise<void> {
    await this.paginationNext.click();
  }

  /** Navigate to previous page of results */
  async goToPreviousPage(): Promise<void> {
    await this.paginationPrev.click();
  }

  /** Apply a price filter */
  async filterByPrice(min: string, max: string): Promise<void> {
    await this.priceFilterMin.fill(min);
    await this.priceFilterMax.fill(max);
    await this.page.getByRole("button", { name: /go/i }).click();
  }

  /** Check if no results message is visible */
  async isNoResultsVisible(): Promise<boolean> {
    return this.noResultsMessage.isVisible();
  }

  /** Check if suggestions dropdown is visible */
  async isSuggestionsVisible(): Promise<boolean> {
    return this.suggestionsDropdown.isVisible();
  }

  /** Get all result titles */
  async getResultTitles(): Promise<string[]> {
    const titles = await this.resultItems
      .locator("h2 .a-text-normal")
      .allTextContents();
    return titles;
  }

  /** Get all result prices */
  async getResultPrices(): Promise<string[]> {
    const prices = await this.resultItems
      .locator(".a-price .a-offscreen")
      .allTextContents();
    return prices;
  }
}
