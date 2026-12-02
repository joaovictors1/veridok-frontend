"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { DialogPresence, FormField, Input, Modal, Select, Textarea, selectOptions, useToast } from "@/components/ui";
import { CLIENT_FIELD_LABELS, FIELDS_REQUIRING_ATTACHMENT } from "@/lib/constants";
import { maskEmail } from "@/lib/format";
import { DEMO_CLIENT_ID } from "@/data/seed";
import { useDemoStore } from "@/store/use-demo-store";
import type { ChangeRequestType, ClientUser } from "@/types/domain";

const EDITABLE_FIELDS = (Object.keys(CLIENT_FIELD_LABELS) as ChangeRequestType[]).filter((k) => k !== "password");

function currentValue(user: ClientUser, field: string): string {
  const map: Record<string, string> = {
    phone: user.phone,
    email: user.email,
    qualification: user.qualification,
    barId: user.barId,
    name: user.name,
    document: user.document,
  };
  return map[field] || "—";
}

function RequestChangeDialog({ onClose }: { onClose: () => void }) {
  const store = useDemoStore();
  const toast = useToast();
  const router = useRouter();
  const user = store.user(DEMO_CLIENT_ID)!;
  const [field, setField] = useState<string>("phone");
  const needsAttachment = FIELDS_REQUIRING_ATTACHMENT.includes(field as ChangeRequestType);

  return (
    <Modal
      title="Solicitar alteração de cadastro"
      submitLabel="Enviar pedido"
      onClose={onClose}
      onSubmit={(data) => {
        const attachment = data.get("attachment");
        store.requestChange(DEMO_CLIENT_ID, {
          field,
          after: String(data.get("after") ?? ""),
          reason: String(data.get("reason") ?? ""),
          attachment: attachment instanceof File && attachment.name ? attachment.name : null,
        });
        toast(
          field === "email"
            ? "Pedido enviado. Se aprovado, você receberá um link de confirmação no novo e-mail."
            : "Pedido enviado para conferência.",
        );
        router.push("/client/requests");
      }}
    >
      <FormField label="Dado a alterar" hint={`Valor atual: ${currentValue(user, field)}`}>
        {(id) => (
          <Select id={id} value={field} onChange={(e) => setField(e.target.value)}>
            {selectOptions(EDITABLE_FIELDS.map((k) => [k, CLIENT_FIELD_LABELS[k]] as const))}
          </Select>
        )}
      </FormField>
      <FormField label="Novo valor">{(id) => <Input id={id} name="after" autoComplete="off" />}</FormField>
      <FormField label="Motivo">{(id) => <Textarea id={id} name="reason" />}</FormField>
      <FormField
        label="Documento comprobatório"
        hint={needsAttachment ? "Obrigatório para nome e CPF/CNPJ." : "Opcional."}
      >
        {(id) => <input id={id} name="attachment" type="file" />}
      </FormField>
      <p style={{ fontSize: "0.875rem", color: "var(--graphite)" }}>
        O pedido é conferido pela equipe antes de valer. Alterações não modificam laudos já emitidos.
      </p>
    </Modal>
  );
}

function PasswordDialog({ onClose }: { onClose: () => void }) {
  const store = useDemoStore();
  const toast = useToast();
  const user = store.user(DEMO_CLIENT_ID)!;

  return (
    <Modal
      title="Solicitar troca de senha"
      submitLabel="Solicitar"
      onClose={onClose}
      onSubmit={() => {
        const { alreadyOpen } = store.requestPasswordChange(DEMO_CLIENT_ID);
        toast(
          alreadyOpen
            ? "Você já tem um pedido de troca de senha em análise."
            : `Pedido enviado. Após a conferência, você receberá um link de redefinição em ${maskEmail(user.email)}.`,
          alreadyOpen ? "warning" : "ok",
        );
      }}
    >
      <p>
        Após a conferência, enviaremos um link para <strong>{user.email}</strong>. Pelo link, você mesmo cria a nova
        senha.
      </p>
      <p style={{ fontSize: "0.875rem", color: "var(--graphite)" }}>Ninguém da Veridok vê ou define a sua senha.</p>
    </Modal>
  );
}

type Kind = "change" | "password" | null;

/** Opens the client's "request change" and "request password reset" dialogs. */
export function useChangeRequestDialogs() {
  const [kind, setKind] = useState<Kind>(null);
  const close = () => setKind(null);
  const dialog = (
    <DialogPresence>
      {kind === "change" && <RequestChangeDialog key="change" onClose={close} />}
      {kind === "password" && <PasswordDialog key="password" onClose={close} />}
    </DialogPresence>
  );
  return {
    openChange: () => setKind("change"),
    openPassword: () => setKind("password"),
    dialog,
  };
}
