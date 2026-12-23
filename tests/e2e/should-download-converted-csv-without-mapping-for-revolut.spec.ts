// spec: specs/csv-conversion.plan.md
// seed: tests/seed.spec.ts
import { readFile } from "node:fs/promises";
import { expect, test } from "../fixtures";
import { downloadConvertedCsv, selectBank, uploadFixture } from "../helpers/csv";

test.describe("CSV conversion", () => {
  test("should download converted csv without mapping for Revolut", async ({
    page,
  }) => {
    // 1. Select Revolut
    await selectBank(page, "Revolut");
    await expect(page.getByRole("radio", { name: "Revolut" })).toBeChecked();

    // 2. Upload testDataRevolut.csv
    await uploadFixture(page, "testDataRevolut.csv");

    // 3. Click "Convert & download"
    const download = await downloadConvertedCsv(page);

    // 4. Expect converted file with expected content
    expect(download.suggestedFilename()).toBe("testDataRevolut-converted.csv");
    const content = await readFile(await download.path(), "utf-8");
    expect(content).toBe(
      "30.10.2019,9839.29,Income,,Credit Card,,,Employer,,,Revolut SEK\n28.10.2019,-10,,,Credit Card,,,Play,,,Revolut SEK\n",
    );
    await expect(page.getByRole("status")).toHaveText(
      "Downloaded testDataRevolut-converted.csv",
    );
  });
});
