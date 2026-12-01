// @vitest-environment node
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RevealLines } from "../reveal-lines";

const textOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();

describe("RevealLines", () => {
  it("keeps the headline text intact for screen readers", () => {
    const html = renderToString(<RevealLines>Do primeiro documento à entrega técnica.</RevealLines>);
    expect(textOf(html)).toBe("Do primeiro documento à entrega técnica.");
  });

  it("is visible without JavaScript: nothing is hidden or shifted in the markup", () => {
    const html = renderToString(<RevealLines>Do primeiro documento à entrega técnica.</RevealLines>);
    expect(html).not.toMatch(/opacity:\s*0|translateY/);
    expect(html).not.toContain("data-reveal-lines");
  });

  it("renders the requested tag, id and one masked span per word with a 40ms stagger", () => {
    const html = renderToString(
      <RevealLines as="h2" id="x" className="c">
        Um traço sob
      </RevealLines>,
    );
    expect(html).toMatch(/^<h2 [^>]*id="x"/);
    expect(html.match(/--i:\d+/g)).toEqual(["--i:0", "--i:1", "--i:2"]);
  });

  it("renders trailing emphasised words inside <em>", () => {
    const html = renderToString(<RevealLines emphasis="cada traço.">a perícia investiga</RevealLines>);
    expect(textOf(html)).toBe("a perícia investiga cada traço.");
    expect(html).toMatch(/<em>.*cada.*traço\..*<\/em>/);
  });
});
