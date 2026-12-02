// Route smoke test: serves the production build and requests every route.
// Run after `npm run build`. Fails if any route answers non-200 or renders Next's error page.
import { spawn, spawnSync } from "node:child_process";

const PORT = 3100;
const BASE = `http://127.0.0.1:${PORT}`;

const ROUTES = [
  "/",
  "/client/login",
  "/client/register",
  "/client/dashboard",
  "/client/cases",
  "/client/cases/VD-1042",
  "/client/profile",
  "/client/requests",
  "/admin/login",
  "/admin/overview",
  "/admin/cases",
  "/admin/cases/VD-1042",
  "/admin/users",
  "/admin/users/u-001",
  "/admin/users/u-001/cases",
  "/admin/change-requests",
  "/admin/change-requests/pending",
  "/admin/finance",
  "/admin/reports",
  "/admin/reports/L-2026-038",
  "/admin/access-log",
  "/admin/integrity",
  "/admin/audit-export",
  "/admin/team",
  "/admin/team/e-01",
  "/admin/settings",
  "/opengraph-image.jpg",
];

// A server already answering on the port would make us test a stale build.
const occupied = await fetch(BASE + "/").then(
  () => true,
  () => false,
);
if (occupied) {
  console.error(`port ${PORT} already in use: stop whatever serves it, then run the smoke again`);
  process.exit(1);
}

const server = spawn("npx", ["next", "start", "-p", String(PORT)], {
  shell: true,
  stdio: ["ignore", "pipe", "pipe"],
});

function stop() {
  if (process.platform === "win32") {
    spawnSync("taskkill", ["/PID", String(server.pid), "/T", "/F"], { stdio: "ignore" });
  } else {
    server.kill("SIGTERM");
  }
}

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(BASE + "/");
      if (res.ok) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("server did not start on port " + PORT);
}

let failed = 0;
try {
  await waitForServer();
  for (const route of ROUTES) {
    const res = await fetch(BASE + route);
    const html = await res.text();
    let broken = !res.ok || html.includes("Application error");
    if (route === "/") {
      for (const needle of ['property="og:image" content=', 'name="twitter:image"']) {
        if (!html.includes(needle)) {
          broken = true;
          console.log(`     missing ${needle} in /`);
        }
      }
    }
    if (broken) failed++;
    console.log(`${broken ? "FAIL" : "ok  "} ${res.status} ${route}`);
  }
} catch (err) {
  console.error(err);
  failed++;
} finally {
  stop();
}

console.log(failed ? `\n${failed} route(s) failed` : `\nall ${ROUTES.length} routes ok`);
process.exit(failed ? 1 : 0);
