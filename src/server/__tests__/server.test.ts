import { afterEach, describe, expect, it, vi } from "vitest";
import { safeNext } from "@/features/auth/session";
import { isSameOrigin, visitorAddress } from "../api";
import { swapTokens } from "../session";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));
afterEach(() => vi.unstubAllGlobals());

describe("session", () => {
  it("swaps each refresh token once, however many requests need it", async () => {
    const fetched = vi.fn(async () => Response.json({ accessToken: "novo" }));
    vi.stubGlobal("fetch", fetched);
    const swaps = await Promise.all([swapTokens("t1"), swapTokens("t1")]);
    expect(await swapTokens("t1")).toBe(swaps[0]);
    expect(fetched).toHaveBeenCalledTimes(1);
  });

  it("tells a finished session from an API that is only busy, and tries again after that", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(null, { status: 401 })),
    );
    expect(await swapTokens("t2")).toBeNull();

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(null, { status: 503 })),
    );
    await expect(swapTokens("t3")).rejects.toThrow("503");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ accessToken: "ok" })),
    );
    expect(await swapTokens("t3")).toEqual({ accessToken: "ok" });
  });
});

describe("requests from the browser", () => {
  it("trusts only the address our own proxy wrote", () => {
    expect(visitorAddress(new Headers({ "x-forwarded-for": "1.1.1.1, 200.0.0.7" }))).toBe("200.0.0.7");
    expect(visitorAddress(new Headers())).toBeUndefined();
  });

  it("refuses another site", () => {
    const from = (headers: Record<string, string>) => isSameOrigin(new Request("https://v.test/api", { headers }));
    expect(from({ "sec-fetch-site": "same-origin" })).toBe(true);
    expect(from({ "sec-fetch-site": "cross-site" })).toBe(false);
    expect(from({ host: "v.test", origin: "https://v.test" })).toBe(true);
    expect(from({ host: "v.test", origin: "https://outro.test" })).toBe(false);
  });

  it("after signing in, goes only to pages of the client area", () => {
    expect(safeNext("/client/cases/abc-1")).toBe("/client/cases/abc-1");
    for (const next of [
      "https://outro.test",
      "//outro.test",
      "/client/../admin",
      "/client//outro.test\\",
      "/admin",
      undefined,
    ])
      expect(safeNext(next)).toBeUndefined();
  });
});
