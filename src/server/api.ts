/** Calls from the Next server to the Veridok API. Only route handlers import this folder; tokens never reach the page. */

const DEV_URL = "http://localhost:5006";

export interface TokenPair {
  accessToken: string;
  expiresAt: string;
  refreshToken: string;
  refreshExpiresAt: string;
}

function apiUrl(path: string): string {
  const base = process.env.VERIDOK_API_URL ?? (process.env.NODE_ENV === "production" ? undefined : DEV_URL);
  if (!base) throw new Error("VERIDOK_API_URL is not configured");
  return `${base.replace(/\/$/, "")}/api/${path}`;
}

/**
 * The visitor's address, which the API records in the custody log and uses to limit sign-in attempts. The last entry
 * is the one written by our own reverse proxy; earlier ones can be forged by the visitor.
 */
export function visitorAddress(headers: Headers): string | undefined {
  return headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || undefined;
}

interface ApiCall {
  method: string;
  visitor?: string;
  accessToken?: string;
  contentType?: string | null;
  body?: BodyInit;
  signal?: AbortSignal;
}

export function callApi(path: string, call: ApiCall): Promise<Response> {
  const headers = new Headers();
  if (call.contentType) headers.set("content-type", call.contentType);
  if (call.accessToken) headers.set("authorization", `Bearer ${call.accessToken}`);
  if (call.visitor) headers.set("x-forwarded-for", call.visitor);
  return fetch(apiUrl(path), {
    method: call.method,
    headers,
    body: call.body,
    signal: call.signal,
    cache: "no-store",
    redirect: "manual",
  });
}

export const postJson = (path: string, body: unknown, visitor?: string) =>
  callApi(path, { method: "POST", visitor, contentType: "application/json", body: JSON.stringify(body) });

export function problem(status: number, title: string): Response {
  return Response.json({ status, title }, { status, headers: { "cache-control": "no-store" } });
}

export const unavailable = () =>
  problem(503, "Não foi possível falar com a Veridok agora. Tente de novo em instantes.");

const PASSED_HEADERS = [
  "content-type",
  "content-disposition",
  "content-length",
  "x-content-type-options",
  "retry-after",
];

/** The API's answer as it came, streamed, without letting anything on the way keep a copy. */
export function passOn(response: Response): Response {
  const headers = new Headers({ "cache-control": "no-store" });
  for (const name of PASSED_HEADERS) {
    const value = response.headers.get(name);
    if (value) headers.set(name, value);
  }
  return new Response(response.body, { status: response.status, headers });
}

/** Another site cannot make the visitor's browser act here with their session. */
export function isSameOrigin(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  const origin = request.headers.get("origin");
  return !origin || URL.parse(origin)?.host === request.headers.get("host");
}
