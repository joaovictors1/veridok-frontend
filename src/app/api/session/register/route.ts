import { signInThrough } from "@/server/sign-in";

export const POST = (request: Request) => signInThrough("auth/client/register", request);
