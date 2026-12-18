import { describe, expect, it } from "vitest";
import { AREAS } from "@/lib/areas";
import { draftContent } from "../report-drafts";

const SPECIALTIES = AREAS.flatMap((a) => a.specialties);
const FINDINGS = ["exame", "confronto", "achados", "discussao", "analise", "resultado", "diagnostico", "respostas"];

describe("draft content follows the conclusion", () => {
  it.each(SPECIALTIES)("%s: a negative or inconclusive report does not reuse the positive findings", (specialty) => {
    const positive = draftContent("report", specialty, "positive");
    for (const conclusion of ["negative", "inconclusive"] as const) {
      const other = draftContent("report", specialty, conclusion);
      expect(other.highlights).not.toEqual(positive.highlights);
      for (const section of other.sections.filter((s) => FINDINGS.includes(s.key))) {
        const same = positive.sections.find((s) => s.key === section.key)!;
        expect(section.body, `${specialty} ${conclusion} ${section.key}`).not.toBe(same.body);
      }
    }
  });

  it("a negative handwriting report never says the writing converges", () => {
    const text = JSON.stringify(draftContent("report", "grafotecnica", "negative"));
    expect(text).not.toMatch(/convergen/i);
  });
});
