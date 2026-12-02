"use client";

import { useState } from "react";
import { DialogPresence, FormField, Modal, useToast } from "@/components/ui";
import { useDemoStore } from "@/store/use-demo-store";

/** Returns an `open(caseId)` trigger and the dialog element to render. */
export function useSupplementDialog() {
  const store = useDemoStore();
  const toast = useToast();
  const [caseId, setCaseId] = useState<string | null>(null);

  const dialog = (
    <DialogPresence>
      {caseId && (
        <Modal
          key="supplement"
          title="Enviar documento complementar"
          submitLabel="Enviar"
          onClose={() => setCaseId(null)}
          onSubmit={(data) => {
            const file = data.get("file");
            const name = file instanceof File ? file.name : "";
            store.sendSupplement(caseId, name);
            toast("Complemento recebido. Hash registrado e caso devolvido à triagem.");
          }}
        >
          <p>
            Caso #{caseId}. O arquivo entra como complemento, com data e hash próprios — o que você já enviou continua
            preservado sem alteração.
          </p>
          <FormField label="Arquivo">{(id) => <input id={id} name="file" type="file" />}</FormField>
        </Modal>
      )}
    </DialogPresence>
  );

  return { open: setCaseId, dialog };
}
