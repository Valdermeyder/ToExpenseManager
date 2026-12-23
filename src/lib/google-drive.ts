export const GOOGLE_DRIVE_SCOPE =
  "https://www.googleapis.com/auth/drive.readonly";

const MAX_MAPPING_BYTES = 1024 * 1024;
const GOOGLE_IDENTITY_SCRIPT = "https://accounts.google.com/gsi/client";

export type GoogleDriveErrorKind =
  | "auth"
  | "api"
  | "invalid-json"
  | "network"
  | "config";

export class GoogleDriveError extends Error {
  kind: GoogleDriveErrorKind;
  status?: number;

  constructor(
    kind: GoogleDriveErrorKind,
    message: string,
    status?: number,
  ) {
    super(message);
    this.name = "GoogleDriveError";
    this.kind = kind;
    this.status = status;
  }
}

export type GoogleDoc = {
  id: string;
  name: string;
  modifiedTime: string;
};

export type GoogleMapping = {
  fileId: string;
  name: string;
  json: string;
};

type GoogleTokenResponse = {
  access_token?: string;
  error?: string;
  error_description?: string;
};

type GoogleOAuthError = {
  type?: string;
  message?: string;
};

type GoogleTokenClient = {
  requestAccessToken: () => void;
};

type GoogleOAuth2 = {
  initTokenClient: (config: {
    client_id: string;
    scope: string;
    callback: (response: GoogleTokenResponse) => void;
    error_callback?: (error: GoogleOAuthError) => void;
  }) => GoogleTokenClient;
  revoke: (token: string, done?: () => void) => void;
};

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: GoogleOAuth2;
      };
    };
  }
}

let identityServicesPromise: Promise<void> | null = null;

function loadGoogleIdentityServices() {
  if (typeof window === "undefined") {
    return Promise.reject(
      new GoogleDriveError(
        "config",
        "Google Drive is only available in the browser.",
      ),
    );
  }
  if (window.google?.accounts?.oauth2) {
    return Promise.resolve();
  }
  if (!identityServicesPromise) {
    identityServicesPromise = new Promise<void>((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>(
        'script[data-google-identity="true"]',
      );
      const script = existing ?? document.createElement("script");

      const onLoad = () => {
        if (window.google?.accounts?.oauth2) {
          resolve();
          return;
        }
        identityServicesPromise = null;
        reject(
          new GoogleDriveError(
            "config",
            "Google sign-in didn't initialize. Please try again.",
          ),
        );
      };
      const onError = () => {
        identityServicesPromise = null;
        script.remove();
        reject(
          new GoogleDriveError(
            "network",
            "Couldn't load Google sign-in. Check your connection and try again.",
          ),
        );
      };

      script.addEventListener("load", onLoad, { once: true });
      script.addEventListener("error", onError, { once: true });

      if (!existing) {
        script.src = GOOGLE_IDENTITY_SCRIPT;
        script.async = true;
        script.defer = true;
        script.dataset.googleIdentity = "true";
        document.head.append(script);
      }
    });
  }
  return identityServicesPromise;
}

function authErrorMessage(error?: string) {
  if (error === "access_denied") {
    return "Google Drive access wasn't granted.";
  }
  if (error === "interaction_required" || error === "consent_required") {
    return "Google Drive authorization needs your approval.";
  }
  return "Couldn't connect to Google Drive. Please try again.";
}

function popupErrorMessage(error: GoogleOAuthError = {}) {
  if (error.type === "popup_closed") {
    return "Google sign-in was closed before it finished.";
  }
  if (error.type === "popup_failed_to_open") {
    return "Google sign-in couldn't open. Allow pop-ups for this site and try again.";
  }
  return "Couldn't open Google sign-in. Please try again.";
}

export async function connectGoogleDrive(clientId: string) {
  await loadGoogleIdentityServices();
  const oauth2 = window.google?.accounts?.oauth2;
  if (!oauth2) {
    throw new GoogleDriveError(
      "config",
      "Google sign-in isn't available right now. Please try again.",
    );
  }

  return new Promise<string>((resolve, reject) => {
    const tokenClient = oauth2.initTokenClient({
      client_id: clientId,
      scope: GOOGLE_DRIVE_SCOPE,
      callback: (response) => {
        if (response.access_token) {
          resolve(response.access_token);
          return;
        }
        reject(
          new GoogleDriveError("auth", authErrorMessage(response.error)),
        );
      },
      error_callback: (error) => {
        reject(new GoogleDriveError("auth", popupErrorMessage(error)));
      },
    });

    try {
      tokenClient.requestAccessToken();
    } catch {
      reject(
        new GoogleDriveError(
          "auth",
          "Couldn't open Google sign-in. Please try again.",
        ),
      );
    }
  });
}

export function revokeGoogleDriveToken(token: string) {
  try {
    window.google?.accounts?.oauth2?.revoke(token, () => {});
  } catch {
    // Revoking is best-effort; the token is also dropped from memory below.
  }
}

type DriveErrorBody = {
  error?: {
    message?: string;
    errors?: { reason?: string }[];
  };
};

async function readDriveError(response: Response) {
  try {
    const body = (await response.json()) as DriveErrorBody;
    return {
      message: body.error?.message ?? "",
      reasons: (body.error?.errors ?? [])
        .map((entry) => entry.reason)
        .filter((reason): reason is string => Boolean(reason)),
    };
  } catch {
    return { message: "", reasons: [] };
  }
}

async function driveFetch(url: string, accessToken: string) {
  let response: Response;
  try {
    response = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  } catch {
    throw new GoogleDriveError(
      "network",
      "Couldn't reach Google Drive. Check your connection and try again.",
    );
  }

  if (!response.ok) {
    if (response.status === 401) {
      throw new GoogleDriveError(
        "auth",
        "Google Drive access expired. Connect Google Drive again.",
        401,
      );
    }
    if (response.status === 403) {
      const details = await readDriveError(response);
      const apiDisabled =
        details.reasons.includes("accessNotConfigured") ||
        /has not been used in project|accessNotConfigured|api is disabled/i.test(
          details.message,
        );
      throw new GoogleDriveError(
        "api",
        apiDisabled
          ? "Google Drive API isn't enabled for this app. Enable it in Google Cloud and try again."
          : "Google Drive access was denied. Reconnect and allow read access to your Docs.",
        403,
      );
    }
    if (response.status === 404) {
      throw new GoogleDriveError(
        "api",
        "That Google Doc couldn't be found in the connected account.",
        404,
      );
    }
    throw new GoogleDriveError(
      "api",
      `Google Drive returned an error (${response.status}). Please try again.`,
      response.status,
    );
  }
  return response;
}

function escapeDriveQuery(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

export async function listGoogleDocs(
  accessToken: string,
  searchTerm = "",
): Promise<GoogleDoc[]> {
  const query = [
    "mimeType='application/vnd.google-apps.document'",
    "trashed=false",
  ];
  const trimmed = searchTerm.trim();
  if (trimmed) {
    query.push(`name contains '${escapeDriveQuery(trimmed)}'`);
  }

  const url = new URL("https://www.googleapis.com/drive/v3/files");
  url.searchParams.set("q", query.join(" and "));
  url.searchParams.set("orderBy", "modifiedTime desc");
  url.searchParams.set("pageSize", "30");
  url.searchParams.set("fields", "files(id,name,modifiedTime)");
  url.searchParams.set("includeItemsFromAllDrives", "true");
  url.searchParams.set("supportsAllDrives", "true");
  url.searchParams.set("corpora", "allDrives");

  const response = await driveFetch(url.toString(), accessToken);
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new GoogleDriveError(
      "api",
      "Google Drive returned an unreadable response. Please try again.",
    );
  }

  const files =
    typeof payload === "object" &&
    payload !== null &&
    Array.isArray((payload as { files?: unknown }).files)
      ? (payload as { files: unknown[] }).files
      : [];

  return files.flatMap((file): GoogleDoc[] => {
    if (typeof file !== "object" || file === null) {
      return [];
    }
    const { id, name, modifiedTime } = file as Record<string, unknown>;
    if (typeof id !== "string" || typeof name !== "string") {
      return [];
    }
    return [
      {
        id,
        name,
        modifiedTime: typeof modifiedTime === "string" ? modifiedTime : "",
      },
    ];
  });
}

function parseMappingJson(rawText: string) {
  const text = rawText.replace(/^\uFEFF/, "").trim();
  if (!text) {
    throw new GoogleDriveError(
      "invalid-json",
      "That Google Doc is empty. Add the categories mapping JSON and try again.",
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new GoogleDriveError(
      "invalid-json",
      "That Google Doc doesn't contain valid JSON. Use straight quotes and plain text.",
    );
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new GoogleDriveError(
      "invalid-json",
      "That Google Doc must contain a JSON object of categories.",
    );
  }

  return JSON.stringify(parsed, null, 2);
}

export async function loadGoogleMapping(
  accessToken: string,
  doc: GoogleDoc,
): Promise<GoogleMapping> {
  const url = new URL(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(doc.id)}/export`,
  );
  url.searchParams.set("mimeType", "text/plain");

  const response = await driveFetch(url.toString(), accessToken);
  let text: string;
  try {
    text = await response.text();
  } catch {
    throw new GoogleDriveError(
      "network",
      "Couldn't read that Google Doc. Please try again.",
    );
  }

  const size = new Blob([text]).size;
  if (size > MAX_MAPPING_BYTES) {
    throw new GoogleDriveError(
      "invalid-json",
      "That Google Doc is larger than the 1 MB categories mapping limit.",
    );
  }

  return {
    fileId: doc.id,
    name: doc.name,
    json: parseMappingJson(text),
  };
}
