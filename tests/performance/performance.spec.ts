import { test, expect } from "../../fixtures/base.fixture";
import { TAGS, PERFORMANCE_THRESHOLDS } from "../../constants/app.constants";
import { envConfig } from "../../config/env.config";

/**
 * Performance Tests
 * Covers: page load timing, search latency, add-to-cart latency
 * Fails test if performance thresholds are exceeded.
 */
test.describe("Performance Tests", { tag: [TAGS.PERFORMANCE] }, () => {
  // ─── Page Load Timing ─────────────────────────────────────────────

  test("should load home page within threshold", async ({ page }) => {
    await test.step("Measure home page load time", async () => {
      const startTime = Date.now();
      await page.goto(envConfig.BASE_URL, { waitUntil: "domcontentloaded" });
      const loadTime = Date.now() - startTime;

      console.log(`[Performance] Home page load time: ${loadTime}ms`);
      console.log(
        `[Performance] Threshold: ${PERFORMANCE_THRESHOLDS.PAGE_LOAD}ms`,
      );

      expect(
        loadTime,
        `Home page load time ${loadTime}ms exceeded threshold ${PERFORMANCE_THRESHOLDS.PAGE_LOAD}ms`,
      ).toBeLessThanOrEqual(PERFORMANCE_THRESHOLDS.PAGE_LOAD);
    });
  });

  test("should load login page within threshold", async ({ page }) => {
    await test.step("Measure login page load time", async () => {
      const startTime = Date.now();
      await page.goto(`${envConfig.BASE_URL}/ap/signin`, {
        waitUntil: "domcontentloaded",
      });
      const loadTime = Date.now() - startTime;

      console.log(`[Performance] Login page load time: ${loadTime}ms`);
      expect(
        loadTime,
        `Login page load time ${loadTime}ms exceeded threshold`,
      ).toBeLessThanOrEqual(PERFORMANCE_THRESHOLDS.PAGE_LOAD);
    });
  });

  test("should measure Navigation Timing API metrics", async ({ page }) => {
    await test.step("Collect browser performance metrics", async () => {
      await page.goto(envConfig.BASE_URL, { waitUntil: "load" });

      const performanceMetrics = await page.evaluate(() => {
        const nav = performance.getEntriesByType(
          "navigation",
        )[0] as PerformanceNavigationTiming;
        return {
          dnsLookup: nav.domainLookupEnd - nav.domainLookupStart,
          tcpConnection: nav.connectEnd - nav.connectStart,
          ttfb: nav.responseStart - nav.requestStart,
          contentDownload: nav.responseEnd - nav.responseStart,
          domInteractive: nav.domInteractive - nav.navigationStart,
          domComplete: nav.domComplete - nav.navigationStart,
          loadComplete: nav.loadEventEnd - nav.navigationStart,
        };
      });

      console.log("[Performance] Navigation Timing Metrics:");
      console.log(`  DNS Lookup: ${performanceMetrics.dnsLookup.toFixed(2)}ms`);
      console.log(
        `  TCP Connection: ${performanceMetrics.tcpConnection.toFixed(2)}ms`,
      );
      console.log(`  TTFB: ${performanceMetrics.ttfb.toFixed(2)}ms`);
      console.log(
        `  Content Download: ${performanceMetrics.contentDownload.toFixed(2)}ms`,
      );
      console.log(
        `  DOM Interactive: ${performanceMetrics.domInteractive.toFixed(2)}ms`,
      );
      console.log(
        `  DOM Complete: ${performanceMetrics.domComplete.toFixed(2)}ms`,
      );
      console.log(
        `  Full Load: ${performanceMetrics.loadComplete.toFixed(2)}ms`,
      );

      // Validate key metrics
      expect(performanceMetrics.ttfb).toBeLessThanOrEqual(2000);
      expect(performanceMetrics.domInteractive).toBeLessThanOrEqual(5000);
    });
  });

  // ─── Search Latency ───────────────────────────────────────────────

  test("should complete search within threshold", async ({ page }) => {
    await test.step("Navigate to home page", async () => {
      await page.goto(envConfig.BASE_URL);
      await page.waitForLoadState("domcontentloaded");
    });

    await test.step("Measure search latency", async () => {
      const searchInput = page.getByRole("textbox", { name: /search/i });
      await searchInput.fill("laptop");

      const startTime = Date.now();
      await page.getByRole("button", { name: /search/i }).click();
      await page.waitForLoadState("domcontentloaded");
      const searchTime = Date.now() - startTime;

      console.log(`[Performance] Search latency: ${searchTime}ms`);
      console.log(
        `[Performance] Threshold: ${PERFORMANCE_THRESHOLDS.SEARCH_LATENCY}ms`,
      );

      expect(
        searchTime,
        `Search latency ${searchTime}ms exceeded threshold ${PERFORMANCE_THRESHOLDS.SEARCH_LATENCY}ms`,
      ).toBeLessThanOrEqual(PERFORMANCE_THRESHOLDS.SEARCH_LATENCY);
    });
  });

  // ─── Add to Cart Latency ──────────────────────────────────────────

  test("should add to cart within threshold", async ({ page }) => {
    await test.step("Navigate to a product page", async () => {
      await page.goto(envConfig.BASE_URL);
      await page.getByRole("textbox", { name: /search/i }).fill("headphones");
      await page.getByRole("button", { name: /search/i }).click();
      await page.waitForLoadState("domcontentloaded");

      // Click first result
      const results = page.locator("[data-component-type='s-search-result']");
      const count = await results.count();
      if (count > 0) {
        await results.first().click();
        await page.waitForLoadState("domcontentloaded");
      }
    });

    await test.step("Measure add-to-cart latency", async () => {
      const addToCartBtn = page.getByRole("button", { name: /add to cart/i });
      const btnVisible = await addToCartBtn
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (btnVisible) {
        const startTime = Date.now();
        await addToCartBtn.click();
        await page.waitForLoadState("domcontentloaded");
        const addToCartTime = Date.now() - startTime;

        console.log(`[Performance] Add to cart latency: ${addToCartTime}ms`);
        console.log(
          `[Performance] Threshold: ${PERFORMANCE_THRESHOLDS.ADD_TO_CART}ms`,
        );

        expect(
          addToCartTime,
          `Add to cart latency ${addToCartTime}ms exceeded threshold`,
        ).toBeLessThanOrEqual(PERFORMANCE_THRESHOLDS.ADD_TO_CART);
      }
    });
  });

  // ─── Largest Contentful Paint (LCP) ───────────────────────────────

  test("should have acceptable LCP", async ({ page }) => {
    await test.step("Measure LCP via Performance Observer", async () => {
      // Set up LCP observer before navigation
      await page.goto("about:blank");

      const lcpPromise = page.evaluate(() => {
        return new Promise<number>((resolve) => {
          new PerformanceObserver((list) => {
            const entries = list.getEntries();
            const lastEntry = entries[entries.length - 1];
            resolve(lastEntry.startTime);
          }).observe({ type: "largest-contentful-paint", buffered: true });

          // Timeout fallback
          setTimeout(() => resolve(-1), 10_000);
        });
      });

      await page.goto(envConfig.BASE_URL, { waitUntil: "load" });
      const lcp = await lcpPromise;

      if (lcp > 0) {
        console.log(`[Performance] LCP: ${lcp.toFixed(2)}ms`);
        // Good LCP is under 2500ms per Web Vitals
        expect(lcp).toBeLessThanOrEqual(4000);
      }
    });
  });

  // ─── Network Request Count ────────────────────────────────────────

  test("should not make excessive network requests on home page", async ({
    page,
  }) => {
    await test.step("Count network requests during page load", async () => {
      const requests: string[] = [];

      page.on("request", (request) => {
        requests.push(request.url());
      });

      await page.goto(envConfig.BASE_URL, { waitUntil: "load" });

      console.log(`[Performance] Total network requests: ${requests.length}`);

      // A reasonable threshold for requests (may need adjustment per site)
      expect(requests.length).toBeLessThanOrEqual(200);
    });
  });

  // ─── Page Size ────────────────────────────────────────────────────

  test("should not have excessively large page size", async ({ page }) => {
    await test.step("Measure total page transfer size", async () => {
      let totalBytes = 0;

      page.on("response", async (response) => {
        try {
          const body = await response.body();
          totalBytes += body.length;
        } catch {
          // Ignore responses that can't be read
        }
      });

      await page.goto(envConfig.BASE_URL, { waitUntil: "load" });

      const totalMB = (totalBytes / (1024 * 1024)).toFixed(2);
      console.log(`[Performance] Total page size: ${totalMB} MB`);

      // Page should be under 10MB total
      expect(totalBytes).toBeLessThanOrEqual(10 * 1024 * 1024);
    });
  });
});
