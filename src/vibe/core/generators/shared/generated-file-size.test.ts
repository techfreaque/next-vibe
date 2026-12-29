import { expect, it } from "bun:test";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { writeGeneratedFile } from "./utils";

it("refuses a generated file that GitHub would not take", async () => {
  const dir = mkdtempSync(join(tmpdir(), "vibe-generated-size-"));
  try {
    const small = join(dir, "small.json");
    await writeGeneratedFile(small, "[]\n");
    expect(existsSync(small)).toBe(true);
    const large = join(dir, "large.json");
    await expect(writeGeneratedFile(large, "x".repeat(50_000_001))).rejects.toThrow(
      "large.json would be 50 MB",
    );
    expect(existsSync(large)).toBe(false);
  } finally {
    rmSync(dir, { recursive: true });
  }
});
