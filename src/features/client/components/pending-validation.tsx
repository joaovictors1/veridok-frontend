import { Alert } from "@/components/ui";
import type { UserStatus } from "@/types/domain";

/** Until the team validates the registration, the client can look around but not send cases. */
export function PendingValidation({ status }: { status: UserStatus }) {
  if (status !== "pendingValidation") return null;
  return (
    <Alert tone="amber">
      <strong>Seu cadastro está em validação.</strong> Assim que a equipe da Veridok concluir, você recebe um e-mail e
      já pode enviar casos.
    </Alert>
  );
}
