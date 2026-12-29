import { expect, test } from "bun:test";
import { existsSync, realpathSync } from "node:fs";
import { join, resolve } from "node:path";

import { createTestTempDirectory } from "./test-temp-directory";

test("the test runner removes disk-backed scratch after a child is killed", async () => {
  const scratch = createTestTempDirectory();
  const backing = realpathSync(scratch.path);
  const root = realpathSync(
    resolve(import.meta.dir, "../../../../.tmp/test-tmp"),
  );
  const leftover = join(backing, "leftover");
  try {
    expect(backing.startsWith(`${root}/vbt-`)).toBe(true);
    const child = Bun.spawn(
      [
        process.execPath,
        "--eval",
        `await Bun.write(${JSON.stringify(join(scratch.path, "leftover"))}, "fixture");
         console.log("ready");
         setInterval(() => {}, 1_000);`,
      ],
      { stdout: "pipe" },
    );
    try {
      const reader = child.stdout.getReader();
      try {
        const decoder = new TextDecoder();
        let output = "";
        while (!output.includes("\n")) {
          const { value, done } = await reader.read();
          if (done) {
            break;
          }
          output += decoder.decode(value, { stream: true });
        }
        expect(output.trim()).toBe("ready");
        expect(await Bun.file(leftover).text()).toBe("fixture");
      } finally {
        reader.releaseLock();
      }
    } finally {
      child.kill("SIGKILL");
      await child.exited;
    }
    expect(existsSync(leftover)).toBe(true);
  } finally {
    scratch[Symbol.dispose]();
  }
  expect(existsSync(scratch.path)).toBe(false);
  expect(existsSync(backing)).toBe(false);
});
