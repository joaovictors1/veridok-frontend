"use client";

import { Button, DataTable, PageHeader, Panel, StatCard, StatGrid, StatusPill, useToast } from "@/components/ui";
import { FILE_TYPE_LABELS } from "@/lib/constants";
import { formatDate, shortHash } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import type { CaseFile } from "@/types/domain";

export function IntegrityView() {
  const store = useDemoStore();
  const toast = useToast();
  const files = store.db.files.slice().sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));
  const verified = files.filter((f) => store.checks[f.id]).length;
  const diverging = files.filter((f) => store.checks[f.id] && !store.checks[f.id].ok).length;
  const running = Object.keys(store.verifying).length > 0;

  async function verifyAll() {
    const results = await store.verifyFiles(files.map((f) => f.id));
    const bad = results.filter((r) => !r.ok).length;
    if (bad) toast(`${bad} arquivo(s) com divergência.`, "error");
    else toast("Todos os arquivos íntegros.");
  }

  return (
    <>
      <PageHeader
        title="Integridade de arquivos"
        description="Todos os arquivos recebidos e laudos emitidos, com o hash SHA-256 registrado no momento do recebimento."
        actions={
          <Button onClick={verifyAll} disabled={running}>
            Verificar todos
          </Button>
        }
      />
      <StatGrid>
        <StatCard value={files.length} label="arquivos sob custódia" />
        <StatCard value={verified} label="verificados nesta sessão" />
        <StatCard value={diverging} label="divergências" highlight={diverging > 0} />
      </StatGrid>
      <Panel padded={false}>
        <DataTable<CaseFile>
          caption="Arquivos sob custódia"
          rows={files}
          rowKey={(f) => f.id}
          columns={[
            { header: "Arquivo", cell: (f) => f.name },
            { header: "Caso", cell: (f) => <span className="mono">{f.caseId}</span> },
            { header: "Tipo", cell: (f) => FILE_TYPE_LABELS[f.type] },
            { header: "Recebido em", cell: (f) => <span className="mono">{formatDate(f.receivedAt, true)}</span> },
            { header: "SHA-256", cell: (f) => <span className="mono" style={{ fontSize: "0.8125rem", color: "var(--graphite)" }}>{shortHash(f.sha256)}</span> },
            {
              header: "Última verificação",
              cell: (f) => {
                const check = store.checks[f.id];
                if (store.verifying[f.id]) return <span style={{ color: "var(--graphite)" }}>Recalculando…</span>;
                if (!check) return <span style={{ color: "var(--graphite)" }}>—</span>;
                const time = formatDate(check.checkedAt, true).slice(11);
                return check.ok ? (
                  <StatusPill label={`✓ Íntegro · ${time}`} tone="green" />
                ) : (
                  <StatusPill label={`✕ Divergente · ${time}`} tone="red" />
                );
              },
            },
          ]}
        />
      </Panel>
    </>
  );
}
