// Starts Gifter for local use and opens the browser only once the site answers.
//
//   node scripts/start.mjs            (or double-click start-gifter.cmd on Windows)
//
// - Uses port 3000, or the next free one. If Gifter is already running there, just opens it.
// - Runs the dev server, so edits to gifts, strings and config show up on reload.
// - Ctrl+C in this window stops the server.
//
// Options (environment variables):
//   GIFTER_PORT=3005       first port to try
//   GIFTER_NO_BROWSER=1    don't open a browser (for testing)

import { spawn } from "node:child_process";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const host = "localhost";
const firstPort = Number(process.env.GIFTER_PORT) || 3000;

function log(message) {
  console.log(`[gifter] ${message}`);
}

function isPortFree(port) {
  return new Promise((resolve) => {
    const tester = net.createServer();
    tester.once("error", () => resolve(false));
    tester.once("listening", () => tester.close(() => resolve(true)));
    tester.listen(port, host);
  });
}

async function isGifter(url) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(3000) });
    const html = await response.text();
    return response.ok && html.includes("Gifter");
  } catch {
    return false;
  }
}

async function waitUntilReady(url, timeoutMs) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    try {
      // The first request also makes the dev server compile the home page.
      const response = await fetch(url, { signal: AbortSignal.timeout(60_000) });
      if (response.ok) return true;
    } catch {
      // not listening yet
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  return false;
}

function openBrowser(url) {
  if (process.env.GIFTER_NO_BROWSER === "1") {
    log(`Ready: ${url} (browser not opened because GIFTER_NO_BROWSER=1)`);
    return;
  }
  log(`Opening ${url}`);
  const command =
    process.platform === "win32"
      ? spawn("cmd", ["/c", "start", "", url], { stdio: "ignore", detached: true })
      : spawn(process.platform === "darwin" ? "open" : "xdg-open", [url], { stdio: "ignore", detached: true });
  command.on("error", () => log(`Could not open a browser. Visit ${url} yourself.`));
  command.unref();
}

// 1. Pick a port (or reuse a running Gifter).
let port = firstPort;
for (; port < firstPort + 20; port++) {
  if (await isPortFree(port)) break;
  const url = `http://${host}:${port}/`;
  if (await isGifter(url)) {
    log(`Gifter is already running on port ${port}.`);
    openBrowser(url);
    process.exit(0);
  }
  log(`Port ${port} is busy, trying ${port + 1}.`);
}
if (port >= firstPort + 20) {
  log("No free port found between " + firstPort + " and " + (firstPort + 19) + ".");
  process.exit(1);
}

// 2. Start the dev server.
const url = `http://${host}:${port}/`;
log(`Starting Gifter on ${url} ...`);
const nextBin = require.resolve("next/dist/bin/next");
const server = spawn(process.execPath, [nextBin, "dev", "--hostname", host, "--port", String(port)], {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1", NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL ?? url.replace(/\/$/, "") },
});

let stopping = false;
const stop = () => {
  if (stopping) return;
  stopping = true;
  server.kill();
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
server.on("exit", (code) => {
  if (!stopping) log(`The server stopped (exit code ${code ?? "unknown"}).`);
  process.exit(code ?? 0);
});

// 3. Open the browser only when the home page really answers.
if (await waitUntilReady(url, 180_000)) {
  openBrowser(url);
  log("Leave this window open while you use Gifter. Press Ctrl+C to stop.");
} else {
  log(`The site did not answer within 3 minutes. Check the messages above, then visit ${url}.`);
}
