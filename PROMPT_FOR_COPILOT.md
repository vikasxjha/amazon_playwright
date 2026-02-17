You are a Senior Staff SDET designing a production-grade Playwright + TypeScript automation framework for a large scale Amazon-like e-commerce web application.

Goal:
Create a scalable, maintainable, enterprise-level end-to-end testing framework that covers authentication, search, product browsing, cart, checkout, payments, order management, profile management, security validations, performance checks and accessibility validations.

The framework must follow industry standards used in FAANG-level companies.

---

## TECH STACK

Language: TypeScript
Framework: Playwright Test Runner
Architecture: Page Object Model + Service Layer + Fixtures
Design Pattern: SOLID principles
Execution: Parallel, Cross-Browser
Reporting: Allure + HTML + Trace Viewer
CI Ready: GitHub Actions compatible

---

## PROJECT STRUCTURE

Create the following structure:

tests/
auth/
search/
product/
cart/
checkout/
payments/
orders/
profile/
security/
accessibility/
performance/
e2e/

pages/
components/
fixtures/
utils/
test-data/
config/
constants/
api/
services/
validators/
reporting/

---

## FRAMEWORK REQUIREMENTS

1. Configuration
   Create environment based configs:
   dev, qa, staging, prod

Use .env files
BaseURL configurable
Browser configurable
Headless configurable

---

2. Fixtures
   Create custom fixtures for:
   authenticated user
   guest user
   admin user
   api client
   test data loader

---

3. Authentication Module Tests
   Cover:
   registration
   login success/failure
   forgot password
   reset password
   session timeout
   multiple login attempts lock
   OTP flow

---

4. Search Module Tests
   Cover:
   keyword search
   partial search
   invalid search
   auto suggestions
   filters
   sorting
   pagination
   no result handling

---

5. Product Module Tests
   Cover:
   product details
   image gallery
   variant selection
   price change on variant
   reviews
   ratings
   delivery pincode validation

---

6. Cart Module Tests
   Cover:
   add to cart
   update quantity
   remove item
   price recalculation
   coupon apply/remove
   out of stock handling
   cart persistence after login/logout

---

7. Checkout Module Tests
   Cover:
   address add/edit/delete
   delivery availability
   order summary calculation
   tax calculation
   shipping charges

---

8. Payment Module Tests
   Simulate:
   card success/failure
   UPI success/failure
   wallet
   COD
   payment timeout
   duplicate payment prevention
   refresh/back during payment

Use mocked payment APIs when needed.

---

9. Order Module Tests
   Cover:
   order creation
   cancel order
   return order
   replace order
   refund tracking
   invoice download

---

10. Profile Module Tests
    profile update
    email/phone change
    address management
    delete account

---

11. Security Tests
    Implement tests for:
    XSS injection
    SQL injection
    invalid token usage
    session hijacking attempt
    unauthorized API access

---

12. Accessibility Tests
    Integrate axe-core
    Validate WCAG rules
    Keyboard navigation
    ARIA labels

---

13. Performance Checks
    Measure:
    page load timing
    search latency
    add to cart latency

Fail test if threshold exceeded

---

14. E2E Scenarios
    Create complete user journeys:

Guest purchase using COD
User login purchase using card
User purchase using UPI
Cancel order after purchase
Return order after delivery

---

15. Reporting
    Integrate:
    Allure reports
    Screenshots on failure
    Video recording
    Trace capture
    Network logs

---

16. Tagging Strategy
    Implement tags:
    @smoke
    @sanity
    @regression
    @e2e
    @security
    @accessibility
    @performance

Allow execution using grep tags.

---

17. Utilities
    Create helpers for:
    wait handling (no hard waits)
    retry wrapper
    date generator
    random user generator
    test data faker
    API interception
    network mocking

---

18. CI/CD
    Provide GitHub Actions workflow:
    parallel execution
    artifacts upload
    report publish

---

## IMPORTANT RULES

Never use hard waits
Always use locators with role/testid
Reusable components only
Maximum abstraction
Minimal duplication
Readable logs

Generate complete working code with comments.
Write production quality code only.

Start by generating the playwright.config.ts, environment config loader, and base test fixture setup.
