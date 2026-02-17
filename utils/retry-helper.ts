import { Page, APIRequestContext } from "@playwright/test";

/**
 * Retry wrapper for flaky operations.
 * Retries the operation up to maxRetries times with exponential backoff.
 */
export async function retry<T>(
  fn: () => Promise<T>,
  options: { maxRetries?: number; delayMs?: number; description?: string } = {},
): Promise<T> {
  const { maxRetries = 3, delayMs = 1000, description = "operation" } = options;
  let lastError: Error | undefined;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      console.warn(
        `[Retry] ${description} failed (attempt ${attempt}/${maxRetries}): ${lastError.message}`,
      );
      if (attempt < maxRetries) {
        const backoff = delayMs * Math.pow(2, attempt - 1);
        await new Promise((resolve) => setTimeout(resolve, backoff));
      }
    }
  }

  throw new Error(
    `[Retry] ${description} failed after ${maxRetries} attempts: ${lastError?.message}`,
  );
}

/**
 * Mock a network request by intercepting the route.
 */
export async function mockApiRoute(
  page: Page,
  urlPattern: string | RegExp,
  responseBody: unknown,
  statusCode = 200,
): Promise<void> {
  await page.route(urlPattern, async (route) => {
    await route.fulfill({
      status: statusCode,
      contentType: "application/json",
      body: JSON.stringify(responseBody),
    });
  });
}

/**
 * Intercept and log all API requests matching a pattern.
 */
export async function interceptApiCalls(
  page: Page,
  urlPattern: string | RegExp,
): Promise<{ url: string; method: string; status: number }[]> {
  const calls: { url: string; method: string; status: number }[] = [];

  page.on("response", (response) => {
    const matches =
      typeof urlPattern === "string"
        ? response.url().includes(urlPattern)
        : urlPattern.test(response.url());
    if (matches) {
      calls.push({
        url: response.url(),
        method: response.request().method(),
        status: response.status(),
      });
    }
  });

  return calls;
}
