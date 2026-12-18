// @vitest-environment happy-dom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RequestSection } from "../request-section";

describe("RequestSection", () => {
  it("has no photograph and lists what happens next", () => {
    const { container } = render(
      <RequestSection service="" onServiceChange={() => {}} serviceFieldRef={{ current: null }} />,
    );
    expect(container.querySelector("img")).toBeNull();
    const list = screen.getByRole("list", { name: "O que acontece depois" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(4);
  });

  it("offers WhatsApp and phone beside the form, and keeps documents out of chat", () => {
    render(<RequestSection service="" onServiceChange={() => {}} serviceFieldRef={{ current: null }} />);
    const whatsapp = screen.getByRole("link", { name: /Conversar no WhatsApp/ });
    expect(whatsapp.getAttribute("href")).toMatch(/^https:\/\/wa\.me\/5579998727065\?text=/);
    expect(screen.getByRole("link", { name: /3302-1078/ }).getAttribute("href")).toBe("tel:+557933021078");
    expect(screen.getByRole("link", { name: "área do cliente" }).getAttribute("href")).toBe("/client/login");
  });

  it("asks for name, e-mail, mobile, profile, service and context", () => {
    render(<RequestSection service="" onServiceChange={() => {}} serviceFieldRef={{ current: null }} />);
    expect(screen.getByLabelText("E-mail", { selector: "input[type=email]" })).toBeTruthy();
    for (const label of [/^Nome/, /Celular com WhatsApp/, /^Perfil/, /^Serviço/, /O que precisa ser esclarecido/])
      expect(screen.getByLabelText(label)).toBeTruthy();
    expect(screen.getByRole("group", { name: /Como prefere o retorno/ })).toBeTruthy();
  });

  it("starts the service list with 'not sure yet' and groups the rest", () => {
    render(<RequestSection service="" onServiceChange={() => {}} serviceFieldRef={{ current: null }} />);
    const select = screen.getByLabelText(/^Serviço/) as HTMLSelectElement;
    expect(select.options[1].textContent).toMatch(/Ainda não sei/);
    expect([...select.querySelectorAll("optgroup")].map((g) => g.label)).toEqual([
      "Serviços",
      "Cálculos judiciais",
      "Documentos e identificação",
      "Perícia médica",
      "Forense digital",
      "Perícia contábil",
      "Perícia ambiental",
    ]);
  });

  it("clears a field's error as soon as it changes", () => {
    render(<RequestSection service="" onServiceChange={() => {}} serviceFieldRef={{ current: null }} />);
    fireEvent.click(screen.getByRole("button", { name: "Simular solicitação" }));
    expect(screen.getByText("Informe seu nome.")).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/^Nome/), { target: { value: "Ana" } });
    expect(screen.queryByText("Informe seu nome.")).toBeNull();
    expect(screen.getByText("Informe seu e-mail.")).toBeTruthy();
  });

  it("shows a summary on success and keeps the answers when editing", () => {
    vi.useFakeTimers();
    render(<RequestSection service="report" onServiceChange={() => {}} serviceFieldRef={{ current: null }} />);
    fireEvent.change(screen.getByLabelText(/^Nome/), { target: { value: "Ana Souza" } });
    fireEvent.change(screen.getByLabelText("E-mail", { selector: "input[type=email]" }), {
      target: { value: "ana@exemplo.com" },
    });
    fireEvent.change(screen.getByLabelText(/Celular/), { target: { value: "(79) 99999-0000" } });
    fireEvent.change(screen.getByLabelText(/^Perfil/), { target: { value: "lawyer" } });
    fireEvent.change(screen.getByLabelText(/O que precisa/), { target: { value: "Laudo adverso." } });
    fireEvent.click(screen.getByRole("button", { name: "Simular solicitação" }));
    act(() => vi.advanceTimersByTime(1500));
    vi.useRealTimers();

    const result = screen.getByRole("status");
    expect(within(result).getByText("Advogado(a)")).toBeTruthy();
    expect(within(result).getByRole("link", { name: "Criar acesso à área do cliente" }).getAttribute("href")).toBe(
      "/client/register",
    );
    fireEvent.click(within(result).getByRole("button", { name: "Editar solicitação" }));
    expect((screen.getByLabelText(/^Nome/) as HTMLInputElement).value).toBe("Ana Souza");
    expect((screen.getByLabelText(/O que precisa/) as HTMLTextAreaElement).value).toBe("Laudo adverso.");
  });

  it("reveals the deadline date only when there is a deadline", () => {
    render(<RequestSection service="" onServiceChange={() => {}} serviceFieldRef={{ current: null }} />);
    expect(screen.queryByLabelText(/Data-limite/)).toBeNull();
    fireEvent.click(within(screen.getByRole("group", { name: /prazo processual/ })).getByLabelText("Sim"));
    expect(screen.getByLabelText(/Data-limite/)).toBeTruthy();
  });
});
