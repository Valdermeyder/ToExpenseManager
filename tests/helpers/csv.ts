import path from "node:path";
import type { Download, Page } from "@playwright/test";

const fixturesDir = path.resolve(__dirname, "../../e2e");

function converterRegion(page: Page) {
  return page.getByRole("region", { name: "Convert a statement" });
}

export async function selectBank(page: Page, bankName: string) {
  await converterRegion(page).getByText(bankName, { exact: true }).click();
}

export async function uploadFixture(page: Page, fixtureName: string) {
  await page.locator("#csv-file").setInputFiles(path.join(fixturesDir, fixtureName));
}

export async function downloadConvertedCsv(page: Page): Promise<Download> {
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Convert & download" }).click();
  return downloadPromise;
}
