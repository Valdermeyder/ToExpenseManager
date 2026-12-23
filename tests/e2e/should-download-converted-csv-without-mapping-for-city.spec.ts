// spec: specs/csv-conversion.plan.md
// seed: tests/seed.spec.ts
import { readFile } from "node:fs/promises";
import { expect, test } from "../fixtures";
import { downloadConvertedCsv, uploadFixture } from "../helpers/csv";

test.describe("CSV conversion", () => {
  test("should download converted csv without mapping for City by default", async ({
    page,
  }) => {
    // 1. Verify Citi is selected by default
    await expect(page.getByRole("radio", { name: "Citi" })).toBeChecked();

    // 2. Upload testDataCity.csv
    await uploadFixture(page, "testDataCity.csv");

    // 3. Click "Convert & download"
    const download = await downloadConvertedCsv(page);

    // 4. Expect converted file with expected content
    expect(download.suggestedFilename()).toBe("testDataCity-converted.csv");
    const content = await readFile(await download.path(), "utf-8");
    expect(content).toBe(
      "30.10.2019,9839.29,Income,,Credit Card,,,Employer,,,Citi PLN\n28.10.2019,-10,,,Credit Card,,,Play,,,Citi PLN\n",
    );
    await expect(page.getByRole("status")).toHaveText(
      "Downloaded testDataCity-converted.csv",
    );
  });
});
