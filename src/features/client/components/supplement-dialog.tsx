"use client";

import { useState } from "react";
import { DialogPresence, FormField, Modal } from "@/components/ui";
import { sendSupplement } from "../api/client-api";
import type { ClientCase } from "../api/types";
import { ACCEPTED_FILES, uploadFile } from "../api/upload-file";
import { SupplementReceipt } from "./supplement-receipt";
import { UploadProgress, useUploadStep } from "./upload-progress";

function SupplementDialog({ record, onClose }: { record: ClientCase; onClose: () => void }) {
  const { step, onStep, signal } = useUploadStep();

  return (
    <Modal
      title="Enviar documento complementar"
      submitLabel="Enviar"
      doneTitle="Complemento recebido"
      onClose={onClose}
      onSubmit={async (data) => {
        const file = data.get("file");
        if (!(file instanceof File) || !file.name) throw new Error("Selecione o arquivo complementar");
        try {
          const upload = await uploadFile(file, { onStep, signal: signal() });
          const { files } = await sendSupplement(record.id, upload.id);
          const received = files.findLast((f) => f.sha256 === upload.sha256);
          return received && <SupplementReceipt caseCode={record.code} file={received} />;
        } finally {
          onStep(null);
        }
      }}
    >
      <p>
        Caso {record.code}. O arquivo entra como complemento, com data e hash próprios — o que você já enviou continua
        preservado sem alteração.
      </p>
      <FormField label="Arquivo" hint="Envie o original, sem print nem foto da tela. Até 150 MB.">
        {(id) => <input id={id} name="file" type="file" accept={ACCEPTED_FILES} />}
      </FormField>
      <UploadProgress step={step} />
    </Modal>
  );
}

/** Returns an `open(case)` trigger and the dialog element to render. */
export function useSupplementDialog() {
  const [record, setRecord] = useState<ClientCase | null>(null);
  const dialog = (
    <DialogPresence>
      {record && <SupplementDialog key="supplement" record={record} onClose={() => setRecord(null)} />}
    </DialogPresence>
  );
  return { open: setRecord, dialog };
}
