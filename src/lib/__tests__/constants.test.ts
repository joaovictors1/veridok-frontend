import { CONCLUSION_TONE } from "../area-copy";
import { describe, expect, it } from "vitest";
import * as C from "@/lib/constants";

const labeledMaps = {
  CASE_STATUS: C.CASE_STATUS,
  CLIENT_CASE_STATUS: C.CLIENT_CASE_STATUS,
  REQUEST_STATUS: C.REQUEST_STATUS,
  CLIENT_REQUEST_STATUS: C.CLIENT_REQUEST_STATUS,
  PAYMENT_STATUS: C.PAYMENT_STATUS,
  USER_STATUS: C.USER_STATUS,
  MEMBER_STATUS: C.MEMBER_STATUS,
};

describe("status tones", () => {
  it("never use purple (brand rule: no violet)", () => {
    const tones = [
      ...Object.values(labeledMaps).flatMap((m) => Object.values(m).map(([, tone]) => tone)),
      ...Object.values(CONCLUSION_TONE),
    ];
    expect(tones).not.toContain("purple");
  });

  it("show 'Em exame' in blue", () => {
    expect(C.CASE_STATUS.examination).toEqual(["Em exame", "blue"]);
  });
});
