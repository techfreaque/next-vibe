import { mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";

// On disk, unlike /tmp on many machines. A real folder, because a link makes a
// process started inside report another path than the test, and short enough for
// the Unix sockets of native tools.
const scratchRoot = realpathSync(
  process.platform === "win32" ? tmpdir() : "/var/tmp",
);
const scratchName = /^vbt-[a-zA-Z0-9]{6}$/;

/** The parent runner owns cleanup even when Bun bails before Playwright teardown. */
export function createTestTempDirectory(): Disposable & { path: string } {
  const path = mkdtempSync(join(scratchRoot, "vbt-"));
  writeFileSync(join(path, ".owner-pid"), String(process.pid), { mode: 0o600 });
  return {
    path,
    [Symbol.dispose](): void {
      rmSync(path, { recursive: true, force: true });
    },
  };
}

/**
 * Direct Bun tests share the same disk-backed scratch layout as runner children.
 * `afterTests` is Bun's `afterAll`: `bun test` ends without the process event
 * "exit", and with --isolate every file gets its own folder.
 */
export function installTestTempDirectory(
  afterTests: (dispose: () => void) => void,
): void {
  const current = tmpdir();
  if (dirname(current) === scratchRoot && scratchName.test(basename(current))) {
    return;
  }
  const scratch = createTestTempDirectory();
  process.env["TMPDIR"] = scratch.path;
  if (process.platform === "win32") {
    process.env["TEMP"] = scratch.path;
    process.env["TMP"] = scratch.path;
  }
  const dispose = (): void => scratch[Symbol.dispose]();
  // For a test that calls process.exit, and for a plain process a test started.
  process.once("exit", dispose);
  try {
    afterTests(dispose);
  } catch {
    // Only the test runner has hooks. A plain process ends through "exit".
  }
}
