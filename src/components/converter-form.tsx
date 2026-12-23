"use client";

import { useState, type DragEvent, type FormEvent } from "react";
import { banks, type BankId } from "@/lib/banks";

type Status =
  | { state: "idle" }
  | { state: "converting" }
  | { state: "done"; fileName: string }
  | { state: "error"; message: string };

function getDownloadName(header: string | null, fallbackName: string) {
  const match = header?.match(/filename="([^"]+)"/);
  if (match) {
    return match[1];
  }
  const base = fallbackName.replace(/\.csv$/i, "") || "statement";
  return `${base}-converted.csv`;
}

export function ConverterForm() {
  const [bank, setBank] = useState<BankId>(banks[0].id);
  const [file, setFile] = useState<File | null>(null);
  const [mappingFile, setMappingFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState<Status>({ state: "idle" });

  const isConverting = status.state === "converting";

  function selectCsvFile(nextFile: File | null) {
    setFile(nextFile);
    if (status.state !== "converting") {
      setStatus({ state: "idle" });
    }
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(false);
    const droppedFile = event.dataTransfer.files?.[0];
    if (droppedFile) {
      selectCsvFile(droppedFile);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!file) {
      setStatus({ state: "error", message: "Choose a CSV file to convert." });
      return;
    }
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setStatus({ state: "error", message: "Please upload a .csv file." });
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("bank", bank);
    if (mappingFile) {
      formData.append("categoriesMapping", mappingFile);
    }

    setStatus({ state: "converting" });
    try {
      const response = await fetch("/api/convert", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        setStatus({
          state: "error",
          message: payload?.error ?? "Conversion failed. Please try again.",
        });
        return;
      }

      const blob = await response.blob();
      const downloadName = getDownloadName(
        response.headers.get("Content-Disposition"),
        file.name,
      );
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = downloadName;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      setStatus({ state: "done", fileName: downloadName });
    } catch {
      setStatus({
        state: "error",
        message: "Network error while uploading the file. Please try again.",
      });
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
      <fieldset>
        <legend className="text-sm font-medium text-foreground">Bank</legend>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {banks.map((option) => (
            <label key={option.id} className="cursor-pointer">
              <input
                type="radio"
                name="bank"
                value={option.id}
                checked={bank === option.id}
                onChange={() => setBank(option.id)}
                disabled={isConverting}
                className="peer sr-only"
              />
              <span className="block rounded-md border border-border bg-background px-3 py-2 text-center font-mono text-sm text-muted-foreground transition-colors hover:border-muted-foreground/60 peer-checked:border-accent peer-checked:bg-accent peer-checked:text-accent-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                {option.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-foreground">
          CSV file <span className="font-mono text-xs text-accent">required</span>
        </span>
        <label
          htmlFor="csv-file"
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed px-6 py-8 text-center transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent ${
            isDragging
              ? "border-accent bg-muted"
              : "border-border bg-background hover:border-muted-foreground/60"
          }`}
        >
          <input
            id="csv-file"
            name="file"
            type="file"
            accept=".csv,text/csv"
            disabled={isConverting}
            onChange={(event) => selectCsvFile(event.target.files?.[0] ?? null)}
            className="sr-only"
          />
          {file ? (
            <>
              <span className="max-w-full truncate font-mono text-sm text-foreground">
                {file.name}
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                {(file.size / 1024).toFixed(1)} KB · click or drop to replace
              </span>
            </>
          ) : (
            <>
              <span className="text-sm font-medium text-foreground">
                Drop your CSV here or click to browse
              </span>
              <span className="text-xs text-muted-foreground">
                Use the statement export from the selected bank
              </span>
            </>
          )}
        </label>
      </div>

      <label
        htmlFor="categories-mapping"
        className="flex cursor-pointer flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-background px-4 py-3 transition-colors hover:border-muted-foreground/60 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent"
      >
        <span>
          <span className="block text-sm font-medium text-foreground">
            Categories mapping
          </span>
          <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
            Optional JSON file that assigns payers to categories.
          </span>
        </span>
        <span className="flex min-w-0 items-center gap-3">
          {mappingFile ? (
            <span className="max-w-36 truncate font-mono text-xs text-muted-foreground">
              {mappingFile.name}
            </span>
          ) : null}
          <span className="shrink-0 rounded-md border border-border px-3 py-1.5 font-mono text-xs text-foreground">
            {mappingFile ? "Replace" : "Choose JSON"}
          </span>
        </span>
        <input
          id="categories-mapping"
          name="categoriesMapping"
          type="file"
          accept=".json,application/json"
          disabled={isConverting}
          onChange={(event) => {
            setMappingFile(event.target.files?.[0] ?? null);
            if (status.state !== "converting") {
              setStatus({ state: "idle" });
            }
          }}
          className="sr-only"
        />
      </label>

      <div className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={isConverting}
          className="inline-flex items-center justify-center rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground transition-colors hover:bg-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isConverting ? "Converting…" : "Convert & download"}
        </button>

        {status.state === "done" ? (
          <p role="status" className="text-sm text-accent">
            Downloaded {status.fileName}
          </p>
        ) : null}
        {status.state === "error" ? (
          <p
            role="alert"
            className="rounded-md border border-border bg-muted px-3 py-2 text-sm text-foreground"
          >
            {status.message}
          </p>
        ) : null}
      </div>
    </form>
  );
}
