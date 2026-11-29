"use client";

import { AlertCircle, ArrowRight, FileCheck2, Search } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion";
import { CustodySummary } from "@/components/shared/custody-summary";
import { Alert, Button, Panel, PageHeader, StatCard, StatGrid, useToast } from "@/components/ui";
import { DEMO_CLIENT_ID } from "@/data/seed";
import { pluralize } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import { CaseCard } from "../components/case-card";
import { useSupplementDialog } from "../components/supplement-dialog";
import styles from "./dashboard-view.module.css";

export function DashboardView() {
  const store = useDemoStore();
  const toast = useToast();
  const supplement = useSupplementDialog();

  const user = store.user(DEMO_CLIENT_ID)!;
  const cases = store.db.cases.filter((c) => c.userId === user.id).sort((a, b) => b.sentAt.localeCompare(a.sentAt));
  const requests = store.db.requests.filter((r) => r.userId === user.id);
  const awaiting = requests.filter((r) => r.status === "awaitingConfirmation");
  const insufficient = cases.find((c) => c.status === "insufficient");

  const inProgress = cases.filter((c) => c.status !== "delivered").length;
  const pendingCount = cases.filter((c) => c.status === "insufficient").length + awaiting.length;
  const reports = cases.filter((c) => store.reportOfCase(c.id)).length;
  const pendingHref = insufficient ? `/client/cases/${insufficient.id}` : "/client/requests";

  return (
    <Stagger>
      <StaggerItem>
        <PageHeader
          eyebrow="Painel do cliente"
          title={`Olá, ${user.name.split(" ")[0]}.`}
          description="Acompanhe suas perícias, envie novos casos sem preencher o cadastro outra vez e gerencie seus dados."
        />
      </StaggerItem>

      <StaggerItem>
        <StatGrid>
          <StatCard value={inProgress} label="casos em andamento" href="/client/cases" icon={<Search />} />
          <StatCard
            value={pendingCount}
            label={pendingCount === 1 ? "pendência sua" : "pendências suas"}
            href={pendingCount ? pendingHref : "/client/cases"}
            highlight={pendingCount > 0}
            icon={<AlertCircle />}
            tone="amber"
          />
          <StatCard
            value={reports}
            label={pluralize(reports, "laudo disponível", "laudos disponíveis")}
            href="/client/cases"
            icon={<FileCheck2 />}
            tone="green"
          />
        </StatGrid>
      </StaggerItem>

      {awaiting.map((r) => (
        <Alert key={r.id} tone="blue">
          <span>
            <strong>Confirme seu novo e-mail.</strong> Enviamos um link para {r.after}. Seu login só muda depois da
            confirmação.
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              store.confirmEmailChange(r.id);
              toast("E-mail confirmado. Seu novo login já está valendo.");
            }}
          >
            Simular clique no link
          </Button>
        </Alert>
      ))}

      <StaggerItem>
        <div className={styles.split}>
          <Panel
            title="Seus arquivos"
            subtitle="Cada envio recebe data, hora e código de integridade"
            actions={
              <Button size="sm" variant="outline" href="/client/cases">
                Ver casos
              </Button>
            }
          >
            <CustodySummary
              files={cases.flatMap((c) => c.fileIds.map((id) => store.fileById(id)!))}
              caption="arquivos idênticos ao que você enviou"
            />
          </Panel>
          <section className={styles.cta}>
            <div>
              <p className={styles.ctaEyebrow}>Nova solicitação</p>
              <h2>Enviar um novo caso</h2>
              <p>Seus dados de cadastro já estarão preenchidos. Basta descrever o novo caso e enviar os documentos.</p>
            </div>
            <Button variant="light" href="/#solicitar">
              Enviar novo caso
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
          </section>
        </div>
      </StaggerItem>

      <StaggerItem>
        <Panel
          title="Casos recentes"
          padded={false}
          actions={
            <Button size="sm" variant="outline" href="/client/cases">
              Ver todos
            </Button>
          }
        >
          {cases.map((c) => (
            <CaseCard key={c.id} record={c} inList onSupplement={supplement.open} />
          ))}
        </Panel>
      </StaggerItem>
      {supplement.dialog}
    </Stagger>
  );
}
