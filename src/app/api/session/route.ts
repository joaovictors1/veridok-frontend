import { isSameOrigin, postJson, problem, visitorAddress } from "@/server/api";
import { dropSession, readSession } from "@/server/session";
import { signInThrough } from "@/server/sign-in";

export const POST = (request: Request) => signInThrough("auth/client/login", request);

/** Signs out. The browser forgets the session even when the API cannot be reached. */
export async function DELETE(request: Request) {
  if (!isSameOrigin(request)) return problem(403, "Origem não permitida");
  const { refreshToken } = await readSession();
  if (refreshToken) await postJson("auth/logout", { refreshToken }, visitorAddress(request.headers)).catch(() => {});
  await dropSession();
  return new Response(null, { status: 204 });
}
