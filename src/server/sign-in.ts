import { isSameOrigin, passOn, postJson, problem, unavailable, visitorAddress } from "./api";
import type { TokenPair } from "./api";
import { keepSession } from "./session";

/** Sends the credentials to the API and keeps the tokens in cookies the page cannot read; the page gets only who signed in. */
export async function signInThrough(path: string, request: Request): Promise<Response> {
  if (!isSameOrigin(request)) return problem(403, "Origem não permitida");
  const body = await request.json().catch(() => null);
  if (!body) return problem(400, "Pedido inválido");

  try {
    const response = await postJson(path, body, visitorAddress(request.headers));
    if (!response.ok) return passOn(response);
    const { session, ...tokens } = (await response.json()) as TokenPair & { session: unknown };
    await keepSession(tokens);
    return Response.json(session, { headers: { "cache-control": "no-store" } });
  } catch {
    return unavailable();
  }
}
