/**
 * Application-wide constants
 */

/** URL paths for the application */
export const ROUTES = {
  HOME: "/",
  LOGIN: "/ap/signin",
  REGISTER: "/ap/register",
  SEARCH: "/s",
  CART: "/cart",
  CHECKOUT: "/checkout",
  ORDERS: "/gp/your-account/order-history",
  PROFILE: "/gp/css/homepage.html",
  WISHLIST: "/hz/wishlist",
  FORGOT_PASSWORD: "/ap/forgotpassword",
} as const;

/** Test tags for categorizing tests */
export const TAGS = {
  SMOKE: "@smoke",
  SANITY: "@sanity",
  REGRESSION: "@regression",
  E2E: "@e2e",
  SECURITY: "@security",
  ACCESSIBILITY: "@accessibility",
  PERFORMANCE: "@performance",
} as const;

/** Timeout values in milliseconds */
export const TIMEOUTS = {
  SHORT: 5_000,
  MEDIUM: 10_000,
  LONG: 30_000,
  EXTRA_LONG: 60_000,
  PAGE_LOAD: 15_000,
  API_RESPONSE: 10_000,
} as const;

/** Performance thresholds in milliseconds */
export const PERFORMANCE_THRESHOLDS = {
  PAGE_LOAD: 3_000,
  SEARCH_LATENCY: 2_000,
  ADD_TO_CART: 1_500,
  CHECKOUT: 5_000,
  API_RESPONSE: 1_000,
} as const;

/** Test data constants */
export const TEST_DATA = {
  VALID_PINCODE: "110001",
  INVALID_PINCODE: "000000",
  SEARCH_KEYWORD: "laptop",
  INVALID_SEARCH: "xyzabc123invalid",
  COUPON_VALID: "SAVE10",
  COUPON_INVALID: "INVALIDCOUPON",
} as const;
