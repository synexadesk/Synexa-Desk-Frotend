// Every call to the OmniDesk backend goes through apiRequest().
// It adds the login token + the store id, gets a new token when the old one runs out (every 15 minutes),
// and throws a clear error when the backend says no.

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

// ---------- The session (set by AuthProvider after login and when the store changes) ----------

export interface ApiSession {
  accessToken: string;
  refreshToken: string;
  storeId: string;
}

let session: ApiSession | null = null;
let onNewTokens: (session: ApiSession) => void = () => {};
let onSessionEnded: () => void = () => {};

export function setApiSession(
  next: ApiSession | null,
  callbacks: { onNewTokens?: (session: ApiSession) => void; onSessionEnded?: () => void } = {}
) {
  session = next;
  if (callbacks.onNewTokens) onNewTokens = callbacks.onNewTokens;
  if (callbacks.onSessionEnded) onSessionEnded = callbacks.onSessionEnded;
}

/** The current token + store (the socket uses it too) */
export const getApiSession = () => session;

// ---------- Requests ----------

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
  /** Another server, e.g. "" for this app's own /api routes (demo screens) */
  baseUrl?: string;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const baseUrl = options.baseUrl ?? API_URL;
  const isBackend = baseUrl === API_URL;

  let response = await send(baseUrl + path, options, isBackend);

  // The login token lasts 15 minutes: get a new one, then try once more
  if (response.status === 401 && isBackend && session && (await renewTokens())) {
    response = await send(baseUrl + path, options, isBackend);
  }
  if (response.status === 401 && isBackend && session) onSessionEnded(); // → back to the login page

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) throw new ApiError(response.status, errorMessage(data, response.status));
  return data as T;
}

function send(url: string, options: RequestOptions, withLogin: boolean) {
  // A file upload (FormData) is sent as it is: the browser sets its own content type
  const isForm = options.body instanceof FormData;
  const headers: Record<string, string> = isForm ? {} : { "Content-Type": "application/json" };
  if (withLogin && session) {
    headers.Authorization = `Bearer ${session.accessToken}`;
    headers["x-tenant-id"] = session.storeId;
  }
  return fetch(url, {
    method: options.method ?? "GET",
    headers,
    signal: options.signal,
    body: options.body === undefined ? undefined : isForm ? (options.body as FormData) : JSON.stringify(options.body),
  });
}

// Only one renewal at a time, even when several requests fail together
let renewing: Promise<boolean> | null = null;

function renewTokens(): Promise<boolean> {
  renewing ??= (async () => {
    try {
      const response = await fetch(`${API_URL}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: session?.refreshToken }),
      });
      if (!response.ok || !session) return false;
      const tokens = await response.json();
      session = { ...session, accessToken: tokens.access_token, refreshToken: tokens.refresh_token };
      onNewTokens(session);
      return true;
    } catch {
      return false;
    }
  })().finally(() => {
    renewing = null;
  });
  return renewing;
}

// The backend answers { message: "..." } or, for form errors, { message: ["...", "..."] }
function errorMessage(data: { message?: string | string[]; error?: string } | null, status: number) {
  const message = data?.message ?? data?.error;
  if (Array.isArray(message)) return message[0];
  return message || `Request failed (${status})`;
}
