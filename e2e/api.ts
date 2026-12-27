import { createHash, randomInt, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";

/** Prepares data straight through the API, playing the client or the team, so each test starts where it matters. */

export const API_URL = "http://127.0.0.1:5106";
export const API_LOG = "test-results-api.log";

/** Attempts to sign in are limited by address, so every session comes from its own. */
export const newAddress = () => `10.${randomInt(1, 255)}.${randomInt(1, 255)}.${randomInt(1, 255)}`;

export interface Account {
  id: string;
  email: string;
  password: string;
}

type Json = Record<string, unknown>;

export class ApiUser {
  private constructor(
    readonly account: Account,
    private readonly token: string,
  ) {}

  static async signIn(path: string, body: Json, email: string, password: string): Promise<ApiUser> {
    const auth = await call("POST", path, { json: body });
    return new ApiUser({ id: auth.session.id, email, password }, auth.accessToken);
  }

  /** Signs the team in once for the whole run; the tests share it through `owner()`. */
  static async openOwner(): Promise<string> {
    const [email, password] = [process.env.E2E_OWNER_EMAIL!, process.env.E2E_OWNER_PASSWORD!];
    const { account, token } = await ApiUser.signIn("auth/staff/login", { email, password }, email, password);
    return JSON.stringify({ account, token });
  }

  static owner(): ApiUser {
    const { account, token } = JSON.parse(process.env.E2E_OWNER!);
    return new ApiUser(account, token);
  }

  static async pendingClient(): Promise<ApiUser> {
    const registration = newRegistration();
    return ApiUser.signIn("auth/client/register", registration, registration.email, registration.password);
  }

  static async client(): Promise<ApiUser> {
    const client = await ApiUser.pendingClient();
    await ApiUser.owner().post(`admin/clients/${client.account.id}/validate`);
    return client;
  }

  get = (path: string) => call("GET", path, { token: this.token });
  post = (path: string, json: Json = {}) => call("POST", path, { token: this.token, json });

  async upload(fileName: string, bytes: Buffer): Promise<string> {
    const sha256 = sha256Of(bytes);
    const upload = await this.post("uploads", { fileName, sizeBytes: bytes.length, sha256 });
    for (let i = 0; i < upload.partCount; i++) {
      const part = bytes.subarray(i * upload.partBytes, (i + 1) * upload.partBytes);
      await call("PUT", `uploads/${upload.id}/parts/${i}`, { token: this.token, bytes: part });
    }
    await this.post(`uploads/${upload.id}/complete`);
    return upload.id;
  }

  async submitCase(): Promise<{ id: string; code: string }> {
    return this.post("client/cases", {
      service: "report",
      signatures: 2,
      urgent: false,
      preferredPaymentMethod: "pix",
      files: [{ type: "questioned", uploadId: await this.upload("contrato.pdf", pdf(2000)) }],
    }) as Promise<{ id: string; code: string }>;
  }
}

export const newRegistration = () => ({
  name: "Marcos Teles",
  document: newCpf(),
  phone: "(79) 99812-4410",
  qualification: "Advogado(a)",
  barId: "OAB/SE 1.234",
  email: `${randomUUID()}@teste.local`,
  password: `Senha${randomUUID().slice(0, 8)}1`,
});

export const sha256Of = (bytes: Buffer) => createHash("sha256").update(bytes).digest("hex");

/** A file the API recognises as PDF, different every time. */
export function pdf(size: number): Buffer {
  const bytes = Buffer.alloc(size, randomUUID());
  bytes.write("%PDF-1.7\n");
  return bytes;
}

/** The one-time token of the last link of this kind sent to the address; the API writes its e-mails to the log. */
export function tokenSentTo(email: string, page: string): string | undefined {
  const messages = readFileSync(API_LOG, "utf8").split("E-mail to ");
  const last = messages.findLast((m) => m.startsWith(email) && m.includes(page));
  const token = last?.match(/token=([^\s"<&]+)/)?.[1];
  return token && decodeURIComponent(token);
}

export function newCpf(): string {
  const digits = Array.from({ length: 9 }, () => randomInt(10));
  for (const weight of [10, 11]) {
    const sum = digits.reduce((total, digit, i) => total + digit * (weight - i), 0);
    digits.push(((sum * 10) % 11) % 10);
  }
  return digits.join("");
}

async function call(method: string, path: string, options: { token?: string; json?: Json; bytes?: Buffer }) {
  const { token, json, bytes } = options;
  const response = await fetch(`${API_URL}/api/${path}`, {
    method,
    headers: {
      "x-forwarded-for": newAddress(),
      ...(token && { authorization: `Bearer ${token}` }),
      ...(json && { "content-type": "application/json" }),
      ...(bytes && { "content-type": "application/octet-stream" }),
    },
    body: json ? JSON.stringify(json) : bytes && new Uint8Array(bytes),
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`${method} ${path}: ${response.status} ${text}`);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (text ? JSON.parse(text) : undefined) as any;
}
