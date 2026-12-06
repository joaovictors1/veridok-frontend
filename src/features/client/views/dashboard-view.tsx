"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Stagger, StaggerItem } from "@/components/motion";
import { Alert, Button, Panel, useToast } from "@/components/ui";
import { stageOfCase } from "@/lib/case-flow";
import { SERVICE_LABELS } from "@/lib/constants";
import { DEMO_CLIENT_ID } from "@/data/seed";
import { pluralize } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import { CaseCard } from "../components/case-card";
import { CaseLetter, pickLetterCase } from "../components/case-letter";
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
  const letterCase = pickLetterCase(cases, (c) => stageOfCase(c, store.db.payments));
  const files = cases.flatMap((c) => c.fileIds.map((id) => store.fileById(id)!));

  const inProgress = cases.filter((c) => c.status !== "delivered").length;
  const reports = cases.filter((c) => store.reportOfCase(c.id)).length;

  return (
    <Stagger>
      <StaggerItem>
        {letterCase ? (
          <CaseLetter
            record={letterCase}
            greeting={
              <>
                Olá, {user.name.split(" ")[0]} · caso <span className="mono">{letterCase.id}</span> ·{" "}
                {SERVICE_LABELS[letterCase.service]}
              </>
            }
            files={files}
            onSupplement={supplement.open}
          />
        ) : (
          <section className={styles.welcome}>
            <h1>Olá, {user.name.split(" ")[0]}.</h1>
            <p>Você ainda não enviou nenhum caso. Quando enviar, ele aparece aqui com a etapa e o que fazer.</p>
          </section>
        )}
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
        <div className={styles.strip}>
          <Link href="/client/cases" className={styles.count}>
            <b>
              {inProgress} {pluralize(inProgress, "caso", "casos")}
            </b>
            <span>em andamento</span>
          </Link>
          <Link href="/client/cases" className={styles.count}>
            <b>
              {reports} {pluralize(reports, "laudo", "laudos")}
            </b>
            <span>{pluralize(reports, "disponível para baixar", "disponíveis para baixar")}</span>
          </Link>
          <section className={styles.cta}>
            <div>
              <h2>Enviar um novo caso</h2>
              <p>Seus dados de cadastro já vêm preenchidos.</p>
            </div>
            <Button variant="light" size="sm" href="/#solicitar">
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
