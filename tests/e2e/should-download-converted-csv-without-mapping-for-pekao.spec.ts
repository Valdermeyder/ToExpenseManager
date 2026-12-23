// spec: specs/csv-conversion.plan.md
// seed: tests/seed.spec.ts
import { readFile } from "node:fs/promises";
import { expect, test } from "../fixtures";
import { downloadConvertedCsv, selectBank, uploadFixture } from "../helpers/csv";

test.describe("CSV conversion", () => {
  test("should download converted csv without mapping for Pekao", async ({
    page,
  }) => {
    // 1. Select Pekao
    await selectBank(page, "Pekao");
    await expect(page.getByRole("radio", { name: "Pekao" })).toBeChecked();

    // 2. Upload testDataPekao.csv
    await uploadFixture(page, "testDataPekao.csv");

    // 3. Click "Convert & download"
    const download = await downloadConvertedCsv(page);

    // 4. Expect converted file with expected content
    expect(download.suggestedFilename()).toBe("testDataPekao-converted.csv");
    const content = await readFile(await download.path(), "utf-8");
    expect(content).toBe(
      "30.10.2019,9839.29,Income,,Credit Card,,,Employer,,,Pekao\n28.10.2019,-10,,,Credit Card,,,Play,,,Pekao\n",
    );
    await expect(page.getByRole("status")).toHaveText(
      "Downloaded testDataPekao-converted.csv",
    );
  });
});
