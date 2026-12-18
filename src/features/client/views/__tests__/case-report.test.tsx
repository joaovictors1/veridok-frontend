// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui";
import { DEMO_CLIENT_ID } from "@/data/seed";
import { clientTimeline } from "@/lib/client-case";
import { demoStore } from "@/store/demo-store";
import { CaseCard } from "../../components/case-card";
import { CaseDetailView } from "../case-detail-view";

const revised = demoStore.db.reports.find(
  (r) => r.versions.length === 2 && demoStore.caseById(r.caseId)!.userId === DEMO_CLIENT_ID,
)!;
vi.mock("next/navigation", () => ({
  useParams: () => ({
    id: demoStore.db.reports.find((r) => r.versions.length === 2 && demoStore.caseById(r.caseId)!.userId === "u-001")!
      .caseId,
  }),
  useRouter: () => ({ push: vi.fn(), back: vi.fn() }),
  usePathname: () => "/client/cases",
}));
const download = vi.hoisted(() => ({ bytes: vi.fn() }));
vi.mock("@/lib/download", () => ({ downloadBytes: download.bytes, downloadText: vi.fn() }));

afterEach(cleanup);

describe("client case page: revised report", () => {
  it("says the report was revised, lists both versions and downloads the current one", () => {
    render(
      <ToastProvider>
        <CaseDetailView />
      </ToastProvider>,
    );
    const panel = screen.getByRole("region", { name: "Laudo" });
    expect(within(panel).getByText(/Laudo revisado em/)).toBeTruthy();
    expect(within(panel).getByText(/versão 2 vigente/)).toBeTruthy();
    expect(within(panel).getByText(/A versão anterior continua registrada\./)).toBeTruthy();
    fireEvent.click(within(panel).getByRole("button", { name: "Baixar laudo (PDF)" }));
    expect(download.bytes).toHaveBeenCalledWith(`laudo_${revised.id}_v2.pdf`, expect.any(Uint8Array));
    const entry = demoStore.db.accessLog.at(-1)!;
    expect(entry).toMatchObject({
      actor: demoStore.user(DEMO_CLIENT_ID)!.name,
      role: "client",
      action: "Download de laudo",
      detail: `laudo_${revised.id}_v2.pdf · ${revised.caseId}`,
    });
    fireEvent.click(within(panel).getByRole("button", { name: "Baixar versão 1" }));
    expect(download.bytes).toHaveBeenLastCalledWith(`laudo_${revised.id}_v1.pdf`, expect.any(Uint8Array));
    expect(screen.getByRole("region", { name: "Verificar autenticidade" })).toBeTruthy();
  });

  it("marks the case card of a revised report", () => {
    render(
      <ToastProvider>
        <CaseCard record={demoStore.caseById(revised.caseId)!} onSupplement={() => {}} />
      </ToastProvider>,
    );
    expect(screen.getByText("Laudo revisado")).toBeTruthy();
  });

  it("shows the revision in the timeline without the internal review lines", () => {
    const record = demoStore.caseById(revised.caseId)!;
    const texts = clientTimeline(record.custody).map((e) => e.text);
    expect(texts).toContain("Laudo revisado — versão 2 vigente");
    expect(texts.some((t) => t.startsWith("Revisão do laudo"))).toBe(false);
    expect(texts.some((t) => t.includes("Justificativa"))).toBe(false);
  });
});
