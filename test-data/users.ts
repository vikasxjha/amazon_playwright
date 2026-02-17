/**
 * Test data for user accounts across different roles.
 */
export const users = {
  validUser: {
    email: "testuser@example.com",
    password: "Test@1234",
    name: "Test User",
    phone: "9876543210",
  },
  adminUser: {
    email: "admin@example.com",
    password: "Admin@1234",
    name: "Admin User",
    phone: "9876543211",
  },
  guestUser: {
    email: "",
    password: "",
    name: "Guest",
    phone: "",
  },
  invalidUser: {
    email: "invalid@example.com",
    password: "wrongpassword",
    name: "Invalid User",
    phone: "0000000000",
  },
  lockedUser: {
    email: "locked@example.com",
    password: "Locked@1234",
    name: "Locked User",
    phone: "9876543212",
  },
};

export const registrationData = {
  newUser: {
    name: "New Test User",
    email: `newuser_${Date.now()}@example.com`,
    password: "NewUser@1234",
    phone: "9876543213",
  },
  existingUser: {
    name: "Existing User",
    email: "existing@example.com",
    password: "Existing@1234",
    phone: "9876543214",
  },
};
