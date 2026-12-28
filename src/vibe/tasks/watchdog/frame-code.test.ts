import { afterAll, beforeAll, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { codeAtBuiltFrames } from "./frame-code";

const root = mkdtempSync(join(tmpdir(), "frame-code-"));
const chunks = join(root, ".next-prod", "server", "chunks");
const file = join(chunks, "7.js");
const call = "JSON.parse(body)";

beforeAll(() => {
  mkdirSync(chunks, { recursive: true });
  writeFileSync(file, `first\n${"a;".repeat(200)}${call}${";b".repeat(200)}\n`);
});
afterAll(() => {
  rmSync(root, { recursive: true });
});

it("keeps the code at a place of the build, once per place", async () => {
  const place = `parse ${file}:2:401`;
  const code = await codeAtBuiltFrames(
    `parse [Unknown Executable] x3; ${place} x2; ${place} < g node_modules/x/y.js:1:2`,
    3,
  );
  expect(code).toContain(call);
  expect(code).not.toContain(" | ");
  expect(code?.length).toBeLessThan(130);
});

it("says nothing for a file that is gone or a frame without a column", async () => {
  expect(await codeAtBuiltFrames(`${chunks}/8.js:1:1`, 3)).toBeUndefined();
  expect(await codeAtBuiltFrames(`${file}:2 x4`, 3)).toBeUndefined();
});
