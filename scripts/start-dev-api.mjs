import { spawn } from "node:child_process";

// npm supplies the path to its JavaScript CLI when it invokes package scripts.
// Running that file through the current Node executable is cross-platform and
// avoids trying to execute the Windows-only npm.cmd shim directly.
const npmCliPath = process.env.npm_execpath;
if (!npmCliPath) {
  throw new Error("start-dev-api.mjs must be run through npm.");
}
const children = new Set();
let stopping = false;

function start(script) {
  const isWindows = process.platform === "win32";
  const cmd = isWindows ? "npm.cmd" : "npm";
  const child = spawn(cmd, ["run", script], {
    stdio: ["ignore", "inherit", "inherit"],
    shell: isWindows,
  });
  console.log(`[start-dev-api] Spawned ${script} with pid ${child.pid}`);
  children.add(child);
  child.once("exit", (code, signal) => {
    console.log(`[start-dev-api] Child ${script} exited with code ${code}, signal ${signal}`);
    children.delete(child);
    if (!stopping && script === "dev:backend") {
      console.error(`The development API stopped (${signal ?? code ?? "unknown"}).`);
      stop(1);
    }
  });
  return child;
}

function stop(exitCode = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill("SIGTERM");
  process.exitCode = exitCode;
}

async function apiIsReady() {
  try {
    const response = await fetch("http://127.0.0.1:3005/healthz/live", {
      signal: AbortSignal.timeout(1_000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

async function waitForApi() {
  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    if (await apiIsReady()) return;
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  throw new Error("Development API did not become ready within 60 seconds.");
}

process.once("SIGINT", () => stop());
process.once("SIGTERM", () => stop());

start("dev:backend");
try {
  await waitForApi();
  start("dev:frontend");
} catch (error) {
  console.error(error);
  stop(1);
}
