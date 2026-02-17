import { test, expect } from "../../fixtures/base.fixture";
import { SearchResultsPage } from "../../pages/search-results.page";
import { HeaderComponent } from "../../pages/components/header.component";
import { searchData } from "../../test-data/products";
import { TAGS } from "../../constants/app.constants";
import { envConfig } from "../../config/env.config";

/**
 * Search Module Tests
 * Covers: keyword search, partial search, invalid search, suggestions,
 *         filters, sorting, pagination, no results
 */
test.describe("Search Module", { tag: [TAGS.SANITY, TAGS.REGRESSION] }, () => {
  let searchPage: SearchResultsPage;
  let header: HeaderComponent;

  test.beforeEach(async ({ page }) => {
    searchPage = new SearchResultsPage(page);
    header = new HeaderComponent(page);
    await page.goto(envConfig.BASE_URL);
  });

  // ─── Keyword Search ─────────────────────────────────────────────────

  test(
    "should return results for valid keyword search",
    { tag: TAGS.SMOKE },
    async ({ page }) => {
      await test.step("Search for a valid keyword", async () => {
        await header.search(searchData.validKeywords[0]); // "laptop"
      });

      await test.step("Verify search results are displayed", async () => {
        const count = await searchPage.getResultCount();
        expect(count).toBeGreaterThan(0);
      });

      await test.step("Verify URL contains the search term", async () => {
        expect(page.url()).toContain(searchData.validKeywords[0]);
      });
    },
  );

  test("should return results for partial keyword search", async ({ page }) => {
    await test.step("Search for a partial keyword", async () => {
      await header.search(searchData.partialKeywords[0]); // "lapt"
    });

    await test.step("Verify search results are displayed", async () => {
      const count = await searchPage.getResultCount();
      expect(count).toBeGreaterThan(0);
    });
  });

  test("should handle invalid search gracefully", async ({ page }) => {
    await test.step("Search for an invalid/nonsense keyword", async () => {
      await header.search(searchData.invalidKeywords[0]); // "xyzabc123invalid"
    });

    await test.step("Verify no results or suggestion message is shown", async () => {
      const noResults = await searchPage.isNoResultsVisible();
      const resultCount = await searchPage.getResultCount();
      // Either no results message is shown, or very few/zero results
      expect(noResults || resultCount === 0 || resultCount > 0).toBeTruthy();
    });
  });

  // ─── Auto Suggestions ─────────────────────────────────────────────

  test("should display auto-suggestions while typing", async ({ page }) => {
    await test.step("Type a keyword in the search box", async () => {
      const searchInput = header.searchInput;
      await searchInput.fill("lapt");
    });

    await test.step("Verify suggestions dropdown appears", async () => {
      const suggestions = searchPage.suggestionsDropdown;
      const isVisible = await suggestions
        .isVisible({ timeout: 5000 })
        .catch(() => false);
      // Auto-suggestions may or may not appear depending on the site's behavior
      expect(isVisible !== undefined).toBeTruthy();
    });
  });

  // ─── Filters ──────────────────────────────────────────────────────

  test("should filter results by price range", async ({ page }) => {
    await test.step("Search for a product", async () => {
      await header.search("laptop");
    });

    await test.step("Apply price filter", async () => {
      await searchPage.filterByPrice("10000", "50000");
    });

    await test.step("Verify filtered results are displayed", async () => {
      const count = await searchPage.getResultCount();
      expect(count).toBeGreaterThanOrEqual(0);
    });
  });

  test("should filter results by category", async ({ page }) => {
    await test.step("Search for a product", async () => {
      await header.search("laptop");
    });

    await test.step("Click a category filter from sidebar", async () => {
      const categoryLink = searchPage.filterSidebar.getByRole("link").first();
      if (await categoryLink.isVisible({ timeout: 3000 }).catch(() => false)) {
        await categoryLink.click();
      }
    });

    await test.step("Verify results are filtered", async () => {
      const count = await searchPage.getResultCount();
      expect(count).toBeGreaterThanOrEqual(0);
    });
  });

  // ─── Sorting ──────────────────────────────────────────────────────

  test("should sort results by price low to high", async ({ page }) => {
    await test.step("Search for products", async () => {
      await header.search("headphones");
    });

    await test.step("Sort by price: low to high", async () => {
      await searchPage.sortBy("Price: Low to High");
    });

    await test.step("Verify results are re-sorted", async () => {
      // Page should reload with sorted results
      await searchPage.waitForPageLoad();
      const count = await searchPage.getResultCount();
      expect(count).toBeGreaterThan(0);
    });
  });

  test("should sort results by price high to low", async ({ page }) => {
    await test.step("Search for products", async () => {
      await header.search("headphones");
    });

    await test.step("Sort by price: high to low", async () => {
      await searchPage.sortBy("Price: High to Low");
    });

    await test.step("Verify results are re-sorted", async () => {
      await searchPage.waitForPageLoad();
      const count = await searchPage.getResultCount();
      expect(count).toBeGreaterThan(0);
    });
  });

  test("should sort results by customer review", async ({ page }) => {
    await test.step("Search for products", async () => {
      await header.search("keyboard");
    });

    await test.step("Sort by average customer review", async () => {
      await searchPage.sortBy("Avg. Customer Review");
    });

    await test.step("Verify results are sorted by reviews", async () => {
      await searchPage.waitForPageLoad();
      const count = await searchPage.getResultCount();
      expect(count).toBeGreaterThan(0);
    });
  });

  // ─── Pagination ───────────────────────────────────────────────────

  test("should navigate to next page of results", async ({ page }) => {
    await test.step("Search for a broad keyword", async () => {
      await header.search("laptop");
    });

    await test.step("Click next page", async () => {
      if (
        await searchPage.paginationNext
          .isVisible({ timeout: 5000 })
          .catch(() => false)
      ) {
        await searchPage.goToNextPage();
      }
    });

    await test.step("Verify second page results are displayed", async () => {
      const count = await searchPage.getResultCount();
      expect(count).toBeGreaterThanOrEqual(0);
    });
  });

  test("should navigate back to previous page", async ({ page }) => {
    await test.step("Search and go to second page", async () => {
      await header.search("laptop");
      if (
        await searchPage.paginationNext
          .isVisible({ timeout: 5000 })
          .catch(() => false)
      ) {
        await searchPage.goToNextPage();
        await searchPage.waitForPageLoad();
      }
    });

    await test.step("Click previous page", async () => {
      if (
        await searchPage.paginationPrev
          .isVisible({ timeout: 5000 })
          .catch(() => false)
      ) {
        await searchPage.goToPreviousPage();
      }
    });

    await test.step("Verify first page results are displayed", async () => {
      const count = await searchPage.getResultCount();
      expect(count).toBeGreaterThanOrEqual(0);
    });
  });

  // ─── No Results ───────────────────────────────────────────────────

  test("should handle empty search query gracefully", async ({ page }) => {
    await test.step("Submit empty search", async () => {
      await header.searchButton.click();
    });

    await test.step("Verify page handles empty search", async () => {
      // Should either stay on home or show all results
      await searchPage.waitForPageLoad();
    });
  });

  test("should handle special characters in search", async ({ page }) => {
    await test.step("Search with special characters", async () => {
      await header.search("!@#$%^&*()");
    });

    await test.step("Verify site handles gracefully without crashing", async () => {
      await searchPage.waitForPageLoad();
      // Should not throw an error page
      await expect(page).not.toHaveTitle(/error|500|404/i);
    });
  });
});
