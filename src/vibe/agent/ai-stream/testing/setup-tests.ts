/**
 * Bun test preload file.
 *
 * Must run before ANY other import so that:
 *   1. loadEnvironment() loads .env and sets NEXT_PUBLIC_AGENT_* flags
 *      (including NEXT_PUBLIC_AGENT_UNBOTTLED) before env-availability.ts
 *      evaluates its singleton.
 *   2. "server-only" guard is satisfied without crashing.
 *   3. a stored-file write or delete inside an open transaction fails the test.
 *
 * Usage (bunfig.toml in project root):
 *   [test]
 *   preload = ["./src/vibe/agent/ai-stream/testing/setup-tests.ts"]
 */

// server-only guard: mark this as a server context
import "server-only";

import { afterAll } from "bun:test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join, resolve } from "node:path";

// Load env vars (.env) and derive NEXT_PUBLIC_AGENT_* flags BEFORE any
// module that reads agentEnvAvailability is imported.
import { installTransactionGuard } from "next-vibe/database/transaction-guard";
import { loadEnvironment } from "next-vibe/platforms/cli/runtime/environment";
import {
  installTestPreload,
  passPreloadToChildProcesses,
} from "next-vibe/tooling/testing/production-guard.mjs";
import { installTestFetchGuard } from "next-vibe/tooling/testing/test-fetch-guard";
import { installTestTempDirectory } from "next-vibe/tooling/testing/test-temp-directory";

loadEnvironment();
installTestPreload(installTestFetchGuard);
passPreloadToChildProcesses(
  Bun.fileURLToPath(
    import.meta.resolve("next-vibe/tooling/testing/child-process-preload"),
  ),
);
installTransactionGuard();
installTestTempDirectory(afterAll);
// Tests and the dev server share DATABASE_URL, which names the spool folder:
// without its own, a test replays the entries the server is still writing.
// A child process keeps the folder its test gave it.
process.env["VIBE_ERROR_SPOOL_DIR"] ??= mkdtempSync(join(tmpdir(), "spool-"));

// A test must never start an installed coding agent: it would use the owner's
// account and quota. A test that needs one names its own fake.
for (const setting of ["PCV_AGY_BIN", "PCV_CODEX_BIN"]) {
  process.env[setting] = "/no-coding-agent-in-tests";
}
// Claude Code and OpenCode are started by name: stubs that refuse come first.
// A test's own bun processes inherit them; a second copy in front would also
// hide the fake that test put on the PATH.
const agentStubs = resolve(
  import.meta.dir,
  "../../../tooling/testing/no-coding-agents",
);
const searchPath = (process.env["PATH"] ?? "").split(delimiter);
if (!searchPath.includes(agentStubs)) {
  process.env["PATH"] = [agentStubs, ...searchPath].join(delimiter);
}

// No fixture-mode env flag exists anymore: fixture record/replay activates
// solely when a `fixtures` table row exists for the stream's threadId (seeded
// by the harness per case, on every instance). The engine reads/bumps it by
// threadId — the toolExecutionContext carried down the chain only supplies that id.
