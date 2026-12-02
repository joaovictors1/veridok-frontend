// @vitest-environment happy-dom
import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DataTable, type Column } from "../data-table";

interface Row {
  id: string;
  name: string;
}

const columns: Column<Row>[] = [{ header: "Nome", cell: (r) => r.name }];
const rowKey = (r: Row) => r.id;
const three: Row[] = [
  { id: "a", name: "Alfa" },
  { id: "b", name: "Beta" },
  { id: "c", name: "Gama" },
];

describe("DataTable", () => {
  it("keeps only the remaining row after rows are filtered out", async () => {
    const { rerender } = render(<DataTable columns={columns} rows={three} rowKey={rowKey} />);
    expect(screen.getAllByRole("row")).toHaveLength(4);

    rerender(<DataTable columns={columns} rows={[three[1]]} rowKey={rowKey} />);

    // Exiting rows stay mounted while their exit animation runs.
    expect(screen.getByText("Alfa")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.queryByText("Alfa")).not.toBeInTheDocument();
      expect(screen.queryByText("Gama")).not.toBeInTheDocument();
    });
    expect(screen.getByText("Beta")).toBeInTheDocument();
  });

  it("shows the illustration and message when there are no rows", async () => {
    const { container, rerender } = render(<DataTable columns={columns} rows={three} rowKey={rowKey} empty="Vazio" />);
    rerender(<DataTable columns={columns} rows={[]} rowKey={rowKey} empty="Vazio" />);
    await waitFor(() => expect(screen.getByText("Vazio")).toBeInTheDocument());
    expect(container.querySelector("svg")).not.toBeNull();
    await waitFor(() => expect(screen.queryByText("Alfa")).not.toBeInTheDocument());
  });
});
