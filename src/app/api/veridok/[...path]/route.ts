import { callApi, isSameOrigin, passOn, problem, unavailable, visitorAddress } from "@/server/api";
import { dropSession, keepSession, readSession, swapTokens } from "@/server/session";

/** What the client area may call. The team's endpoints are not reachable from here. */
const SIGNED_IN = /^(client|uploads)(\/[\w-]+)*$/;
const PUBLIC = /^auth\/client\/(forgot-password|reset-password|confirm-email)$/;

/** One 5 MB part of a file, with room to spare. */
const MAX_BODY_BYTES = 6 * 1024 * 1024;

async function handle(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const path = (await params).path.join("/");
  const isPublic = PUBLIC.test(path);
  if (!isPublic && !SIGNED_IN.test(path)) return problem(404, "Não encontrado");
  if (request.method !== "GET" && !isSameOrigin(request)) return problem(403, "Origem não permitida");
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return problem(413, "Envio grande demais");

  const visitor = visitorAddress(request.headers);
  // Read whole, not streamed: it may have to be sent again after the session is renewed.
  const body = request.method === "GET" ? undefined : await request.arrayBuffer();
  const send = (accessToken?: string) =>
    callApi(path, {
      method: request.method,
      visitor,
      accessToken,
      contentType: request.headers.get("content-type"),
      body: body?.byteLength ? body : undefined,
      signal: request.signal,
    });

  try {
    if (isPublic) return passOn(await send());

    const { accessToken, refreshToken } = await readSession();
    if (accessToken) {
      const response = await send(accessToken);
      if (response.status !== 401) return passOn(response);
    }

    const renewed = refreshToken ? await swapTokens(refreshToken, visitor) : null;
    if (!renewed) {
      await dropSession();
      return problem(401, "Sua sessão terminou. Entre de novo.");
    }
    await keepSession(renewed);
    return passOn(await send(renewed.accessToken));
  } catch {
    return unavailable();
  }
}

export { handle as GET, handle as POST, handle as PUT, handle as DELETE };
