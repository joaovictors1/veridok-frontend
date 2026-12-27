"use client";

import { ApiError, request } from "@/lib/api/request";
import { ResourceCache, useResource } from "@/lib/api/resources";
import type { ClientCase, ClientCaseDetail, ClientChangeRequest, ClientProfile, NewCase, Upload } from "./types";
import type { ChangeRequestType } from "@/types/domain";

const BASE = "/api/veridok";
const CASES = "client/cases";
const REQUESTS = "client/change-requests";

/** Calls that need the session: when it is over, the client signs in again and comes back to the same page. */
async function call<T = void>(path: string, options?: Parameters<typeof request>[1]): Promise<T> {
  try {
    return await request<T>(`${BASE}/${path}`, options);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- drops what this session had in memory
      window.location.assign(`/client/login?next=${encodeURIComponent(window.location.pathname)}`);
    }
    throw error;
  }
}

const cache = new ResourceCache((path) => call(path));

export const useProfile = () => useResource<ClientProfile>(cache, "client/profile");
export const useCases = () => useResource<ClientCase[]>(cache, CASES);
export const useCase = (id: string | null) => useResource<ClientCaseDetail>(cache, id && `${CASES}/${id}`);
export const useChangeRequests = () => useResource<ClientChangeRequest[]>(cache, REQUESTS);

export async function submitCase(newCase: NewCase): Promise<ClientCaseDetail> {
  const created = await call<ClientCaseDetail>(CASES, { method: "POST", json: newCase });
  void cache.refresh(CASES);
  return created;
}

export async function sendSupplement(caseId: string, uploadId: string): Promise<ClientCaseDetail> {
  const updated = await call<ClientCaseDetail>(`${CASES}/${caseId}/supplements`, {
    method: "POST",
    json: { uploadId },
  });
  void cache.refresh(CASES);
  return updated;
}

/** The payment page of the case's open charge. */
export const startCheckout = (caseId: string) =>
  call<{ url: string }>(`${CASES}/${caseId}/checkout`, { method: "POST" });

export const fileUrl = (caseId: string, fileId: string) => `${BASE}/${CASES}/${caseId}/files/${fileId}/content`;

export async function openChangeRequest(change: {
  type: ChangeRequestType;
  after: string;
  reason: string;
  attachmentUploadId: string | null;
}): Promise<void> {
  await call(REQUESTS, { method: "POST", json: change });
  await cache.refresh(REQUESTS);
}

export const resendConfirmation = (id: string) => call(`${REQUESTS}/${id}/resend-confirmation`, { method: "POST" });

export const uploads = {
  begin: (file: File, sha256: string, signal?: AbortSignal) =>
    call<Upload>("uploads", { method: "POST", signal, json: { fileName: file.name, sizeBytes: file.size, sha256 } }),
  sendPart: (id: string, index: number, bytes: Blob, signal?: AbortSignal) =>
    call(`uploads/${id}/parts/${index}`, { method: "PUT", bytes, signal }),
  complete: (id: string, signal?: AbortSignal) => call<Upload>(`uploads/${id}/complete`, { method: "POST", signal }),
  cancel: (id: string) => call(`uploads/${id}`, { method: "DELETE" }),
};
