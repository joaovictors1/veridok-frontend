/** A refusal from the API, with a message people can read and, for forms, one message per field. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
    this.name = "ApiError";
  }

  /** Worth trying again by itself: the connection dropped, or the server is busy. */
  get isTemporary(): boolean {
    return this.status === 0 || this.status === 429 || this.status >= 500;
  }
}

const OFFLINE = "Sem conexão com a Veridok. Confira sua internet e tente de novo.";
const BUSY = "Muitas tentativas em pouco tempo. Aguarde um minuto e tente de novo.";
const UNEXPECTED = "Não foi possível concluir agora. Tente de novo em instantes.";

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  json?: unknown;
  /** Raw bytes, sent exactly as they are. */
  bytes?: Blob;
  signal?: AbortSignal;
}

export async function request<T = void>(url: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", json, bytes, signal } = options;
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      signal,
      headers:
        json !== undefined
          ? { "content-type": "application/json" }
          : bytes
            ? { "content-type": "application/octet-stream" }
            : undefined,
      body: json !== undefined ? JSON.stringify(json) : bytes,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError(0, OFFLINE);
  }

  if (!response.ok) throw await toError(response);
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

async function toError(response: Response): Promise<ApiError> {
  const problem = await response.json().catch(() => null);
  const fields = Object.fromEntries(
    Object.entries((problem?.errors ?? {}) as Record<string, string[]>).map(([field, messages]) => [
      field,
      messages[0],
    ]),
  );
  const message = response.status === 429 ? BUSY : (Object.values(fields)[0] ?? problem?.title ?? UNEXPECTED);
  return new ApiError(response.status, message, fields);
}
