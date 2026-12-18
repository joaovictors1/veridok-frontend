// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui";
import { demoStore } from "@/store/demo-store";
import { CaseDetailView } from "../views/case-detail-view";
import { CasesView } from "../views/cases-view";
import { FinanceView } from "../views/finance-view";

const medical = demoStore.db.cases.find((c) => c.specialty === "medica")!;
vi.mock("next/navigation", () => ({
  useParams: () => ({ id: demoStore.db.cases.find((c) => c.specialty === "medica")!.id }),
  useRouter: () => ({ push: vi.fn(), back: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/admin/cases",
  useSearchParams: () => new URLSearchParams(),
}));

const GRAFO = /grafot|escrita|Autêntica|Peça questionada/i;
const textOf = (ui: React.ReactElement) => render(<ToastProvider>{ui}</ToastProvider>).container.textContent ?? "";

describe("no handwriting copy outside documents", () => {
  afterEach(cleanup);

  it("the medical case page", () => {
    expect(textOf(<CaseDetailView />)).not.toMatch(GRAFO);
  });

  it("the medical case's row in the case list", () => {
    textOf(<CasesView />);
    fireEvent.click(screen.getByRole("button", { name: /^Todos/ }));
    const text = document.body.textContent ?? "";
    const row = [...document.querySelectorAll("tr")].find((tr) => tr.textContent?.includes(medical.id));
    expect(text).toContain(medical.id);
    expect(row?.textContent ?? "").not.toMatch(GRAFO);
  });

  it("the medical case's payment in finance", () => {
    textOf(<FinanceView />);
    const payment = demoStore.db.payments.find((p) => p.caseId === medical.id)!;
    const row = [...document.querySelectorAll("tr")].find((tr) => tr.textContent?.includes(payment.id));
    expect(row?.textContent ?? "").not.toMatch(GRAFO);
  });
});
