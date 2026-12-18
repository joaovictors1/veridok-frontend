// @vitest-environment happy-dom
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AreaFx } from "../area-fx";

describe("AreaFx", () => {
  it.each(["calculos", "documentos", "medica", "digital", "contabil", "ambiental"] as const)(
    "toda área tem um efeito decorativo (%s)",
    (area) => {
      const { container } = render(<AreaFx area={area} active />);
      const fx = container.firstElementChild!;
      expect(fx.getAttribute("aria-hidden")).toBe("true");
      expect(fx.childElementCount).toBeGreaterThan(0);
    },
  );
});
