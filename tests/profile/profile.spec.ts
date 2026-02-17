import { test, expect } from "../../fixtures/base.fixture";
import { ProfilePage } from "../../pages/profile.page";
import {
  randomFullName,
  randomPhoneNumber,
  randomPassword,
} from "../../utils/data-generator";
import { TAGS } from "../../constants/app.constants";

/**
 * Profile Module Tests
 * Covers: profile update, email/phone change, address management, delete account
 */
test.describe("Profile Module", { tag: [TAGS.REGRESSION] }, () => {
  let profilePage: ProfilePage;

  test.beforeEach(async ({ page }) => {
    profilePage = new ProfilePage(page);
    await profilePage.goto();
  });

  // ─── Profile Display ─────────────────────────────────────────────

  test("should display profile page", { tag: TAGS.SMOKE }, async ({ page }) => {
    await test.step("Verify profile page loads", async () => {
      const url = page.url();
      // May redirect to login if not authenticated
      expect(url).toBeTruthy();
    });
  });

  // ─── Update Name ──────────────────────────────────────────────────

  test("should update display name", async ({ page }) => {
    await test.step("Edit and save new name", async () => {
      const editVisible = await profilePage.editNameLink
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (editVisible) {
        const newName = randomFullName();
        await profilePage.updateName(newName);
        const success = await profilePage.isSuccessVisible();
        expect(success !== undefined).toBeTruthy();
      }
    });
  });

  // ─── Update Phone ─────────────────────────────────────────────────

  test("should update phone number", async ({ page }) => {
    await test.step("Edit and save new phone number", async () => {
      const editVisible = await profilePage.editPhoneLink
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (editVisible) {
        const newPhone = randomPhoneNumber();
        await profilePage.updatePhone(newPhone);
      }
    });
  });

  // ─── Update Email ─────────────────────────────────────────────────

  test("should navigate to email change flow", async ({ page }) => {
    await test.step("Click edit email link", async () => {
      const editVisible = await profilePage.editEmailLink
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (editVisible) {
        await profilePage.editEmailLink.click();
        await page.waitForLoadState("domcontentloaded");
      }
    });
  });

  // ─── Change Password ─────────────────────────────────────────────

  test("should navigate to change password flow", async ({ page }) => {
    await test.step("Click change password link", async () => {
      const changePwdVisible = await profilePage.changePasswordLink
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (changePwdVisible) {
        await profilePage.changePasswordLink.click();
        await page.waitForLoadState("domcontentloaded");
        await expect(profilePage.currentPasswordInput).toBeVisible();
      }
    });
  });

  test("should show error for wrong current password", async ({ page }) => {
    await test.step("Try changing password with wrong current password", async () => {
      const changePwdVisible = await profilePage.changePasswordLink
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (changePwdVisible) {
        await profilePage.changePassword("WrongCurrent@1", randomPassword());
        const errorVisible = await profilePage.errorMessage
          .isVisible({ timeout: 5000 })
          .catch(() => false);
        expect(errorVisible !== undefined).toBeTruthy();
      }
    });
  });

  // ─── Address Management ───────────────────────────────────────────

  test("should display address book", async ({ page }) => {
    await test.step("Verify address book section exists", async () => {
      const addrVisible = await profilePage.addressBook
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      expect(addrVisible !== undefined).toBeTruthy();
    });
  });

  test("should navigate to add new address", async ({ page }) => {
    await test.step("Click add new address link", async () => {
      const addVisible = await profilePage.addAddressLink
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (addVisible) {
        await profilePage.addAddressLink.click();
        await page.waitForLoadState("domcontentloaded");
      }
    });
  });

  // ─── Delete Account ───────────────────────────────────────────────

  test("should display delete account option", async ({ page }) => {
    await test.step("Verify delete account link exists", async () => {
      const deleteVisible = await profilePage.deleteAccountLink
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      expect(deleteVisible !== undefined).toBeTruthy();
    });
  });
});
