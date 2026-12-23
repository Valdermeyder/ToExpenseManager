import type { Readable } from "node:stream";
import type { BankId } from "@/lib/banks";

export type CsvConverter = {
  convertCvsFileData: (
    input: Buffer | string,
    categoriesMapping?: Record<string, unknown>,
  ) => Readable;
};

export type NormalizedCategories = Record<
  string,
  { category: string; subCategory: string }
>;

/* eslint-disable @typescript-eslint/no-require-imports -- legacy CommonJS converters are shared with the Express app during the migration */
const cityConverter = require("../../converters/cityConverter") as CsvConverter;
const pkoConverter = require("../../converters/pkoConverter") as CsvConverter;
const nestConverter = require("../../converters/nestConverter") as CsvConverter;
const santanderConverter = require("../../converters/santanderConverter") as CsvConverter;
const pekaoConverter = require("../../converters/pekaoConverter") as CsvConverter;
const monobankConverter = require("../../converters/monobankConverter") as CsvConverter;
const velobankConverter = require("../../converters/velobankConverter") as CsvConverter;
const revolutConverter = require("../../converters/revolutConverter") as CsvConverter;
const mappingNormalizer = require("../../mappingNormalizer") as {
  normalizeCategories: (
    categories: Record<string, Record<string, unknown>>,
  ) => NormalizedCategories;
};
/* eslint-enable @typescript-eslint/no-require-imports */

export const convertersByBank: Record<BankId, CsvConverter> = {
  city: cityConverter,
  pko: pkoConverter,
  nest: nestConverter,
  santander: santanderConverter,
  pekao: pekaoConverter,
  monobank: monobankConverter,
  velobank: velobankConverter,
  revolut: revolutConverter,
};

export const normalizeCategories = mappingNormalizer.normalizeCategories;
