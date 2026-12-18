// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { draftContent } from "@/data/report-drafts";
import { ReportEditor } from "../report-editor";

afterEach(cleanup);

describe("ReportEditor", () => {
  it("enables saving a review only after a change and a 15-character justification", () => {
    const onSubmit = vi.fn();
    render(
      <ReportEditor
        mode="review"
        service="report"
        specialty="grafotecnica"
        initial={{ conclusion: "positive", content: draftContent("report", "grafotecnica", "positive") }}
        onSubmit={onSubmit}
        onCancel={() => {}}
      />,
    );
    const save = screen.getByRole("button", { name: "Salvar nova versão" });
    expect(save).toHaveProperty("disabled", true);

    fireEvent.change(screen.getByLabelText("Seção 07 · Confronto"), { target: { value: "Novo confronto." } });
    expect(save).toHaveProperty("disabled", true);
    fireEvent.change(screen.getByLabelText("Justificativa da revisão"), { target: { value: "curta" } });
    expect(save).toHaveProperty("disabled", true);
    fireEvent.change(screen.getByLabelText("Justificativa da revisão"), {
      target: { value: "Original entregue depois." },
    });
    expect(save).toHaveProperty("disabled", false);

    fireEvent.click(save);
    const value = onSubmit.mock.calls[0][0];
    expect(value.justification).toBe("Original entregue depois.");
    expect(value.content.sections.find((s: { key: string }) => s.key === "confronto").body).toBe("Novo confronto.");
  });

  it("shows the medical sections and no degree", () => {
    render(
      <ReportEditor
        mode="issue"
        service="report"
        specialty="medica"
        initial={{ conclusion: "positive", content: draftContent("report", "medica", "positive") }}
        onSubmit={() => {}}
        onCancel={() => {}}
      />,
    );
    expect(screen.getByLabelText("Seção 04 · Histórico e documentos médicos")).toBeTruthy();
    expect(screen.getByLabelText("Seção 05 · Exame pericial")).toBeTruthy();
    expect(screen.queryByLabelText("Grau")).toBeNull();
    expect(screen.getByText("Uma revisão gera nova versão; a anterior fica guardada.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Emitir laudo" })).toBeTruthy();
  });

  it("issues only after the confirmation box", () => {
    const onSubmit = vi.fn();
    render(
      <ReportEditor
        mode="issue"
        service="report"
        specialty="grafotecnica"
        initial={{ conclusion: "positive", content: draftContent("report", "grafotecnica", "positive") }}
        onSubmit={onSubmit}
        onCancel={() => {}}
      />,
    );
    const issue = screen.getByRole("button", { name: "Emitir laudo" });
    expect(issue).toHaveProperty("disabled", true);
    fireEvent.click(screen.getByRole("checkbox", { name: /Conferi o exame/ }));
    fireEvent.click(issue);
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onSubmit.mock.calls[0][0].content.degree).toBe("limited");
  });

  it("rewrites the untouched draft when the result changes before issuing", () => {
    const onSubmit = vi.fn();
    render(
      <ReportEditor
        mode="issue"
        service="report"
        specialty="grafotecnica"
        initial={{ conclusion: "positive", content: draftContent("report", "grafotecnica", "positive") }}
        onSubmit={onSubmit}
        onCancel={() => {}}
      />,
    );
    fireEvent.change(screen.getByLabelText("Resultado"), { target: { value: "negative" } });
    expect(screen.getByLabelText("Frase-título")).toHaveProperty(
      "value",
      draftContent("report", "grafotecnica", "negative").headline,
    );
    fireEvent.click(screen.getByRole("checkbox", { name: /Conferi o exame/ }));
    fireEvent.click(screen.getByRole("button", { name: "Emitir laudo" }));
    expect(onSubmit.mock.calls[0][0]).toEqual({
      conclusion: "negative",
      content: draftContent("report", "grafotecnica", "negative"),
    });
  });

  it("keeps the expert's own text when the result changes after editing", () => {
    render(
      <ReportEditor
        mode="issue"
        service="report"
        specialty="grafotecnica"
        initial={{ conclusion: "positive", content: draftContent("report", "grafotecnica", "positive") }}
        onSubmit={() => {}}
        onCancel={() => {}}
      />,
    );
    fireEvent.change(screen.getByLabelText("Frase-título"), { target: { value: "Texto do perito" } });
    fireEvent.change(screen.getByLabelText("Resultado"), { target: { value: "negative" } });
    expect(screen.getByLabelText("Frase-título")).toHaveProperty("value", "Texto do perito");
    expect(screen.getByText(/O texto foi escrito para outro resultado/)).toBeTruthy();
  });
});
