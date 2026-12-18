import { describe, expect, it } from "vitest";
import { canHash, diffMask, formatBytes, sha256Hex } from "../integrity";

describe("integrity", () => {
  it("calcula SHA-256 conhecido", async () => {
    expect(await sha256Hex("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    expect(await sha256Hex("")).toBe("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
    expect(await sha256Hex(new TextEncoder().encode("abc").buffer)).toBe(await sha256Hex("abc"));
  });

  it("marca os caracteres diferentes", () => {
    expect(diffMask("abcd", "abzd")).toEqual([false, false, true, false]);
  });

  it("formata tamanhos em pt-BR", () => {
    expect([formatBytes(0), formatBytes(1536), formatBytes(5 * 1024 ** 2)]).toEqual(["0 B", "1,5 KB", "5 MB"]);
  });

  it("sabe se o navegador calcula hash", () => {
    expect(canHash()).toBe(true);
  });
});
