import assert from "node:assert/strict";
import { join } from "node:path";
import { after, test } from "node:test";

import { readSourcePolicyRows } from "../runtime/state-store";
import { removeTestDirs, testDir } from "./test-paths.fixture";

after(removeTestDirs);

test("processes changing one usage rule at the same time lose no change", async () => {
  const dir = testDir("agent-source-policies-");
  const fixture = join(import.meta.dirname, "source-policy-writer.fixture.ts");
  const children = Array.from({ length: 8 }, () =>
    Bun.spawn([process.execPath, fixture, dir, "10"], {
      stdout: "ignore",
      stderr: "inherit",
    }),
  );
  let reads = 0;
  let running = true;
  const exits = Promise.all(children.map((child) => child.exited)).finally(
    () => {
      running = false;
    },
  );
  while (running) {
    readSourcePolicyRows(dir);
    reads++;
    await Bun.sleep(5);
  }
  assert.deepEqual(
    await exits,
    children.map(() => 0),
  );
  assert.ok(reads > 0);
  assert.equal(readSourcePolicyRows(dir)[0]?.pacing, "80");
});
