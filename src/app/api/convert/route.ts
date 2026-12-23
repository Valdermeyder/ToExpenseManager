import { NextResponse } from "next/server";
import { isBankId } from "@/lib/banks";
import {
  convertersByBank,
  normalizeCategories,
  type NormalizedCategories,
} from "@/lib/legacy-converters";

const MAX_CSV_BYTES = 5 * 1024 * 1024;
const MAX_MAPPING_BYTES = 1024 * 1024;

function jsonError(status: number, message: string) {
  return NextResponse.json({ error: message }, { status });
}

function toSafeBaseName(fileName: string) {
  const base = fileName
    .replace(/\.csv$/i, "")
    .replace(/[^A-Za-z0-9._ -]+/g, "_")
    .replace(/^[._\s]+/, "")
    .trim()
    .slice(0, 80);

  return base || "statement";
}

export async function POST(request: Request) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError(400, "Could not read the uploaded form.");
  }

  const file = formData.get("file");
  const bank = formData.get("bank");
  const mappingFile = formData.get("categoriesMapping");

  if (!(file instanceof File)) {
    return jsonError(400, "No file was uploaded.");
  }
  if (file.size === 0) {
    return jsonError(400, "The uploaded CSV file is empty.");
  }
  if (file.size > MAX_CSV_BYTES) {
    return jsonError(413, "The CSV file is too large. Maximum size is 5 MB.");
  }
  if (!file.name.toLowerCase().endsWith(".csv")) {
    return jsonError(400, "Please upload a .csv file.");
  }
  if (typeof bank !== "string" || !isBankId(bank)) {
    return jsonError(400, "Please choose a supported bank.");
  }

  let categoriesMapping: NormalizedCategories | undefined;
  if (mappingFile instanceof File && mappingFile.size > 0) {
    if (mappingFile.size > MAX_MAPPING_BYTES) {
      return jsonError(
        413,
        "The categories mapping file is too large. Maximum size is 1 MB.",
      );
    }

    let parsedMapping: unknown;
    try {
      parsedMapping = JSON.parse(await mappingFile.text());
    } catch {
      return jsonError(400, "The categories mapping is not valid JSON.");
    }

    if (
      !parsedMapping ||
      typeof parsedMapping !== "object" ||
      Array.isArray(parsedMapping)
    ) {
      return jsonError(
        400,
        "The categories mapping must be a JSON object of categories.",
      );
    }

    try {
      categoriesMapping = normalizeCategories(
        parsedMapping as Record<string, Record<string, unknown>>,
      );
    } catch (error) {
      console.error("Invalid categories mapping", error);
      return jsonError(
        400,
        "The categories mapping is invalid. Payers for each subcategory must be an array.",
      );
    }
  }

  try {
    const converter = convertersByBank[bank];
    const input = Buffer.from(await file.arrayBuffer());
    const stream = converter.convertCvsFileData(input, categoriesMapping);

    const chunks: Buffer[] = [];
    for await (const chunk of stream as AsyncIterable<Buffer | string>) {
      chunks.push(
        Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)),
      );
    }

    const converted = Buffer.concat(chunks);
    const downloadName = `${toSafeBaseName(file.name)}-converted.csv`;

    return new NextResponse(new Uint8Array(converted), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${downloadName}"`,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("CSV conversion failed", error);
    return jsonError(
      500,
      "Something went wrong while converting the file. Check that the CSV matches the selected bank.",
    );
  }
}
