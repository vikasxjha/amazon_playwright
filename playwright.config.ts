import { defineConfig, devices } from "@playwright/test";
import { envConfig } from "./config/env.config";

/**
 * Playwright Configuration — Enterprise E2E Framework
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",

  /* Run tests in files in parallel */
  fullyParallel: true,

  /* Fail the build on CI if you accidentally left test.only in the source code */
  forbidOnly: !!process.env.CI,

  /* Retry on CI only */
  retries: process.env.CI ? envConfig.RETRY_COUNT || 2 : 0,

  /* Worker count */
  workers: process.env.CI ? 1 : envConfig.WORKERS || undefined,

  /* Reporter configuration */
  reporter: [
    ["html", { outputFolder: "playwright-report", open: "never" }],
    ["list"],
    ...(process.env.CI ? [["github" as const]] : []),
  ],

  /* Shared settings for all projects */
  use: {
    baseURL: envConfig.BASE_URL,
    headless: envConfig.HEADLESS,

    /* Viewport */
    viewport: { width: 1920, height: 1080 },

    /* Collect trace when retrying the failed test */
    trace: "on-first-retry",

    /* Screenshot on failure */
    screenshot: "only-on-failure",

    /* Video recording */
    video: "retain-on-failure",

    /* Timeouts */
    actionTimeout: envConfig.DEFAULT_TIMEOUT,
    navigationTimeout: envConfig.DEFAULT_TIMEOUT,

    /* Extra HTTP headers */
    extraHTTPHeaders: {
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    },
  },

  /* Global timeout for each test */
  timeout: envConfig.DEFAULT_TIMEOUT * 2,

  /* Expect timeout */
  expect: {
    timeout: envConfig.EXPECT_TIMEOUT,
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },

    /* Mobile viewports */
    {
      name: "mobile-chrome",
      use: { ...devices["Pixel 5"] },
    },
    {
      name: "mobile-safari",
      use: { ...devices["iPhone 12"] },
    },
  ],

  /* Output directory for test artifacts */
  outputDir: "test-results",
});
