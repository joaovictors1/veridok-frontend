import { describe, expect, it } from "vitest";
import { diffParts } from "../request-triage";

describe("diffParts", () => {
  it("marks only the characters that changed", () => {
    expect(diffParts("123.456.789-00", "123.456.789-09")).toEqual({
      prefix: "123.456.789-0",
      changed: "9",
      suffix: "",
    });
  });

  it("marks an insertion in the middle", () => {
    expect(diffParts("Cooperativa Crédito", "Cooperativa Agreste Crédito")).toEqual({
      prefix: "Cooperativa ",
      changed: "Agreste ",
      suffix: "Crédito",
    });
  });

  it("returns the whole value when nothing is shared", () => {
    expect(diffParts("", "novo@email.com").changed).toBe("novo@email.com");
  });
});
