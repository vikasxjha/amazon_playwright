# Playwright E2E Testing Framework

Enterprise-grade, FAANG-level end-to-end testing framework built with **Playwright** and **TypeScript** for an Amazon-like e-commerce application. Follows SOLID principles, Page Object Model pattern, and supports cross-browser, multi-environment, tag-based test execution.

---

## Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| Playwright | ^1.58.2 | Browser automation & test runner |
| TypeScript | ^5.7.0 | Type-safe test authoring |
| axe-core/playwright | ^4.10.0 | Accessibility testing (WCAG 2.1) |
| dotenv | ^16.4.7 | Environment configuration |
| GitHub Actions | — | CI/CD pipeline |

---

## Project Structure

```
playwright-framework/
├── config/                         # Environment configuration loader
│   └── env.config.ts               # Loads .env files per environment
├── constants/                      # Application-wide constants
│   └── app.constants.ts            # Routes, tags, timeouts, thresholds
├── fixtures/                       # Extended Playwright fixtures
│   └── base.fixture.ts             # authenticatedPage, guestPage, adminPage, apiClient
├── pages/                          # Page Object Models (POM)
│   ├── base.page.ts                # Abstract base page — shared helpers
│   ├── home.page.ts                # Home / landing page
│   ├── login.page.ts               # Login page
│   ├── registration.page.ts        # Registration page
│   ├── search-results.page.ts      # Search results listing
│   ├── product.page.ts             # Product detail page
│   ├── cart.page.ts                # Shopping cart
│   ├── checkout.page.ts            # Checkout flow
│   ├── payment.page.ts             # Payment page
│   ├── orders.page.ts              # Order history
│   ├── profile.page.ts             # User profile / account
│   └── components/
│       └── header.component.ts     # Header nav component (search, cart, account)
├── services/                       # API service layer
│   └── api.service.ts              # REST helpers (GET, POST, PUT, DELETE)
├── test-data/                      # Test data files
│   ├── users.ts                    # User personas (valid, admin, guest, locked)
│   ├── products.ts                 # Product, cart, address, payment data
│   └── index.ts
├── tests/                          # Test specifications
│   ├── auth/
│   │   ├── login.spec.ts           # Login scenarios
│   │   ├── registration.spec.ts    # Registration scenarios
│   │   └── forgot-password.spec.ts # Password recovery
│   ├── search/
│   │   └── search.spec.ts          # Search & autocomplete
│   ├── product/
│   │   └── product.spec.ts         # Product detail page tests
│   ├── cart/
│   │   └── cart.spec.ts            # Cart operations
│   ├── checkout/
│   │   └── checkout.spec.ts        # Checkout flow
│   ├── payments/
│   │   └── payment.spec.ts         # Payment methods
│   ├── orders/
│   │   └── orders.spec.ts          # Order history & tracking
│   ├── profile/
│   │   └── profile.spec.ts         # Profile management
│   ├── security/
│   │   └── security.spec.ts        # XSS, injection, auth security
│   ├── accessibility/
│   │   └── accessibility.spec.ts   # WCAG 2.1 / axe-core checks
│   ├── performance/
│   │   └── performance.spec.ts     # Page load, LCP, network metrics
│   └── e2e/
│       └── user-journeys.spec.ts   # Full end-to-end user flows
├── utils/                          # Utility helpers
│   ├── wait-helper.ts              # Smart waits (no hard waits)
│   ├── retry-helper.ts             # Retry with exponential backoff
│   └── data-generator.ts           # Random test data generators
├── validators/                     # Reusable assertion helpers
│   └── common.validator.ts         # validateElementText, validateUrl, etc.
├── .env                            # Base environment variables
├── .env.dev                        # Dev environment overrides
├── .env.qa                         # QA environment overrides
├── .env.staging                    # Staging environment overrides
├── .env.prod                       # Production environment overrides
├── playwright.config.ts            # Playwright configuration
├── tsconfig.json                   # TypeScript configuration
├── package.json                    # Dependencies & scripts
├── PROMPT_FOR_COPILOT.md           # AI copilot instructions
└── .github/workflows/
    └── playwright.yml              # CI/CD pipeline
```

---

## Getting Started

### Prerequisites

- **Node.js** >= 20.x
- **npm** >= 10.x

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd playwright-framework

# Install dependencies
npm install

# Install Playwright browsers
npx playwright install --with-deps
```

### Environment Setup

The framework supports four environments: `dev`, `qa`, `staging`, and `prod`. Configuration is loaded with this priority:

```
process.env  >  .env.<ENV>  >  .env
```

Set the target environment:

```bash
export ENV=qa
```

Or pass inline:

```bash
ENV=qa npm test
```

**Environment variables:**

| Variable | Default | Description |
|---|---|---|
| `ENV` | `dev` | Target environment |
| `BASE_URL` | `https://www.amazon.in` | Application base URL |
| `HEADLESS` | `true` | Run browsers headless |
| `BROWSER` | `chromium` | Default browser |
| `DEFAULT_TIMEOUT` | `30000` | Default action timeout (ms) |
| `EXPECT_TIMEOUT` | `10000` | Assertion timeout (ms) |
| `RETRY_COUNT` | `0` | Test retry count |
| `WORKERS` | `4` | Parallel worker count |

---

## Running Tests

### All Tests

```bash
npm test
```

### By Tag

| Command | Tag |
|---|---|
| `npm run test:smoke` | `@smoke` |
| `npm run test:sanity` | `@sanity` |
| `npm run test:regression` | `@regression` |
| `npm run test:e2e` | `@e2e` |
| `npm run test:security` | `@security` |
| `npm run test:accessibility` | `@accessibility` |
| `npm run test:performance` | `@performance` |

### By Browser

```bash
npm run test:chromium       # Chromium only
npm run test:firefox        # Firefox only
npm run test:webkit         # WebKit only
npm run test:mobile         # Mobile Chrome + Mobile Safari
```

### Debug & UI Modes

```bash
npm run test:headed         # Run with visible browser
npm run test:ui             # Playwright UI mode (interactive)
npm run test:debug          # Step-through debugger
```

### Combining Filters

```bash
# Smoke tests on Firefox
npx playwright test --grep @smoke --project=firefox

# Single test file
npx playwright test tests/auth/login.spec.ts

# Specific test by title
npx playwright test -g "should login with valid credentials"
```

---

## Test Reports

```bash
npm run report              # Open HTML report
npm run report:open         # Open from playwright-report/
```

Reports are generated automatically after each run in `playwright-report/`. Artifacts on failure include:

- **Screenshots** — captured on failure
- **Videos** — retained on first retry
- **Traces** — captured on first retry (viewable at [trace.playwright.dev](https://trace.playwright.dev))

---

## Architecture

### Page Object Model (POM)

Every page extends `BasePage`, which provides shared helpers for navigation, waiting, and element interaction. Locators use **role-based** and **test-id** selectors exclusively — no CSS/XPath selectors.

```
BasePage (abstract)
 ├── HomePage
 ├── LoginPage
 ├── RegistrationPage
 ├── SearchResultsPage
 ├── ProductPage
 ├── CartPage
 ├── CheckoutPage
 ├── PaymentPage
 ├── OrdersPage
 ├── ProfilePage
 └── Components
      └── HeaderComponent
```

### Custom Fixtures

Extended from Playwright's `test` object in `fixtures/base.fixture.ts`:

| Fixture | Description |
|---|---|
| `authenticatedPage` | Pre-logged-in browser page |
| `guestPage` | Clean incognito context |
| `adminPage` | Admin-credentialed page |
| `apiClient` | API service instance for backend calls |
| `testDataLoader` | Access to test data objects |

### Tagging Strategy

Tests are tagged for selective execution:

| Tag | Purpose | Example |
|---|---|---|
| `@smoke` | Critical path — runs on every PR | Login, Search, Add to Cart |
| `@sanity` | Core feature validation | Checkout, Payments |
| `@regression` | Full suite — nightly runs | All modules |
| `@e2e` | End-to-end user journeys | Guest browse → Purchase |
| `@security` | Security validations | XSS, SQL injection, CSRF |
| `@accessibility` | WCAG 2.1 compliance | axe-core scans |
| `@performance` | Performance budgets | Page load, LCP, network |

### Utilities

| Utility | Key Functions |
|---|---|
| `WaitHelper` | `waitForNetworkIdle`, `waitForElement`, `waitForUrlChange` — zero hard waits |
| `RetryHelper` | `retry()` with exponential backoff, `mockApiRoute()`, `interceptApiCalls()` |
| `DataGenerator` | `randomEmail()`, `randomPassword()`, `randomAddress()`, `randomPhone()` |
| `CommonValidator` | `validateElementText()`, `validateUrl()`, `validateTitle()`, `validateCount()` |

---

## Test Modules

| Module | File(s) | Coverage |
|---|---|---|
| **Authentication** | `auth/login.spec.ts`, `registration.spec.ts`, `forgot-password.spec.ts` | Login, registration, password recovery, error handling |
| **Search** | `search/search.spec.ts` | Keyword search, autocomplete, filters, no-results |
| **Product** | `product/product.spec.ts` | Product details, images, reviews, variants |
| **Cart** | `cart/cart.spec.ts` | Add/remove items, quantity update, price calc |
| **Checkout** | `checkout/checkout.spec.ts` | Address, delivery options, order summary |
| **Payments** | `payments/payment.spec.ts` | Credit card, UPI, net banking, COD |
| **Orders** | `orders/orders.spec.ts` | Order history, tracking, details, cancellation |
| **Profile** | `profile/profile.spec.ts` | Account info, addresses, password change |
| **Security** | `security/security.spec.ts` | XSS, SQL injection, CSRF tokens, session expiry |
| **Accessibility** | `accessibility/accessibility.spec.ts` | axe-core scans, keyboard nav, ARIA, color contrast |
| **Performance** | `performance/performance.spec.ts` | Page load budget, LCP, resource metrics |
| **E2E Journeys** | `e2e/user-journeys.spec.ts` | Full guest & registered user purchase flows |

---

## CI/CD Pipeline

GitHub Actions workflow (`.github/workflows/playwright.yml`) runs on:

- **Push** to `main`, `master`, or `develop`
- **Pull requests** targeting `main` or `master`
- **Manual dispatch** with browser and tag inputs

### Pipeline Jobs

1. **Test** — Parallel matrix across `chromium`, `firefox`, `webkit`
   - Installs dependencies and Playwright browsers
   - Runs tests with optional tag filtering
   - Uploads HTML reports (14-day retention) and test results (7-day retention)

2. **Merge Reports** — Combines per-browser reports into a single artifact

### Manual Trigger

Go to **Actions → Playwright E2E Tests → Run workflow** and select:
- **Browser**: `chromium` | `firefox` | `webkit` | `all`
- **Tag**: e.g., `@smoke`, `@regression`

---

## Browser Projects

Defined in `playwright.config.ts`:

| Project | Browser | Viewport |
|---|---|---|
| `chromium` | Chromium (Desktop) | 1280×720 |
| `firefox` | Firefox (Desktop) | 1280×720 |
| `webkit` | WebKit (Desktop) | 1280×720 |
| `mobile-chrome` | Pixel 5 emulation | Mobile |
| `mobile-safari` | iPhone 12 emulation | Mobile |

---

## Performance Thresholds

Defined in `constants/app.constants.ts`:

| Metric | Budget |
|---|---|
| Page Load | 3,000 ms |
| Search Latency | 2,000 ms |
| Add to Cart | 1,500 ms |
| Checkout | 5,000 ms |
| API Response | 1,000 ms |

---

## Writing New Tests

### 1. Create a Page Object

```typescript
// pages/my-feature.page.ts
import { BasePage } from "./base.page";

export class MyFeaturePage extends BasePage {
  readonly myButton = this.page.getByRole("button", { name: "Click me" });

  async clickMyButton(): Promise<void> {
    await this.myButton.click();
  }
}
```

### 2. Create a Test Spec

```typescript
// tests/my-feature/my-feature.spec.ts
import { test, expect } from "../../fixtures";
import { MyFeaturePage } from "../../pages/my-feature.page";
import { TAGS } from "../../constants";

test.describe("My Feature", () => {
  let myFeaturePage: MyFeaturePage;

  test.beforeEach(async ({ page }) => {
    myFeaturePage = new MyFeaturePage(page);
  });

  test("should do something @smoke", async () => {
    await myFeaturePage.clickMyButton();
    // assertions...
  });
});
```

### Conventions

- **Locators**: Use `getByRole()`, `getByTestId()`, `getByText()` — never raw CSS/XPath
- **Waits**: Use `WaitHelper` utilities — never `page.waitForTimeout()`
- **Tags**: Always tag tests with at least one tag (`@smoke`, `@regression`, etc.)
- **Data**: Use `DataGenerator` for dynamic test data, `test-data/` for static fixtures
- **Assertions**: Prefer `expect(locator)` auto-retrying assertions over manual checks

---

## License

ISC
