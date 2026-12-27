import { execFileSync, spawn, spawnSync } from "node:child_process";
import type { ChildProcess } from "node:child_process";
import { randomBytes } from "node:crypto";
import { closeSync, existsSync, mkdtempSync, openSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { API_LOG, API_URL, ApiUser } from "./api";

const BACKEND = resolve(process.env.VERIDOK_BACKEND_DIR ?? "../veridok-backend");
const PROJECT = join(BACKEND, "src", "Veridok.Api");
const DLL = join(PROJECT, "bin", "Debug", "net10.0", "Veridok.Api.dll");

/** The real API over a throwaway PostgreSQL and storage folder. Needs Docker, the .NET SDK and the backend repository. */
export default async function globalSetup() {
  if (!existsSync(PROJECT)) throw new Error(`Backend not found at ${BACKEND}. Set VERIDOK_BACKEND_DIR.`);
  if (await isUp()) throw new Error(`Something already answers at ${API_URL}: stop it and run again.`);

  execFileSync("dotnet", ["build", PROJECT, "-v", "q", "--nologo"], { stdio: ["ignore", "ignore", "inherit"] });
  const container = docker(
    "run",
    "-d",
    "--rm",
    "--tmpfs",
    "/var/lib/postgresql/data",
    "-p",
    "127.0.0.1::5432",
    "-e",
    "POSTGRES_PASSWORD=e2e",
    "postgres:17",
  );
  let api: ChildProcess | undefined;
  const stop = () => {
    api?.kill();
    docker("rm", "-f", container);
  };

  try {
    await until(
      "PostgreSQL",
      () => spawnSync("docker", ["exec", container, "pg_isready", "-h", "127.0.0.1"]).status === 0,
    );
    const port = docker("port", container, "5432").split("\n")[0].split(":").at(-1);

    process.env.E2E_OWNER_EMAIL = "admin@teste.local";
    process.env.E2E_OWNER_PASSWORD = `T1${randomBytes(8).toString("hex")}`;
    const log = openSync(API_LOG, "w");
    api = spawn("dotnet", [DLL], {
      cwd: PROJECT,
      stdio: ["ignore", log, log],
      env: {
        ...process.env,
        // Development writes the e-mails to the log, which is where the tests read the links from.
        ASPNETCORE_ENVIRONMENT: "Development",
        ASPNETCORE_URLS: API_URL,
        ConnectionStrings__Veridok: `Host=127.0.0.1;Port=${port};Database=postgres;Username=postgres;Password=e2e`,
        Jwt__SigningKey: randomBytes(48).toString("base64"),
        FileStorage__RootPath: mkdtempSync(join(tmpdir(), "veridok-e2e-")),
        FileStorage__EncryptionKey: randomBytes(32).toString("base64"),
        Bootstrap__Owner__Email: process.env.E2E_OWNER_EMAIL,
        Bootstrap__Owner__License: "CONPEJ 1",
        Bootstrap__Owner__Password: process.env.E2E_OWNER_PASSWORD,
        Email__Provider: "Log",
        Payments__Provider: "Manual",
      },
    });
    closeSync(log);
    await until("API", isUp);

    process.env.E2E_OWNER = await ApiUser.openOwner();

    // The client most screens are opened with: one case waiting on them and one with the team.
    const client = await ApiUser.client();
    await client.submitCase();
    const waiting = await client.submitCase();
    await ApiUser.owner().post(`admin/cases/${waiting.id}/request-supplement`, { note: "Envie o verso" });
    process.env.E2E_CLIENT = JSON.stringify(client.account);
    process.env.E2E_CASE_ID = waiting.id;
  } catch (error) {
    stop();
    throw error;
  }
  return stop;
}

const docker = (...args: string[]) => execFileSync("docker", args, { encoding: "utf8" }).trim();

const isUp = () =>
  fetch(`${API_URL}/api/client/profile`).then(
    (response) => response.status === 401,
    () => false,
  );

async function until(what: string, ready: () => boolean | Promise<boolean>) {
  for (let i = 0; i < 120; i++) {
    if (await ready()) return;
    await new Promise((done) => setTimeout(done, 500));
  }
  throw new Error(`${what} did not start. See ${API_LOG}.`);
}
