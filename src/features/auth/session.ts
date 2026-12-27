import { request } from "@/lib/api/request";

export interface Registration {
  name: string;
  document: string;
  phone: string;
  qualification: string;
  barId: string | null;
  email: string;
  password: string;
}

export const INCOMPLETE_LINK = "Este link está incompleto. Abra de novo o link do e-mail ou copie o endereço inteiro.";

const post = (url: string, json: unknown) => request(url, { method: "POST", json });

export const signIn = (email: string, password: string) => post("/api/session", { email, password });
export const register = (registration: Registration) => post("/api/session/register", registration);
export const askPasswordReset = (email: string) => post("/api/veridok/auth/client/forgot-password", { email });
export const resetPassword = (token: string, password: string) =>
  post("/api/veridok/auth/client/reset-password", { token, password });
export const confirmEmail = (token: string) => post("/api/veridok/auth/client/confirm-email", { token });

/** A full page load on both ways, so nothing of one session stays in memory for the next. */
export async function signOut(): Promise<void> {
  await request("/api/session", { method: "DELETE" }).catch(() => {});
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load, on purpose
  window.location.assign("/client/login");
}

export const enterClientArea = (path = "/client/dashboard") => window.location.assign(path);

/** Where to go after signing in: only pages of the client area, never another site. */
export function safeNext(next: string | string[] | undefined): string | undefined {
  return typeof next === "string" && /^\/client\/[\w/-]*$/.test(next) ? next : undefined;
}
