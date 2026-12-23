"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import {
  connectGoogleDrive,
  GoogleDriveError,
  listGoogleDocs,
  loadGoogleMapping,
  revokeGoogleDriveToken,
  type GoogleDoc,
  type GoogleMapping,
} from "@/lib/google-drive";

export type MappingSource = "local" | "google";

type CategoriesMappingFieldProps = {
  source: MappingSource;
  onSourceChange: (source: MappingSource) => void;
  file: File | null;
  onFileChange: (file: File | null) => void;
  googleMapping: GoogleMapping | null;
  onGoogleMappingChange: (mapping: GoogleMapping | null) => void;
  disabled: boolean;
  onBusyChange: (busy: boolean) => void;
  onInteraction: () => void;
};

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() ?? "";

function formatModifiedDate(value: string) {
  if (!value) {
    return "";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getErrorMessage(error: unknown) {
  if (error instanceof GoogleDriveError) {
    return error.message;
  }
  return "Couldn't read that Google Doc. Please try again.";
}

export function CategoriesMappingField({
  source,
  onSourceChange,
  file,
  onFileChange,
  googleMapping,
  onGoogleMappingChange,
  disabled,
  onBusyChange,
  onInteraction,
}: CategoriesMappingFieldProps) {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [docs, setDocs] = useState<GoogleDoc[]>([]);
  const [query, setQuery] = useState("");
  const [searchedQuery, setSearchedQuery] = useState("");
  const [isConnecting, setIsConnecting] = useState(false);
  const [isLoadingDocs, setIsLoadingDocs] = useState(false);
  const [loadingDocId, setLoadingDocId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isGoogleBusy =
    source === "google" &&
    (isConnecting || isLoadingDocs || loadingDocId !== null);

  useEffect(() => {
    onBusyChange(isGoogleBusy);
    return () => onBusyChange(false);
  }, [isGoogleBusy, onBusyChange]);

  function resetConnection() {
    setAccessToken(null);
    setDocs([]);
    setQuery("");
    setSearchedQuery("");
    setLoadingDocId(null);
    onGoogleMappingChange(null);
  }

  async function refreshDocs(token: string, searchTerm: string) {
    setError(null);
    setIsLoadingDocs(true);
    try {
      const files = await listGoogleDocs(token, searchTerm);
      setDocs(files);
      setSearchedQuery(searchTerm);
    } catch (nextError) {
      if (nextError instanceof GoogleDriveError && nextError.kind === "auth") {
        resetConnection();
      }
      setError(getErrorMessage(nextError));
    } finally {
      setIsLoadingDocs(false);
    }
  }

  async function handleConnect() {
    if (!GOOGLE_CLIENT_ID || isConnecting || disabled) {
      return;
    }
    onInteraction();
    setError(null);
    setIsConnecting(true);
    try {
      const token = await connectGoogleDrive(GOOGLE_CLIENT_ID);
      setAccessToken(token);
      setQuery("");
      await refreshDocs(token, "");
    } catch (nextError) {
      setError(getErrorMessage(nextError));
    } finally {
      setIsConnecting(false);
    }
  }

  function handleDisconnect() {
    if (accessToken) {
      revokeGoogleDriveToken(accessToken);
    }
    resetConnection();
    setError(null);
    onInteraction();
  }

  function handleSearch() {
    if (!accessToken || isLoadingDocs || disabled) {
      return;
    }
    onInteraction();
    void refreshDocs(accessToken, query.trim());
  }

  async function handleLoadDoc(doc: GoogleDoc) {
    if (!accessToken || loadingDocId || disabled) {
      return;
    }
    onInteraction();
    setError(null);
    setLoadingDocId(doc.id);
    try {
      const mapping = await loadGoogleMapping(accessToken, doc);
      onGoogleMappingChange(mapping);
    } catch (nextError) {
      if (nextError instanceof GoogleDriveError && nextError.kind === "auth") {
        resetConnection();
      }
      setError(getErrorMessage(nextError));
    } finally {
      setLoadingDocId(null);
    }
  }

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") {
      return;
    }
    if (event.nativeEvent.isComposing || event.keyCode === 229) {
      return;
    }
    event.preventDefault();
    handleSearch();
  }

  function handleSourceChange(nextSource: MappingSource) {
    if (nextSource === source) {
      return;
    }
    setError(null);
    onSourceChange(nextSource);
    onInteraction();
  }

  return (
    <div className="rounded-lg border border-border bg-background p-4">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium text-foreground">
          Categories mapping
        </span>
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
          Optional
        </span>
      </div>
      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
        JSON that assigns payers to categories. Upload a file from this device
        or read one from Google Drive.
      </p>

      <fieldset className="mt-3">
        <legend className="sr-only">Categories mapping source</legend>
        <div className="grid grid-cols-2 gap-0.5 rounded-md border border-border bg-muted p-0.5">
          {(
            [
              { value: "local", label: "Upload file" },
              { value: "google", label: "Google Drive" },
            ] as const
          ).map((option) => (
            <label key={option.value} className="cursor-pointer">
              <input
                type="radio"
                name="mappingSource"
                value={option.value}
                checked={source === option.value}
                onChange={() => handleSourceChange(option.value)}
                disabled={disabled}
                className="peer sr-only"
              />
              <span className="block rounded-sm px-3 py-1.5 text-center text-xs font-medium text-muted-foreground transition-colors peer-checked:bg-background peer-checked:text-foreground peer-checked:ring-1 peer-checked:ring-border peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                {option.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-3">
        {source === "local" ? (
          <label
            htmlFor="categories-mapping"
            className="flex cursor-pointer flex-wrap items-center justify-between gap-3 rounded-md border border-dashed border-border bg-background px-4 py-3 transition-colors hover:border-muted-foreground/60 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent"
          >
            <span className="min-w-0">
              <span className="block text-xs leading-relaxed text-muted-foreground">
                Pick a .json file from this device.
              </span>
              {file ? (
                <span className="mt-0.5 block max-w-56 truncate font-mono text-xs text-foreground">
                  {file.name}
                </span>
              ) : null}
            </span>
            <span className="flex shrink-0 items-center gap-3">
              <span className="rounded-md border border-border px-3 py-1.5 font-mono text-xs text-foreground">
                {file ? "Replace" : "Choose JSON"}
              </span>
            </span>
            <input
              id="categories-mapping"
              name="categoriesMapping"
              type="file"
              accept=".json,application/json"
              disabled={disabled}
              onChange={(event) => {
                onFileChange(event.target.files?.[0] ?? null);
                onInteraction();
              }}
              className="sr-only"
            />
          </label>
        ) : (
          <div className="rounded-md border border-border bg-muted/40 p-4">
            {!accessToken ? (
              <div>
                <p className="text-sm text-foreground">
                  Read the mapping from a Google Doc.
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Connect your Google account, then choose a Doc that contains
                  the categories mapping JSON. Docs are read directly in your
                  browser.
                </p>
                <button
                  type="button"
                  onClick={handleConnect}
                  disabled={
                    disabled ||
                    isConnecting ||
                    isLoadingDocs ||
                    !GOOGLE_CLIENT_ID
                  }
                  className="mt-3 inline-flex items-center gap-2 rounded-md border border-accent bg-background px-3 py-2 text-sm font-medium text-accent transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <path d="M14 2v6h6" />
                  </svg>
                  {isConnecting ? "Connecting…" : "Connect Google Drive"}
                </button>
                {!GOOGLE_CLIENT_ID ? (
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    Google Drive connection isn&apos;t configured for this
                    deployment.
                  </p>
                ) : null}
              </div>
            ) : (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-accent"
                    />
                    Google Drive connected
                  </span>
                  <button
                    type="button"
                    onClick={handleDisconnect}
                    disabled={disabled || isConnecting || loadingDocId !== null}
                    className="rounded-sm font-mono text-xs text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Disconnect
                  </button>
                </div>

                <div className="mt-3 flex gap-2">
                  <label htmlFor="google-doc-search" className="sr-only">
                    Search Google Docs
                  </label>
                  <input
                    id="google-doc-search"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    onKeyDown={handleSearchKeyDown}
                    placeholder="Search Google Docs"
                    disabled={disabled || isConnecting || isLoadingDocs}
                    className="min-w-0 flex-1 rounded-md border border-border bg-background px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={handleSearch}
                    disabled={disabled || isConnecting || isLoadingDocs}
                    className="shrink-0 rounded-md border border-border bg-background px-3 py-1.5 font-mono text-xs text-foreground transition-colors hover:border-muted-foreground/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isLoadingDocs ? "Searching…" : "Search"}
                  </button>
                </div>

                <div className="mt-3 max-h-56 overflow-y-auto rounded-md border border-border bg-background">
                  {isLoadingDocs && docs.length === 0 ? (
                    <p className="px-3 py-4 text-center text-xs text-muted-foreground">
                      Loading Google Docs…
                    </p>
                  ) : docs.length === 0 ? (
                    <p className="px-3 py-4 text-center text-xs text-muted-foreground">
                      {searchedQuery
                        ? `No Google Docs match “${searchedQuery}”.`
                        : "No Google Docs found in this account."}
                    </p>
                  ) : (
                    <ul className="divide-y divide-border">
                      {docs.map((doc) => {
                        const isSelected = doc.id === googleMapping?.fileId;
                        const isLoadingDoc = loadingDocId === doc.id;
                        return (
                          <li key={doc.id}>
                            <button
                              type="button"
                              onClick={() => handleLoadDoc(doc)}
                              disabled={
                                disabled ||
                                isConnecting ||
                                isLoadingDocs ||
                                loadingDocId !== null
                              }
                              aria-pressed={isSelected}
                              className={`flex w-full items-center justify-between gap-3 px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60 ${
                                isSelected ? "bg-muted" : "hover:bg-muted/60"
                              }`}
                            >
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm text-foreground">
                                  {doc.name}
                                </span>
                                <span className="mt-0.5 block font-mono text-[11px] text-muted-foreground">
                                  {isLoadingDoc
                                    ? "Reading mapping…"
                                    : formatModifiedDate(doc.modifiedTime) ||
                                      "Google Doc"}
                                </span>
                              </span>
                              {isSelected ? (
                                <span className="shrink-0 font-mono text-[11px] text-accent">
                                  Selected
                                </span>
                              ) : null}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                {googleMapping ? (
                  <p
                    role="status"
                    className="mt-2 break-words text-xs leading-relaxed text-accent"
                  >
                    Using “{googleMapping.name}” as the categories mapping.
                  </p>
                ) : null}
              </div>
            )}

            {error ? (
              <p
                role="alert"
                className="mt-3 rounded-md border border-border bg-background px-3 py-2 text-xs leading-relaxed text-foreground"
              >
                {error}
              </p>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
