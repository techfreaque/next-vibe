import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** The parent runner owns cleanup even when Bun bails before Playwright teardown. */
export function createTestTempDirectory(): Disposable & { path: string } {
  // Native tool gateways add a workspace and a run ID below TMPDIR.
  // Leave room for both in the Unix socket path.
  const path = mkdtempSync(join(tmpdir(), "vbt-"));
  return {
    path,
    [Symbol.dispose](): void {
      rmSync(path, { recursive: true, force: true });
    },
  };
}
