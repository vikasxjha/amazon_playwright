import { Page } from "@playwright/test";

/**
 * Wait utility — NO hard waits allowed.
 * Uses Playwright's auto-waiting and custom conditions.
 */
export class WaitHelper {
  constructor(private page: Page) {}

  /** Wait for network to be idle */
  async waitForNetworkIdle(timeout = 10_000): Promise<void> {
    await this.page.waitForLoadState("networkidle", { timeout });
  }

  /** Wait for DOM content to fully load */
  async waitForDomContentLoaded(timeout = 15_000): Promise<void> {
    await this.page.waitForLoadState("domcontentloaded", { timeout });
  }

  /** Wait for a specific URL pattern */
  async waitForUrl(
    urlPattern: string | RegExp,
    timeout = 15_000,
  ): Promise<void> {
    await this.page.waitForURL(urlPattern, { timeout });
  }

  /** Wait for an element to be attached to DOM and visible */
  async waitForElementVisible(
    selector: string,
    timeout = 10_000,
  ): Promise<void> {
    await this.page.locator(selector).waitFor({ state: "visible", timeout });
  }

  /** Wait for an element to be detached from DOM */
  async waitForElementDetached(
    selector: string,
    timeout = 10_000,
  ): Promise<void> {
    await this.page.locator(selector).waitFor({ state: "detached", timeout });
  }

  /** Wait for API response matching URL pattern */
  async waitForApiResponse(urlPattern: string | RegExp, timeout = 10_000) {
    return this.page.waitForResponse(
      (response) =>
        (typeof urlPattern === "string"
          ? response.url().includes(urlPattern)
          : urlPattern.test(response.url())) && response.status() === 200,
      { timeout },
    );
  }
}
