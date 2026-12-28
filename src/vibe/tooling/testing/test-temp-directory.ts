import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** The parent runner owns cleanup even when Bun bails before Playwright teardown. */
export function createTestTempDirectory(): Disposable & { path: string } {
  const path = mkdtempSync(join(tmpdir(), "vibe-test-tmp-"));
  return {
    path,
    [Symbol.dispose](): void {
      rmSync(path, { recursive: true, force: true });
    },
  };
}
