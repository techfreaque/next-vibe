import { expect, it } from "bun:test";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { readProcFile, releaseProcFile } from "./proc-file";

it("reads the current text on every call, also when it outgrows the first read", async () => {
  const folder = await mkdtemp(join(tmpdir(), "proc-file-"));
  const path = join(folder, "counter");
  try {
    await writeFile(path, "usage 1\n");
    expect(readProcFile(path)).toBe("usage 1\n");
    const long = `${"cpu 1 2 3\n".repeat(3_000)}end\n`;
    await writeFile(path, long);
    expect(readProcFile(path)).toBe(long);
    await writeFile(path, "usage 2\n");
    expect(readProcFile(path)).toBe("usage 2\n");
  } finally {
    releaseProcFile(path);
    await rm(folder, { recursive: true });
  }
});

it("opens a file again after a failed read", async () => {
  const folder = await mkdtemp(join(tmpdir(), "proc-file-"));
  const path = join(folder, "counter");
  try {
    expect(readProcFile(path)).toBeUndefined();
    await writeFile(path, "usage 1\n");
    expect(readProcFile(path)).toBe("usage 1\n");
  } finally {
    releaseProcFile(path);
    await rm(folder, { recursive: true });
  }
});
