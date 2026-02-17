/**
 * Random data generators for test data.
 * Avoids external dependencies — uses native crypto/random.
 */

/** Generate a random string of specified length */
export function randomString(length = 8): string {
  const chars = "abcdefghijklmnopqrstuvwxyz";
  return Array.from(
    { length },
    () => chars[Math.floor(Math.random() * chars.length)],
  ).join("");
}

/** Generate a random email address */
export function randomEmail(domain = "testmail.com"): string {
  return `test_${randomString(8)}_${Date.now()}@${domain}`;
}

/** Generate a random phone number (Indian format) */
export function randomPhoneNumber(): string {
  const prefix = ["6", "7", "8", "9"][Math.floor(Math.random() * 4)];
  const rest = Array.from({ length: 9 }, () =>
    Math.floor(Math.random() * 10),
  ).join("");
  return `${prefix}${rest}`;
}

/** Generate a random full name */
export function randomFullName(): string {
  const firstNames = [
    "Amit",
    "Priya",
    "Rahul",
    "Sneha",
    "Vikas",
    "Neha",
    "Rohan",
    "Pooja",
  ];
  const lastNames = [
    "Sharma",
    "Patel",
    "Kumar",
    "Singh",
    "Gupta",
    "Joshi",
    "Verma",
    "Reddy",
  ];
  const first = firstNames[Math.floor(Math.random() * firstNames.length)];
  const last = lastNames[Math.floor(Math.random() * lastNames.length)];
  return `${first} ${last}`;
}

/** Generate a random password meeting complexity requirements */
export function randomPassword(length = 12): string {
  const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const lower = "abcdefghijklmnopqrstuvwxyz";
  const digits = "0123456789";
  const special = "!@#$%^&*";
  const all = upper + lower + digits + special;

  // Ensure at least one of each type
  let password =
    upper[Math.floor(Math.random() * upper.length)] +
    lower[Math.floor(Math.random() * lower.length)] +
    digits[Math.floor(Math.random() * digits.length)] +
    special[Math.floor(Math.random() * special.length)];

  for (let i = password.length; i < length; i++) {
    password += all[Math.floor(Math.random() * all.length)];
  }

  // Shuffle the password
  return password
    .split("")
    .sort(() => Math.random() - 0.5)
    .join("");
}

/** Generate a random address */
export function randomAddress() {
  const streets = [
    "MG Road",
    "Brigade Road",
    "Park Street",
    "Connaught Place",
    "Nehru Place",
  ];
  const cities = ["Delhi", "Mumbai", "Bangalore", "Chennai", "Kolkata"];
  const states = [
    "Delhi",
    "Maharashtra",
    "Karnataka",
    "Tamil Nadu",
    "West Bengal",
  ];
  const pincodes = ["110001", "400001", "560001", "600001", "700001"];

  const index = Math.floor(Math.random() * streets.length);
  return {
    street: `${Math.floor(Math.random() * 999) + 1}, ${streets[index]}`,
    city: cities[index],
    state: states[index],
    pincode: pincodes[index],
    country: "India",
  };
}

/** Generate a future date string (YYYY-MM-DD) */
export function futureDate(daysFromNow = 30): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString().split("T")[0];
}

/** Generate a past date string (YYYY-MM-DD) */
export function pastDate(daysAgo = 30): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().split("T")[0];
}
