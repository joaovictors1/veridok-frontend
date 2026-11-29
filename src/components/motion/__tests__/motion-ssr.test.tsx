// @vitest-environment node
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { CountUp } from "../count-up";
import { Stagger, StaggerItem } from "../stagger";
import { useSafeReducedMotion } from "../use-safe-reduced-motion";

/** Pretend the visitor has "reduce motion" on, as a browser would report it. */
function preferReducedMotion() {
  (globalThis as unknown as { window: unknown }).window = {
    matchMedia: () => ({ matches: true, addEventListener() {}, removeEventListener() {} }),
  };
}
afterEach(() => {
  delete (globalThis as unknown as { window?: unknown }).window;
});

function Probe() {
  return <span>{String(useSafeReducedMotion())}</span>;
}

describe("server render under reduced motion", () => {
  it("reads 'no preference' on the server so the first client render matches it", () => {
    preferReducedMotion();
    expect(renderToString(<Probe />)).toContain("false");
  });

  it("marks entrance items so a CSS guard can show them before hydration", () => {
    const html = renderToString(
      <Stagger>
        <StaggerItem>conteúdo</StaggerItem>
      </Stagger>,
    );
    expect(html).toContain('data-motion="enter"');
  });

  it("gives screen readers the final value of a counter as real text", () => {
    const html = renderToString(<CountUp value="R$ 1.480" />);
    expect(html).toMatch(/<span class="sr-only">R\$ 1\.480<\/span>/);
  });
});
