import { cookies } from "next/headers";
import { postJson } from "./api";
import type { TokenPair } from "./api";
import { REFRESH_COOKIE } from "./session-cookie";

const ACCESS_COOKIE = "veridok_client_access";

const options = (expires: string) =>
  ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(expires),
  }) as const;

export async function keepSession(tokens: TokenPair): Promise<void> {
  const jar = await cookies();
  jar.set(ACCESS_COOKIE, tokens.accessToken, options(tokens.expiresAt));
  jar.set(REFRESH_COOKIE, tokens.refreshToken, options(tokens.refreshExpiresAt));
}

export async function dropSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(ACCESS_COOKIE);
  jar.delete(REFRESH_COOKIE);
}

export async function readSession(): Promise<{ accessToken?: string; refreshToken?: string }> {
  const jar = await cookies();
  return { accessToken: jar.get(ACCESS_COOKIE)?.value, refreshToken: jar.get(REFRESH_COOKIE)?.value };
}

/** How long a finished swap is remembered, for requests that left the browser with the old cookies. */
const SWAP_MEMORY_MS = 30_000;

const swaps = new Map<string, Promise<TokenPair | null>>();

/**
 * Swaps a refresh token for a new pair; null when the session is over. The API accepts each token once and ends the
 * session when it sees one again, so requests that arrive together share a single swap.
 */
export function swapTokens(refreshToken: string, visitor?: string): Promise<TokenPair | null> {
  const running = swaps.get(refreshToken);
  if (running) return running;

  const swap = requestSwap(refreshToken, visitor);
  swaps.set(refreshToken, swap);
  swap.then(
    () => setTimeout(() => swaps.delete(refreshToken), SWAP_MEMORY_MS),
    () => swaps.delete(refreshToken),
  );
  return swap;
}

async function requestSwap(refreshToken: string, visitor?: string): Promise<TokenPair | null> {
  const response = await postJson("auth/refresh", { refreshToken }, visitor);
  if (response.ok) return (await response.json()) as TokenPair;
  if (response.status === 401) return null;
  throw new Error(`Session refresh answered ${response.status}`);
}
