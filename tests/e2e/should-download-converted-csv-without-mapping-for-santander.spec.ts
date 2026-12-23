// spec: specs/csv-conversion.plan.md
// seed: tests/seed.spec.ts
import { readFile } from "node:fs/promises";
import { expect, test } from "../fixtures";
import { downloadConvertedCsv, selectBank, uploadFixture } from "../helpers/csv";

test.describe("CSV conversion", () => {
  test("should download converted csv without mapping for Santander", async ({
    page,
  }) => {
    // 1. Select Santander
    await selectBank(page, "Santander");
    await expect(page.getByRole("radio", { name: "Santander" })).toBeChecked();

    // 2. Upload testDataSantander.csv
    await uploadFixture(page, "testDataSantander.csv");

    // 3. Click "Convert & download"
    const download = await downloadConvertedCsv(page);

    // 4. Expect converted file with expected content
    expect(download.suggestedFilename()).toBe("testDataSantander-converted.csv");
    const content = await readFile(await download.path(), "utf-8");
    expect(content).toBe(
      "30.10.2019,9839.29,Income,,Credit Card,opłata za luty,,Employer,,,Santander\n" +
        "28.10.2019,-10,,,Credit Card,opłata za internet za potoczny miesią,,Play,,,Santander\n" +
        "27.10.2019,-5,,,Credit Card,VISA SEL 123456******1234 PŁATNOŚĆ KARTĄ 5.00 EUR Gate Retail Wizz EUR Luton,,Gate Retail Wizz,,,Santander EUR\n" +
        "30.09.2023,-2.16,,,Credit Card,Opłata za prowadzenie rachunku od 01.09.2023 do 30.09.2023,,Santander,,,Santander\n",
    );
    await expect(page.getByRole("status")).toHaveText(
      "Downloaded testDataSantander-converted.csv",
    );
  });
});
