import { ApiError } from "@/lib/api/request";
import { uploads } from "./client-api";
import type { Upload } from "./types";

/** HEIC is listed on purpose: when a page leaves it out, iPhones convert the photo and the original is lost. */
export const ACCEPTED_FILES = ".pdf,.jpg,.jpeg,.png,.tif,.tiff,.heic,.heif,.p7s,.p7m,.xml";
export const MAX_FILE_MB = 150;

const RETRY_DELAYS_MS = [1000, 3000, 8000, 15000];

export type UploadStep = { step: "hashing" } | { step: "sending"; fraction: number } | { step: "checking" };

interface UploadOptions {
  onStep?: (step: UploadStep) => void;
  signal?: AbortSignal;
}

/** Why the file cannot be sent, or undefined. The API decides by the content; this only spares a pointless wait. */
export function refusalOf(file: File): string | undefined {
  if (file.size === 0) return "O arquivo está vazio";
  if (file.size > MAX_FILE_MB * 1024 * 1024) return `Cada arquivo pode ter até ${MAX_FILE_MB} MB`;
  const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
  if (!ACCEPTED_FILES.split(",").includes(extension))
    return "Envie arquivos PDF, JPG, PNG, TIFF, HEIC, P7S, P7M ou XML";
  return undefined;
}

/**
 * Sends the exact bytes of the file, in parts, and returns once the API confirmed that what it stored has the SHA-256
 * computed here. Sending the same file again continues from where it stopped. The file is only ever read and sliced:
 * never drawn, compressed, converted or handed to any other service.
 */
export async function uploadFile(file: File, { onStep, signal }: UploadOptions = {}): Promise<Upload> {
  const refusal = refusalOf(file);
  if (refusal) throw new ApiError(400, refusal);

  onStep?.({ step: "hashing" });
  const sha256 = await sha256Of(file);
  signal?.throwIfAborted();

  const upload = await persist(() => uploads.begin(file, sha256, signal), signal);
  if (upload.completed) return upload;

  const received = new Set(upload.receivedParts);
  onStep?.({ step: "sending", fraction: received.size / upload.partCount });
  for (let index = 0; index < upload.partCount; index++) {
    if (received.has(index)) continue;
    const part = file.slice(index * upload.partBytes, (index + 1) * upload.partBytes);
    await persist(() => uploads.sendPart(upload.id, index, part, signal), signal);
    received.add(index);
    onStep?.({ step: "sending", fraction: received.size / upload.partCount });
  }

  onStep?.({ step: "checking" });
  return persist(() => uploads.complete(upload.id, signal), signal);
}

async function sha256Of(file: File): Promise<string> {
  let bytes: ArrayBuffer;
  try {
    bytes = await file.arrayBuffer();
  } catch {
    throw new ApiError(400, "Não foi possível ler o arquivo. Ele pode ter sido movido ou alterado: selecione de novo");
  }
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** Tries again while the failure looks temporary, so a dropped connection does not lose a large file. */
async function persist<T>(attempt: () => Promise<T>, signal?: AbortSignal): Promise<T> {
  for (const delay of RETRY_DELAYS_MS) {
    try {
      return await attempt();
    } catch (error) {
      if (!(error instanceof ApiError) || !error.isTemporary) throw error;
      await new Promise((resolve) => setTimeout(resolve, delay));
      signal?.throwIfAborted();
    }
  }
  return attempt();
}
