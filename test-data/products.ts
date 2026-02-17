/**
 * Test data for products, search, and cart operations.
 */
export const searchData = {
  validKeywords: ["laptop", "iphone", "headphones", "keyboard", "monitor"],
  partialKeywords: ["lapt", "ipho", "head"],
  invalidKeywords: ["xyzabc123invalid", "!@#$%^&*", ""],
  filterCategories: ["Electronics", "Computers", "Accessories"],
  sortOptions: [
    "Price: Low to High",
    "Price: High to Low",
    "Avg. Customer Review",
    "Newest Arrivals",
  ],
};

export const productData = {
  sampleProduct: {
    name: "Sample Laptop",
    category: "Electronics",
    price: 49999,
    variants: ["8GB RAM", "16GB RAM", "32GB RAM"],
  },
  outOfStockProduct: {
    name: "Discontinued Item",
    category: "Electronics",
    price: 0,
  },
};

export const cartData = {
  validCoupon: "SAVE10",
  invalidCoupon: "INVALIDCOUPON",
  expiredCoupon: "EXPIRED2024",
  maxQuantity: 10,
  minQuantity: 1,
};

export const addressData = {
  validAddress: {
    fullName: "Test User",
    phone: "9876543210",
    pincode: "110001",
    street: "123, MG Road",
    city: "New Delhi",
    state: "Delhi",
    country: "India",
    isDefault: true,
  },
  secondAddress: {
    fullName: "Test User",
    phone: "9876543210",
    pincode: "560001",
    street: "456, Brigade Road",
    city: "Bangalore",
    state: "Karnataka",
    country: "India",
    isDefault: false,
  },
  invalidAddress: {
    fullName: "",
    phone: "000",
    pincode: "000000",
    street: "",
    city: "",
    state: "",
    country: "",
    isDefault: false,
  },
};

export const paymentData = {
  validCard: {
    number: "4111111111111111",
    expiry: "12/28",
    cvv: "123",
    name: "Test User",
  },
  invalidCard: {
    number: "0000000000000000",
    expiry: "01/20",
    cvv: "000",
    name: "Invalid",
  },
  validUPI: "testuser@upi",
  invalidUPI: "invalid-upi",
  wallet: {
    provider: "Amazon Pay",
    balance: 5000,
  },
};
