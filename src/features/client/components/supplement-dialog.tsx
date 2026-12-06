"use client";

import { useState } from "react";
import { DialogPresence, FormField, Modal } from "@/components/ui";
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
          onSubmit={(data) => {
            const file = data.get("file");
            const name = file instanceof File ? file.name : "";
            return <SupplementReceipt file={store.sendSupplement(caseId, name)} />;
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
