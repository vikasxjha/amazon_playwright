import { Page, Locator } from "@playwright/test";

/**
 * Base Page Object — all page objects extend this.
 * Contains common actions shared across all pages.
 */
export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /** Navigate to a specific path */
  async navigateTo(path: string): Promise<void> {
    await this.page.goto(path);
  }

  /** Get the current page title */
  async getTitle(): Promise<string> {
    return this.page.title();
  }

  /** Get the current URL */
  getCurrentUrl(): string {
    return this.page.url();
  }

  /** Take a screenshot for debugging */
  async takeScreenshot(name: string): Promise<Buffer> {
    return this.page.screenshot({
      path: `test-results/screenshots/${name}.png`,
      fullPage: true,
    });
  }

  /** Scroll to bottom of the page */
  async scrollToBottom(): Promise<void> {
    await this.page.evaluate(() =>
      window.scrollTo(0, document.body.scrollHeight),
    );
  }

  /** Scroll to a specific element */
  async scrollToElement(locator: Locator): Promise<void> {
    await locator.scrollIntoViewIfNeeded();
  }

  /** Wait for page to fully load */
  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState("networkidle");
  }

  /** Accept or dismiss any alert/dialog */
  setupDialogHandler(accept = true): void {
    this.page.on("dialog", async (dialog) => {
      if (accept) {
        await dialog.accept();
      } else {
        await dialog.dismiss();
      }
    });
  }
}
