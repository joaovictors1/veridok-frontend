import { webcrypto } from "node:crypto";
import { describe, expect, it } from "vitest";
import { sha256, sha256Async, sha256Text } from "../sha256";

async function reference(bytes: Uint8Array): Promise<string> {
  const digest = await webcrypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

describe("sha256", () => {
  it("matches the known vectors", () => {
    expect(sha256Text("")).toBe("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
    expect(sha256Text("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });

  it("matches Web Crypto across padding boundaries", async () => {
    for (const n of [0, 55, 56, 64, 1000]) {
      const bytes = Uint8Array.from({ length: n }, (_, i) => (i * 31 + 7) & 0xff);
      expect(sha256(bytes)).toBe(await reference(bytes));
    }
  });

  it("hashes UTF-8 text", async () => {
    const text = "Conclusão: íntegro — versão 2";
    expect(sha256Text(text)).toBe(await reference(new TextEncoder().encode(text)));
  });

  it("has an async variant that gives the same digest", async () => {
    const bytes = new TextEncoder().encode("laudo");
    expect(await sha256Async(bytes.buffer)).toBe(sha256(bytes));
  });
});
