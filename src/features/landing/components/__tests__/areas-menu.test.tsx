// @vitest-environment happy-dom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AreasMenu } from "../areas-menu";

const button = () => screen.getByRole("button", { name: "Áreas" });

describe("AreasMenu", () => {
  it("abre o painel com todas as áreas e especialidades", async () => {
    render(<AreasMenu variant="bar" />);
    expect(button().getAttribute("aria-expanded")).toBe("false");
    await userEvent.click(button());
    expect(button().getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("link", { name: "Cálculos judiciais" }).getAttribute("href")).toBe("#area-calculos");
    expect(screen.getByRole("link", { name: "Liquidação de sentença cível" }).getAttribute("href")).toBe(
      "#especialidade-civel",
    );
    expect(screen.getByRole("link", { name: "Perícia médica" }).getAttribute("href")).toBe("#area-medica");
    expect(screen.getByRole("link", { name: "Ver todas as áreas" }).getAttribute("href")).toBe("#areas");
    // 6 areas + the 6 specialties of the two composite areas + "see all"
    expect(screen.getAllByRole("link")).toHaveLength(13);
  });

  it("fecha com Esc e devolve o foco ao botão", async () => {
    render(<AreasMenu variant="bar" />);
    await userEvent.click(button());
    screen.getByRole("link", { name: "Forense digital" }).focus();
    await userEvent.keyboard("{Escape}");
    expect(button().getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(button());
  });

  it("fecha ao clicar fora, ao clicar num link e quando o foco sai do menu", async () => {
    const onNavigate = vi.fn();
    render(
      <>
        <AreasMenu variant="bar" onNavigate={onNavigate} />
        <a href="#fora">fora</a>
      </>,
    );
    await userEvent.click(button());
    fireEvent.pointerDown(document.body);
    expect(button().getAttribute("aria-expanded")).toBe("false");

    await userEvent.click(button());
    await userEvent.click(screen.getByRole("link", { name: "Papiloscopia" }));
    expect(button().getAttribute("aria-expanded")).toBe("false");
    expect(onNavigate).toHaveBeenCalledTimes(1);

    await userEvent.click(button());
    fireEvent.focusOut(button(), { relatedTarget: screen.getByRole("link", { name: "fora" }) });
    expect(button().getAttribute("aria-expanded")).toBe("false");
  });

  it("avisa quando abre e fecha", async () => {
    const onOpenChange = vi.fn();
    render(<AreasMenu variant="bar" onOpenChange={onOpenChange} />);
    await userEvent.click(button());
    await userEvent.click(button());
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("abre ao passar o mouse e fecha um instante depois de sair", async () => {
    render(<AreasMenu variant="bar" />);
    const root = button().parentElement!;
    fireEvent.pointerEnter(root, { pointerType: "mouse" });
    await waitFor(() => expect(button().getAttribute("aria-expanded")).toBe("true"));
    fireEvent.pointerLeave(root, { pointerType: "mouse" });
    expect(button().getAttribute("aria-expanded")).toBe("true"); // not instantly: crossing the gap to the panel
    await waitFor(() => expect(button().getAttribute("aria-expanded")).toBe("false"));
  });

  it("voltar ao menu antes do prazo cancela o fechamento", async () => {
    render(<AreasMenu variant="bar" />);
    const root = button().parentElement!;
    fireEvent.pointerEnter(root, { pointerType: "mouse" });
    await waitFor(() => expect(button().getAttribute("aria-expanded")).toBe("true"));
    fireEvent.pointerLeave(root, { pointerType: "mouse" });
    fireEvent.pointerEnter(root, { pointerType: "mouse" });
    await new Promise((r) => setTimeout(r, 400));
    expect(button().getAttribute("aria-expanded")).toBe("true");
  });

  it("o clique logo depois do hover não fecha o painel que acabou de abrir", async () => {
    render(<AreasMenu variant="bar" />);
    fireEvent.pointerEnter(button().parentElement!, { pointerType: "mouse" });
    await waitFor(() => expect(button().getAttribute("aria-expanded")).toBe("true"));
    fireEvent.click(button());
    expect(button().getAttribute("aria-expanded")).toBe("true");
  });

  it("toque não abre por hover, e o menu do celular nunca abre por hover", async () => {
    const { unmount } = render(<AreasMenu variant="bar" />);
    fireEvent.pointerEnter(button().parentElement!, { pointerType: "touch" });
    await new Promise((r) => setTimeout(r, 250));
    expect(button().getAttribute("aria-expanded")).toBe("false");
    unmount();
    render(<AreasMenu variant="overlay" />);
    fireEvent.pointerEnter(button().parentElement!, { pointerType: "mouse" });
    await new Promise((r) => setTimeout(r, 250));
    expect(button().getAttribute("aria-expanded")).toBe("false");
  });
});
