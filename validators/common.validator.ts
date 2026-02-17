import { expect, Locator, Page } from "@playwright/test";

/**
 * Reusable validators for common assertion patterns.
 */

/** Validate that an element is visible and contains expected text */
export async function validateElementText(
  locator: Locator,
  expectedText: string | RegExp,
): Promise<void> {
  await expect(locator).toBeVisible();
  await expect(locator).toContainText(expectedText);
}

/** Validate a page URL matches expected pattern */
export async function validateUrl(
  page: Page,
  expectedPattern: string | RegExp,
): Promise<void> {
  if (typeof expectedPattern === "string") {
    await expect(page).toHaveURL(new RegExp(expectedPattern));
  } else {
    await expect(page).toHaveURL(expectedPattern);
  }
}

/** Validate page title matches expected pattern */
export async function validateTitle(
  page: Page,
  expectedPattern: string | RegExp,
): Promise<void> {
  await expect(page).toHaveTitle(expectedPattern);
}

/** Validate that a list has the expected count of items */
export async function validateListCount(
  locator: Locator,
  expectedCount: number,
): Promise<void> {
  await expect(locator).toHaveCount(expectedCount);
}

/** Validate that an input field has the expected value */
export async function validateInputValue(
  locator: Locator,
  expectedValue: string,
): Promise<void> {
  await expect(locator).toHaveValue(expectedValue);
}

/** Validate that no console errors occurred on the page */
export async function validateNoConsoleErrors(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      errors.push(msg.text());
    }
  });
  return errors;
}

/** Validate API response status code */
export function validateStatusCode(
  actualStatus: number,
  expectedStatus: number | number[],
): void {
  if (Array.isArray(expectedStatus)) {
    expect(expectedStatus).toContain(actualStatus);
  } else {
    expect(actualStatus).toBe(expectedStatus);
  }
}
