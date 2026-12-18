// @vitest-environment happy-dom
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { SiteHeader } from "../site-header";

function scrollTo(y: number) {
  Object.defineProperty(window, "scrollY", { value: y, configurable: true });
  // motion reads the scroll position from the document's scrolling element.
  Object.defineProperty(document.documentElement, "scrollTop", { value: y, configurable: true });
  Object.defineProperty(document.documentElement, "scrollHeight", { value: 5000, configurable: true });
  window.dispatchEvent(new Event("scroll"));
}

describe("SiteHeader", () => {
  it("troca o link Grafotécnica pelo menu Áreas", () => {
    render(<SiteHeader />);
    const nav = screen.getByRole("navigation", { name: "Principal" });
    const hrefs = [...nav.querySelectorAll("a")].map((a) => [a.textContent, a.getAttribute("href")]);
    expect(hrefs).not.toContainEqual(["Grafotécnica", "#servicos"]);
    expect(hrefs).toContainEqual(["Serviços", "#servicos"]);
    expect(screen.getAllByRole("button", { name: "Áreas" }).length).toBeGreaterThan(0);
  });

  it("não se esconde ao rolar com o menu Áreas aberto", async () => {
    render(<SiteHeader />);
    const header = document.querySelector("header")!;
    const nav = screen.getByRole("navigation", { name: "Principal" });
    const areas = nav.querySelector("button")!;

    // Control: closed menu, scrolling down hides the header.
    await act(async () => {
      scrollTo(400);
      await new Promise((r) => setTimeout(r, 50));
      scrollTo(900);
      await new Promise((r) => setTimeout(r, 50));
    });
    expect(header.dataset.mode).toBe("hidden");

    await act(async () => {
      scrollTo(300);
      await new Promise((r) => setTimeout(r, 50));
    });
    await userEvent.click(areas);
    await act(async () => {
      scrollTo(1200);
      await new Promise((r) => setTimeout(r, 50));
    });
    expect(header.dataset.mode).not.toBe("hidden");
  });

  it("no menu do celular, Esc fecha só a lista de áreas", async () => {
    render(<SiteHeader />);
    const menuButton = screen.getByRole("button", { name: "Abrir menu" });
    await userEvent.click(menuButton);
    const overlay = document.getElementById("mobile-menu")!;
    const areas = overlay.querySelector("button")!;
    await userEvent.click(areas);
    expect(areas.getAttribute("aria-expanded")).toBe("true");
    await userEvent.keyboard("{Escape}");
    expect(areas.getAttribute("aria-expanded")).toBe("false");
    expect(menuButton.getAttribute("aria-expanded")).toBe("true");
    await userEvent.keyboard("{Escape}");
    expect(menuButton.getAttribute("aria-expanded")).toBe("false");
  });
});
