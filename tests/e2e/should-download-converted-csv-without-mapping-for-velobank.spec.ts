// spec: specs/csv-conversion.plan.md
// seed: tests/seed.spec.ts
import { readFile } from "node:fs/promises";
import { expect, test } from "../fixtures";
import { downloadConvertedCsv, selectBank, uploadFixture } from "../helpers/csv";

test.describe("CSV conversion", () => {
  test("should download converted csv without mapping for Velobank", async ({
    page,
  }) => {
    // 1. Select Velobank
    await selectBank(page, "Velobank");
    await expect(page.getByRole("radio", { name: "Velobank" })).toBeChecked();

    // 2. Upload testDataVelobank.csv
    await uploadFixture(page, "testDataVelobank.csv");

    // 3. Click "Convert & download"
    const download = await downloadConvertedCsv(page);

    // 4. Expect converted file with expected content
    expect(download.suggestedFilename()).toBe("testDataVelobank-converted.csv");
    const content = await readFile(await download.path(), "utf-8");
    expect(content).toBe(
      "30.10.2019,9839.29,Income,,Credit Card,,,Employer,,,GetIn\n28.10.2019,-10,,,Credit Card,,,Play,,,GetIn\n",
    );
    await expect(page.getByRole("status")).toHaveText(
      "Downloaded testDataVelobank-converted.csv",
    );
  });
});
