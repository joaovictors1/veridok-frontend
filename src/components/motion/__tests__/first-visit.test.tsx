// @vitest-environment happy-dom
import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { CountUp } from "../count-up";
import { resetVisited } from "../first-visit";

describe("counters on a page seen before", () => {
  beforeEach(() => resetVisited());

  it("count from zero on the first visit and show the final value when the page comes back", () => {
    const first = render(<CountUp value="R$ 1.480" />);
    expect(first.container.querySelector("[aria-hidden]")?.textContent).toBe("R$ 0");
    first.unmount();

    const again = render(<CountUp value="R$ 1.480" />);
    expect(again.container.querySelector("[aria-hidden]")?.textContent).toBe("R$ 1.480");
  });
});
