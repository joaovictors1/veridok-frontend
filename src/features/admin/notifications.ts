import { serviceLabel } from "@/lib/area-copy";
import { REQUEST_TYPE_LABELS } from "@/lib/constants";
import type { DemoStore } from "@/store/demo-store";
import { visibleCases } from "./helpers";

export interface Notice {
  id: string;
  at: string;
  title: string;
  detail: string;
  href: string;
}

/** What changed in the cases and requests this profile follows, newest first; the visitor's own moves are left out. */
export function buildNotices(store: DemoStore, limit = 12): Notice[] {
  const actor = store.session.actor;
  const notices: Notice[] = [];

  if (store.can("view.cases")) {
    for (const record of visibleCases(store)) {
      const client = store.user(record.userId)?.name ?? "Cliente";
      const href = `/admin/cases/${record.id}`;
      record.custody.forEach((event, i) => {
        const id = `${record.id}-${i}`;
        const text = event.text;
        if (text.includes(`por ${actor}`)) return;
        let title: string | null = null;
        if (text.startsWith("Cadastro do caso")) title = "Novo caso enviado";
        else if (text.startsWith("Complemento recebido")) title = "Complemento recebido";
        else if (text.startsWith("Pagamento confirmado")) title = "Pagamento confirmado";
        else if (text.startsWith("Caso atribuído ao perito") && text.includes(actor)) title = "Caso atribuído a você";
        else if (/^Laudo .* emitido/.test(text)) title = "Laudo emitido";
        if (title) {
          notices.push({
            id,
            at: event.at,
            title,
            detail: `${record.id} · ${client} · ${serviceLabel(record.service, record.specialty)}`,
            href,
          });
        }
      });
    }
  }

  if (store.can("view.requests")) {
    for (const request of store.db.requests) {
      notices.push({
        id: `req-${request.id}`,
        at: request.createdAt,
        title: "Novo pedido de alteração",
        detail: `${REQUEST_TYPE_LABELS[request.type]} · ${store.user(request.userId)?.name ?? "Cliente"}`,
        href: "/admin/change-requests/pending",
      });
    }
  }

  return notices.sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit);
}
