import { expect, test } from "bun:test";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { join } from "node:path";

import { createTestTempDirectory } from "./test-temp-directory";

test("the test runner removes disk-backed scratch after a child is killed", async () => {
  const scratch = createTestTempDirectory();
  const leftover = join(scratch.path, "leftover");
  try {
    // A link would give a process started inside another path than the test.
    expect(realpathSync(scratch.path)).toBe(scratch.path);
    expect(scratch.path.length).toBeLessThan(40);
    const child = Bun.spawn(
      [
        process.execPath,
        "--eval",
        `await Bun.write(${JSON.stringify(leftover)}, "fixture");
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
});

/** Runs Bun with a preload that installs the scratch folder, as our own does. */
async function scratchFoldersOf(args: string[]): Promise<string[]> {
  using project = createTestTempDirectory();
  const created = join(project.path, "created");
  const tool = JSON.stringify(join(import.meta.dir, "test-temp-directory.ts"));
  await Bun.write(
    join(project.path, "preload.ts"),
    `import { afterAll } from "bun:test";
     import { appendFileSync } from "node:fs";
     import { tmpdir } from "node:os";
     import { installTestTempDirectory } from ${tool};
     installTestTempDirectory(afterAll);
     appendFileSync(${JSON.stringify(created)}, tmpdir() + "\\n");`,
  );
  for (const name of ["one", "two"]) {
    await Bun.write(
      join(project.path, `${name}.test.ts`),
      `import { afterAll, expect, test } from "bun:test";
       import { existsSync } from "node:fs";
       import { tmpdir } from "node:os";
       afterAll(() => { if (!existsSync(tmpdir())) { process.exit(9); } });
       test("has scratch", () => expect(existsSync(tmpdir())).toBe(true));`,
    );
  }
  const { TMPDIR: _inherited, BUN_OPTIONS: _options, ...env } = process.env;
  const child = Bun.spawn([process.execPath, ...args], {
    cwd: project.path,
    env,
    stdout: "ignore",
    stderr: "pipe",
  });
  const errors = await new Response(child.stderr).text();
  expect(await child.exited, errors).toBe(0);
  return readFileSync(created, "utf8").trim().split("\n");
}

test("every test file of an isolated run removes its scratch", async () => {
  const folders = await scratchFoldersOf([
    "test",
    "--isolate",
    "--preload",
    "./preload.ts",
  ]);
  expect(new Set(folders).size).toBe(2);
  expect(folders.filter((folder) => existsSync(folder))).toEqual([]);
});

test("a plain process with the test preload removes its scratch", async () => {
  const folders = await scratchFoldersOf([
    "--preload",
    "./preload.ts",
    "-e",
    "0",
  ]);
  expect(folders).toHaveLength(1);
  expect(folders.filter((folder) => existsSync(folder))).toEqual([]);
});
