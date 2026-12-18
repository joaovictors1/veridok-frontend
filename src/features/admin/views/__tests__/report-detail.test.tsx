// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui";
import { demoStore } from "@/store/demo-store";
import { ReportDetailView } from "../report-detail-view";

const params = vi.hoisted(() => ({ id: "" }));
vi.mock("next/navigation", () => ({
  useParams: () => params,
  useRouter: () => ({ push: vi.fn(), back: vi.fn() }),
  usePathname: () => "/admin/reports",
}));
const download = vi.hoisted(() => ({ bytes: vi.fn(), text: vi.fn() }));
vi.mock("@/lib/download", () => ({ downloadBytes: download.bytes, downloadText: download.text }));

function reset() {
  demoStore.reviewing = {};
  demoStore.setRole("owner");
}

const documentsReport = () =>
  demoStore.db.reports.find((r) => r.versions.length === 1 && demoStore.areaOfCase(r.caseId) === "documentos")!;
const actions = (name: string) => demoStore.db.accessLog.filter((e) => e.action === name);

function renderView(id: string) {
  params.id = id;
  return render(
    <ToastProvider>
      <ReportDetailView />
    </ToastProvider>,
  );
}

describe("report detail: review", () => {
  beforeEach(reset);
  afterEach(() => {
    cleanup();
    download.bytes.mockReset();
  });

  it("logs the start, and leaving the page logs the end once", () => {
    const report = documentsReport();
    const started = actions("Revisão de laudo iniciada").length;
    const ended = actions("Revisão encerrada sem alterações").length;
    const view = renderView(report.id);
    fireEvent.click(screen.getByRole("button", { name: "Revisar laudo" }));
    expect(actions("Revisão de laudo iniciada")).toHaveLength(started + 1);
    view.unmount();
    expect(actions("Revisão encerrada sem alterações")).toHaveLength(ended + 1);
  });

  it("saves version 2 and keeps version 1 as replaced", () => {
    const report = documentsReport();
    const ended = actions("Revisão encerrada sem alterações").length;
    const view = renderView(report.id);
    fireEvent.click(screen.getByRole("button", { name: "Revisar laudo" }));
    fireEvent.change(screen.getByLabelText("Seção 07 · Confronto"), { target: { value: "Confronto refeito." } });
    fireEvent.change(screen.getByLabelText("Justificativa da revisão"), {
      target: { value: "Original entregue depois." },
    });
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "Salvar nova versão" }));
    });
    const versions = screen.getByRole("region", { name: "Versões do laudo" });
    expect(within(versions).getByText("Versão 2 · Vigente")).toBeTruthy();
    expect(within(versions).getByText(/Versão 1 · Substituída em/)).toBeTruthy();
    view.unmount();
    expect(actions("Revisão encerrada sem alterações")).toHaveLength(ended);
  });

  it("lets an expert of the same area open and review a report issued by someone else", () => {
    demoStore.setRole("expert"); // Ana: documentos
    const other = demoStore.db.reports.find(
      (r) => r.expert !== demoStore.session.actor && demoStore.areaOfCase(r.caseId) === "documentos",
    )!;
    renderView(other.id);
    expect(screen.getByRole("button", { name: "Revisar laudo" })).toBeTruthy();
  });

  it("asks before discarding a review with changes", () => {
    const report = documentsReport();
    const ended = actions("Revisão encerrada sem alterações").length;
    renderView(report.id);
    fireEvent.click(screen.getByRole("button", { name: "Revisar laudo" }));
    fireEvent.change(screen.getByLabelText("Seção 07 · Confronto"), { target: { value: "Alterado." } });
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.getByRole("heading", { name: "Descartar a revisão?" })).toBeTruthy();
    expect(screen.getByLabelText("Seção 07 · Confronto")).toHaveProperty("value", "Alterado.");
    expect(actions("Revisão encerrada sem alterações")).toHaveLength(ended);
    fireEvent.click(screen.getByRole("button", { name: "Descartar" }));
    expect(actions("Revisão encerrada sem alterações")).toHaveLength(ended + 1);
  });

  it("hides the review button from an expert of another area", () => {
    const medical = demoStore.db.reports.find((r) => demoStore.areaOfCase(r.caseId) === "medica")!;
    renderView(medical.id);
    expect(screen.queryByRole("button", { name: "Revisar laudo" })).toBeNull();
  });

  it("downloads the real PDF of a version and logs it", () => {
    const report = demoStore.db.reports.find((r) => r.versions.length === 2)!;
    renderView(report.id);
    const versions = screen.getByRole("region", { name: "Versões do laudo" });
    fireEvent.click(within(versions).getAllByRole("button", { name: /Baixar PDF/ })[0]);
    expect(download.bytes).toHaveBeenCalledWith(`laudo_${report.id}_v2.pdf`, expect.any(Uint8Array));
    expect(actions("Download de laudo").at(-1)!.detail).toContain(`laudo_${report.id}_v2.pdf`);
  });
});
