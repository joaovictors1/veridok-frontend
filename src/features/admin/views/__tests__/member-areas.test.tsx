// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui";
import { demoStore } from "@/store/demo-store";
import { MemberDetailView } from "../member-detail-view";

vi.mock("next/navigation", () => ({
  useParams: () => ({ id: "e-02" }),
  useRouter: () => ({ push: vi.fn(), back: vi.fn() }),
  usePathname: () => "/admin/team/e-02",
}));

function renderView() {
  return render(
    <ToastProvider>
      <MemberDetailView />
    </ToastProvider>,
  );
}

describe("member areas", () => {
  afterEach(() => {
    cleanup();
    demoStore.db.team.find((m) => m.id === "e-02")!.areas = ["documentos"];
  });

  it("lets the owner add an area to an expert", () => {
    renderView();
    const panel = screen.getByRole("group", { name: "Áreas de atuação" });
    fireEvent.click(screen.getByRole("checkbox", { name: "Forense digital" }));
    fireEvent.click(screen.getByRole("button", { name: "Salvar áreas" }));
    expect(demoStore.db.team.find((m) => m.id === "e-02")!.areas).toEqual(["documentos", "digital"]);
    expect(panel).toBeTruthy();
  });

  it("does not save an expert without areas", () => {
    renderView();
    fireEvent.click(screen.getByRole("checkbox", { name: "Documentos e identificação" }));
    expect(screen.getByRole("button", { name: "Salvar áreas" })).toHaveProperty("disabled", true);
    expect(screen.getByText("Um perito precisa atender ao menos uma área.")).toBeTruthy();
  });
});
