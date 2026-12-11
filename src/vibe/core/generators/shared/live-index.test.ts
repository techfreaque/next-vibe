/**
 * Live index: a feature folder that appears in one go (created, moved or
 * copied in) gets its generator inputs indexed, although fs.watch reports
 * only the folder itself.
 */

import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  addDirectoryToLiveIndex,
  buildLiveIndex,
  clearDirtyFlags,
} from "./live-index";
import { toPosixPath } from "./utils";

describe("live index", () => {
  it("indexes the task and definition files of a new folder", () => {
    const index = buildLiveIndex();
    clearDirtyFlags(index);
    const root = mkdtempSync(join(tmpdir(), "live-index-"));
    const feature = join(root, "mail-sync");
    mkdirSync(feature);
    writeFileSync(join(feature, "task.ts"), "export const tasks = [];\n");
    writeFileSync(
      join(feature, "definition.ts"),
      "export default { POST: {} };\n",
    );
    writeFileSync(join(feature, "notes.ts"), "export {};\n");

    expect(addDirectoryToLiveIndex(index, "contact/mail-sync", feature)).toBe(
      true,
    );
    expect(index.taskFiles.has(toPosixPath(join(feature, "task.ts")))).toBe(
      true,
    );
    expect(
      index.definitionFiles.has(toPosixPath(join(feature, "definition.ts"))),
    ).toBe(true);
    expect(index.dirty.taskIndex).toBe(true);
    expect(index.dirty.endpoints).toBe(true);

    // Files and ignored folders are not directories to scan.
    expect(
      addDirectoryToLiveIndex(index, "contact/task.ts", join(feature, "task.ts")),
    ).toBe(false);
    expect(
      addDirectoryToLiveIndex(index, "node_modules/pkg", feature),
    ).toBe(false);
  });
});
