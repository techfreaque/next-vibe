/**
 * Run a build or startup command and fail if it creates project-root entries.
 * Use a clean checkout to catch writers of legacy artifacts that already exist locally.
 */
import { spawn } from "node:child_process";
import { readdirSync, watch } from "node:fs";

import { LOCAL_STATE_DIR, TEMP_DIR } from "../src/vibe/working-paths";

const [command, ...args] = process.argv.slice(2);
if (!command) {
  process.stderr.write(
    "Usage: bun scripts/check-working-tree.ts <command> [args...]\n",
  );
  process.exit(2);
}

const root = process.cwd();
const allowed = new Set([...readdirSync(root), TEMP_DIR, LOCAL_STATE_DIR]);
const created = new Set<string>();
const group = process.platform !== "win32";
function check(): void {
  for (const entry of readdirSync(root)) {
    if (!allowed.has(entry) && !created.has(entry)) {
      created.add(entry);
      process.stderr.write(`Unexpected project-root entry: ${entry}\n`);
    }
  }
}

const watcher = watch(root, () => {
  check();
  if (created.size > 0) {
    stop("SIGTERM");
  }
});
const child = spawn(command, args, { stdio: "inherit", detached: group });

function stop(signal: NodeJS.Signals): void {
  if (child.pid && child.exitCode === null && child.signalCode === null) {
    if (group) {
      // The subprocess heads its own group, including any renderer it launched.
      try {
        process.kill(-child.pid, signal);
      } catch (error) {
        if (
          !(error instanceof Error && "code" in error && error.code === "ESRCH")
        ) {
          process.stderr.write(
            `Could not signal the checked command: ${String(error)}\n`,
          );
        }
      }
    } else {
      child.kill(signal);
    }
  }
}

const interrupt = (): void => stop("SIGINT");
const terminate = (): void => stop("SIGTERM");
process.on("SIGINT", interrupt);
process.on("SIGTERM", terminate);

const completed = new Promise<number>((resolve) => {
  child.once("error", (error) => {
    process.stderr.write(`Could not start ${command}: ${error.message}\n`);
    resolve(1);
  });
  child.once("close", (code) => resolve(code ?? 1));
});
void completed.then((status) => {
  watcher.close();
  process.off("SIGINT", interrupt);
  process.off("SIGTERM", terminate);
  check();
  process.exitCode = created.size > 0 ? 1 : status;
  return status;
});
