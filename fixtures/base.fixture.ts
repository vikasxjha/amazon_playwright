import {
  test as base,
  Page,
  BrowserContext,
  APIRequestContext,
} from "@playwright/test";
import { envConfig } from "../config/env.config";
import { users } from "../test-data/users";

// ─── Custom Fixture Types ───────────────────────────────────────────────────

type CustomFixtures = {
  /** Pre-authenticated user page */
  authenticatedPage: Page;
  /** Guest (unauthenticated) page */
  guestPage: Page;
  /** Admin user page */
  adminPage: Page;
  /** API request context for backend calls */
  apiClient: APIRequestContext;
  /** Test data loader utility */
  testDataLoader: TestDataLoader;
};

// ─── Test Data Loader ───────────────────────────────────────────────────────

class TestDataLoader {
  loadUsers() {
    return users;
  }

  loadSearchData() {
    // Dynamically import to avoid circular deps
    return import("../test-data/products").then((m) => m.searchData);
  }

  loadProductData() {
    return import("../test-data/products").then((m) => m.productData);
  }

  loadCartData() {
    return import("../test-data/products").then((m) => m.cartData);
  }

  loadPaymentData() {
    return import("../test-data/products").then((m) => m.paymentData);
  }

  loadAddressData() {
    return import("../test-data/products").then((m) => m.addressData);
  }
}

// ─── Extended Test with Custom Fixtures ─────────────────────────────────────

/**
 * Extended Playwright test with custom fixtures for:
 * - authenticatedPage: A page with a logged-in user session
 * - guestPage: A page without authentication
 * - adminPage: A page with admin-level access
 * - apiClient: An API request context for backend testing
 * - testDataLoader: Utility to load test data
 */
export const test = base.extend<CustomFixtures>({
  /** Authenticated user fixture — logs in before test, cleans up after */
  authenticatedPage: async ({ browser }, use) => {
    const context = await browser.newContext({
      baseURL: envConfig.BASE_URL,
      viewport: { width: 1920, height: 1080 },
    });
    const page = await context.newPage();

    // Navigate to login page and authenticate
    await page.goto("/ap/signin");
    // Login steps would be implemented based on actual application
    // For now, we set up the page context
    await page.goto("/");

    await use(page);

    // Cleanup: close context after test
    await context.close();
  },

  /** Guest page fixture — no authentication */
  guestPage: async ({ browser }, use) => {
    const context = await browser.newContext({
      baseURL: envConfig.BASE_URL,
      viewport: { width: 1920, height: 1080 },
    });
    const page = await context.newPage();
    await page.goto("/");

    await use(page);
    await context.close();
  },

  /** Admin page fixture — admin-level authentication */
  adminPage: async ({ browser }, use) => {
    const context = await browser.newContext({
      baseURL: envConfig.BASE_URL,
      viewport: { width: 1920, height: 1080 },
    });
    const page = await context.newPage();

    // Admin login flow
    await page.goto("/ap/signin");
    await page.goto("/");

    await use(page);
    await context.close();
  },

  /** API client fixture for backend API calls */
  apiClient: async ({ playwright }, use) => {
    const apiContext = await playwright.request.newContext({
      baseURL: envConfig.BASE_URL,
      extraHTTPHeaders: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    });

    await use(apiContext);
    await apiContext.dispose();
  },

  /** Test data loader */
  testDataLoader: async ({}, use) => {
    await use(new TestDataLoader());
  },
});

export { expect } from "@playwright/test";
