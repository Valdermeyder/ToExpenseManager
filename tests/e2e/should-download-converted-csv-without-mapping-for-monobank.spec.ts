// spec: specs/csv-conversion.plan.md
// seed: tests/seed.spec.ts
import { readFile } from "node:fs/promises";
import { expect, test } from "../fixtures";
import { downloadConvertedCsv, selectBank, uploadFixture } from "../helpers/csv";

test.describe("CSV conversion", () => {
  test("should download converted csv without mapping for Monobank", async ({
    page,
  }) => {
    // 1. Select Monobank
    await selectBank(page, "Monobank");
    await expect(page.getByRole("radio", { name: "Monobank" })).toBeChecked();

    // 2. Upload testDataMonobank.csv
    await uploadFixture(page, "testDataMonobank.csv");

    // 3. Click "Convert & download"
    const download = await downloadConvertedCsv(page);

    // 4. Expect converted file with expected content
    expect(download.suggestedFilename()).toBe("testDataMonobank-converted.csv");
    const content = await readFile(await download.path(), "utf-8");
    expect(content).toBe(
      "30.10.2019,9839.29,Income,,Credit Card,,,Employer,,,Monobank\n28.10.2019,-10,,,Credit Card,,,Play,,,Monobank\n",
    );
    await expect(page.getByRole("status")).toHaveText(
      "Downloaded testDataMonobank-converted.csv",
    );
  });
});
