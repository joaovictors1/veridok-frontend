"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { DialogPresence, FormField, Input, Modal, Select, Textarea, selectOptions, useToast } from "@/components/ui";
import { CLIENT_FIELD_LABELS, FIELDS_REQUIRING_ATTACHMENT } from "@/lib/constants";
import { askPasswordReset } from "@/features/auth/session";
import type { ChangeRequestType } from "@/types/domain";
import { openChangeRequest, useProfile } from "../api/client-api";
import type { ClientProfile } from "../api/types";
import { ACCEPTED_FILES, uploadFile } from "../api/upload-file";
import { UploadProgress, useUploadStep } from "./upload-progress";

const EDITABLE_FIELDS = (Object.keys(CLIENT_FIELD_LABELS) as ChangeRequestType[]).filter((k) => k !== "password");

function currentValue(user: ClientProfile | undefined, field: string): string {
  if (!user) return "—";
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
  const toast = useToast();
  const router = useRouter();
  const user = useProfile().data;
  const { step, onStep, signal } = useUploadStep();
  const [field, setField] = useState<string>("phone");
  const needsAttachment = FIELDS_REQUIRING_ATTACHMENT.includes(field as ChangeRequestType);

  return (
    <Modal
      title="Solicitar alteração de cadastro"
      submitLabel="Enviar pedido"
      onClose={onClose}
      onSubmit={async (data) => {
        const after = String(data.get("after") ?? "").trim();
        const reason = String(data.get("reason") ?? "").trim();
        const attachment = data.get("attachment");
        const file = attachment instanceof File && attachment.name ? attachment : null;
        if (!after) throw new Error("Informe o novo valor");
        if (!reason) throw new Error("Explique o motivo da alteração");
        if (needsAttachment && !file) throw new Error("Anexe um documento comprobatório");
        const upload = file && (await uploadFile(file, { onStep, signal: signal() }));
        onStep(null);
        await openChangeRequest({
          type: field as ChangeRequestType,
          after,
          reason,
          attachmentUploadId: upload && upload.id,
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
        {(id) => <input id={id} name="attachment" type="file" accept={ACCEPTED_FILES} />}
      </FormField>
      <UploadProgress step={step} />
      <p style={{ fontSize: "0.875rem", color: "var(--graphite)" }}>
        O pedido é conferido pela equipe antes de valer. Alterações não modificam laudos já emitidos.
      </p>
    </Modal>
  );
}

function PasswordDialog({ onClose }: { onClose: () => void }) {
  const toast = useToast();
  const email = useProfile().data?.email;

  return (
    <Modal
      title="Trocar senha"
      submitLabel="Enviar link"
      onClose={onClose}
      onSubmit={async () => {
        if (!email) throw new Error("Não foi possível ler o seu cadastro. Tente de novo.");
        await askPasswordReset(email);
        toast("Link enviado. Confira também a caixa de spam.");
      }}
    >
      <p>
        Enviaremos um link para <strong>{email}</strong>. Pelo link, você mesmo cria a nova senha.
      </p>
      <p style={{ fontSize: "0.875rem", color: "var(--graphite)" }}>Ninguém da Veridok vê ou define a sua senha.</p>
    </Modal>
  );
}

type Kind = "change" | "password" | null;

/** Opens the client's "request change" and "new password link" dialogs. */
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
