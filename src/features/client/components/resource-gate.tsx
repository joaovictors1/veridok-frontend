"use client";

import type { ReactNode } from "react";
import { EmptyState, PageSkeleton } from "@/components/ui";
import type { Resource } from "@/lib/api/resources";

/** Shows the screen once its data arrived; until then the skeleton, or why it could not be read. */
export function ResourceGate<T>({ resource, children }: { resource: Resource<T>; children: (data: T) => ReactNode }) {
  if (resource.data !== undefined) return children(resource.data);
  if (!resource.error || resource.error.status === 401) return <PageSkeleton label="Carregando a página" />;
  return (
    <EmptyState title={resource.error.status === 404 ? "Não encontrado" : "Não foi possível carregar"}>
      {resource.error.message}
    </EmptyState>
  );
}
