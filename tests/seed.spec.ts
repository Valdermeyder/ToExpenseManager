import { expect, test } from "./fixtures";

test("seed", async ({ page }) => {
  // Fixture navigates to the converter page before each test.
  await expect(page).toHaveTitle(/To ExpenseManager/);
});
