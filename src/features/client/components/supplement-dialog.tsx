"use client";

import { useState } from "react";
import { DialogPresence, FormField, Modal } from "@/components/ui";
import { MAX_FILE_BYTES, sha256Async } from "@/lib/sha256";
import { useDemoStore } from "@/store/use-demo-store";
import { SupplementReceipt } from "./supplement-receipt";

/** Returns an `open(caseId)` trigger and the dialog element to render. */
export function useSupplementDialog() {
  const store = useDemoStore();
  const [caseId, setCaseId] = useState<string | null>(null);

  const dialog = (
    <DialogPresence>
      {caseId && (
        <Modal
          key="supplement"
          title="Enviar documento complementar"
          submitLabel="Enviar"
          doneTitle="Complemento recebido"
          onClose={() => setCaseId(null)}
          onSubmit={async (data) => {
            const file = data.get("file");
            if (!(file instanceof File) || !file.name) throw new Error("Selecione o arquivo complementar");
            if (file.size === 0) throw new Error("O arquivo está vazio. Escolha outro arquivo.");
            if (file.size > MAX_FILE_BYTES) throw new Error("Arquivos acima de 100 MB devem ser enviados em partes.");
            // The hash of the bytes the client picked, computed here, so the file can be verified later.
            const hash = await sha256Async(await file.arrayBuffer());
            return <SupplementReceipt file={store.sendSupplement(caseId, file.name, hash, file.size)} />;
          }}
        >
          <p>
            Caso {caseId}. O arquivo entra como complemento, com data e hash próprios — o que você já enviou continua
            preservado sem alteração.
          </p>
          <FormField label="Arquivo">{(id) => <input id={id} name="file" type="file" />}</FormField>
        </Modal>
      )}
    </DialogPresence>
  );

  return { open: setCaseId, dialog };
}
