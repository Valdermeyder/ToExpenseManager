import { expect, test } from "../fixtures";

test.describe("Categories mapping source", () => {
  test("should switch between local upload and Google Drive", async ({
    page,
  }) => {
    const upload = page.getByRole("radio", { name: "Upload file" });
    const drive = page.getByRole("radio", { name: "Google Drive" });

    await expect(upload).toBeChecked();
    await expect(page.locator("#categories-mapping")).toBeAttached();

    await page
      .getByRole("region", { name: "Convert a statement" })
      .getByText("Google Drive", { exact: true })
      .click();
    await expect(drive).toBeChecked();
    await expect(
      page.getByRole("button", { name: "Connect Google Drive" }),
    ).toBeVisible();

    await page
      .getByRole("region", { name: "Convert a statement" })
      .getByText("Upload file", { exact: true })
      .click();
    await expect(upload).toBeChecked();
    await expect(page.locator("#categories-mapping")).toBeAttached();
  });
});
