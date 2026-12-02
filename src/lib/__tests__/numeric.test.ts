import { describe, expect, it } from "vitest";
import { formatNumeric, splitNumeric } from "@/lib/numeric";

describe("splitNumeric", () => {
  it("finds a pt-BR grouped number inside a currency string", () => {
    expect(splitNumeric("R$ 1.480")).toMatchObject({ prefix: "R$ ", number: 1480, suffix: "", decimals: 0 });
  });

  it("returns null number for text without digits", () => {
    expect(splitNumeric("—").number).toBeNull();
  });

  it("accepts plain numbers, including zero", () => {
    expect(splitNumeric(0).number).toBe(0);
    expect(splitNumeric(12).number).toBe(12);
  });

  it("keeps decimal places written with a comma", () => {
    expect(splitNumeric("R$ 2.825,50")).toMatchObject({ number: 2825.5, decimals: 2 });
  });
});

describe("formatNumeric", () => {
  it("rebuilds the original text at the final value", () => {
    expect(formatNumeric(splitNumeric("R$ 1.480"), 1480)).toBe("R$ 1.480");
    expect(formatNumeric(splitNumeric("R$ 2.825,50"), 2825.5)).toBe("R$ 2.825,50");
    expect(formatNumeric(splitNumeric("53 arquivos"), 53)).toBe("53 arquivos");
  });

  it("formats intermediate frames without NaN", () => {
    expect(formatNumeric(splitNumeric(5), 0)).toBe("0");
    expect(formatNumeric(splitNumeric("R$ 1.480"), 739.6)).toBe("R$ 740");
  });

  it("does not add grouping to numbers written without it", () => {
    expect(formatNumeric(splitNumeric("2026"), 2026)).toBe("2026");
  });
});
