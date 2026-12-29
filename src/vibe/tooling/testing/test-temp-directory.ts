import {
  mkdirSync,
  mkdtempSync,
  readlinkSync,
  rmSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";

const scratchRoot = resolve(import.meta.dir, "../../../../.tmp/test-tmp");
const aliasRoot = "/tmp";
const scratchName = /^vbt-[a-zA-Z0-9]{6}$/;

function pointsToTestScratch(path: string, backing: string): boolean {
  try {
    return readlinkSync(path) === backing;
  } catch {
    return false;
  }
}

/** The parent runner owns cleanup even when Bun bails before Playwright teardown. */
export function createTestTempDirectory(): Disposable & { path: string } {
  mkdirSync(scratchRoot, { recursive: true, mode: 0o700 });
  const backing = mkdtempSync(join(scratchRoot, "vbt-"));
  // Keep the address short enough for native tool gateway Unix sockets.
  const path =
    process.platform === "win32" ? backing : join(aliasRoot, basename(backing));
  let ready = false;
  try {
    writeFileSync(join(backing, ".owner-pid"), String(process.pid), {
      mode: 0o600,
    });
    if (path !== backing) {
      symlinkSync(backing, path, "dir");
    }
    ready = true;
  } finally {
    if (!ready) {
      rmSync(backing, { recursive: true, force: true });
    }
  }
  return {
    path,
    [Symbol.dispose](): void {
      try {
        if (path !== backing && pointsToTestScratch(path, backing)) {
          unlinkSync(path);
        }
      } finally {
        rmSync(backing, { recursive: true, force: true });
      }
    },
  };
}

/** Direct Bun tests share the same disk-backed scratch layout as runner children. */
export function installTestTempDirectory(): void {
  const current = tmpdir();
  const name = basename(current);
  if (scratchName.test(name)) {
    const backing = join(scratchRoot, name);
    if (current === backing) {
      return;
    }
    if (
      current === join(aliasRoot, name) &&
      pointsToTestScratch(current, backing)
    ) {
      return;
    }
  }
  const scratch = createTestTempDirectory();
  process.env["TMPDIR"] = scratch.path;
  if (process.platform === "win32") {
    process.env["TEMP"] = scratch.path;
    process.env["TMP"] = scratch.path;
  }
  process.once("exit", () => scratch[Symbol.dispose]());
}
