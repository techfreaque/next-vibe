import { describe, expect, it } from "bun:test";
import { join } from "node:path";

import { getProjectRoot } from "@/env/paths";

import { createTestTempDirectory } from "../test-temp-directory";

const runner = join(import.meta.dir, "run.ts");
const passing = 'import { test } from "bun:test"; test("finished", () => {});';

async function runFixture(files: Record<string, string>): Promise<{
  code: number;
  stdout: string;
  stderr: string;
}> {
  using scratch = createTestTempDirectory();
  for (const [file, contents] of Object.entries(files)) {
    await Bun.write(join(scratch.path, file), contents);
  }
  const child = Bun.spawn(
    [
      process.execPath,
      "--no-env-file",
      "-e",
      `import { runTests } from ${JSON.stringify(runner)}; process.exit(await runTests(${JSON.stringify(Object.keys(files))}, []));`,
    ],
    {
      cwd: scratch.path,
      env: { ...process.env, CI: "true", NO_COLOR: "1" },
      stdout: "pipe",
      stderr: "pipe",
      timeout: 10_000,
    },
  );
  const [code, stdout, stderr] = await Promise.all([
    child.exited,
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
  ]);
  return { code, stdout, stderr };
}

describe("release shard process results", () => {
  it("reports success after Bun finishes all selected files", async () => {
    const result = await runFixture({
      "src/first.test.ts": passing,
      "src/second.test.ts": passing,
    });
    expect(result.stderr).toContain("Ran 2 tests across 2 files.");
    expect(result.code).toBe(0);
  });

  it("rejects a clean exit before Bun reports its summary", async () => {
    const result = await runFixture({
      "src/early.test.ts": "process.exit(0);",
    });
    expect(result.stderr).toContain("Bun run incomplete");
    expect(result.stderr).toContain("Summary received: no");
    expect(result.code).toBe(1);
  });

  it("names the interrupted file even when the coordinator prints a summary", async () => {
    const result = await runFixture({
      "src/first.test.ts": passing,
      "src/interrupted.test.ts":
        'import { test } from "bun:test"; test("interrupted", () => { process.kill(process.pid, "SIGTERM"); });',
    });
    expect(result.stderr).toContain("Summary received: yes");
    expect(result.stdout).toContain(
      "1 failing files:\n  src/interrupted.test.ts\n    worker crashed: SIGTERM",
    );
    expect(result.code).toBe(1);
  });
});

// A script nobody starts before the release fails only there, after all shards.
it("has no shell script that Bash cannot read", () => {
  const listed = Bun.spawnSync(["git", "ls-files", "*.sh"], {
    cwd: getProjectRoot(),
  });
  const files = listed.stdout.toString().trim().split("\n");
  expect(files).toContain("src/vibe/tooling/testing/ci/run-app-replays.sh");
  const broken = files.flatMap((file) =>
    Bun.spawnSync(["bash", "-n", file], { cwd: getProjectRoot() })
      .stderr.toString()
      .trim(),
  );
  expect(broken.filter(Boolean)).toEqual([]);
});
