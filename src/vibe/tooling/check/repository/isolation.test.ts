import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { afterEach, describe, expect, it } from "bun:test";

const REPO_ROOT = resolve(import.meta.dir, "../../../../..");
const VIBE_RUNTIME = join(
  REPO_ROOT,
  "src",
  "vibe",
  "platforms",
  "cli",
  "vibe-runtime.ts",
);
const REPO_NODE_MODULES = join(REPO_ROOT, "node_modules");

const tempDirs: string[] = [];

function makeTempDir(prefix: string): string {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

function writeMinimalFixtureProject(
  dir: string,
  fileName: string,
  source: string,
): void {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "package.json"), '{"name":"fixture"}\n');
  writeFileSync(join(dir, "bun.lock"), "");
  writeFileSync(
    join(dir, "tsconfig.json"),
    JSON.stringify(
      {
        compilerOptions: {
          strict: true,
          noEmit: true,
          target: "ESNext",
          module: "ESNext",
        },
        include: ["**/*.ts"],
      },
      null,
      2,
    ),
  );
  writeFileSync(
    join(dir, "check.config.ts"),
    `export default {
  vibeCheck: { fix: false, skipEslint: true, skipTypecheck: true },
  oxlint: {
    enabled: true,
    configPath: ".tmp/.oxlintrc.json",
    rules: { "no-debugger": "error" },
  },
  eslint: { enabled: false },
  typecheck: { enabled: false },
  prettier: { enabled: false },
  vscode: { enabled: false },
};\n`,
  );
  symlinkSync(REPO_NODE_MODULES, join(dir, "node_modules"));
  writeFileSync(join(dir, fileName), source);
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && existsSync(dir)) {
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe("VibeCheckRepository checkout isolation", () => {
  it("ignores inherited PROJECT_ROOT pointing at a foreign checkout on --full", async () => {
    const root = makeTempDir("vibe-check-iso-");
    const first = join(root, "first");
    const second = join(root, "second");

    writeMinimalFixtureProject(
      first,
      "foreign-checker-fixture.ts",
      "debugger;\n",
    );
    writeMinimalFixtureProject(
      second,
      "local-checker-fixture.ts",
      "debugger;\n",
    );

    const proc = Bun.spawn(
      [
        process.execPath,
        VIBE_RUNTIME,
        "--locale=en-US",
        "check",
        "--full",
        "--fix=false",
      ],
      {
        cwd: second,
        env: {
          ...process.env,
          PROJECT_ROOT: first,
          VIBE_CODING_AGENT: "1",
        },
        stdout: "pipe",
        stderr: "pipe",
      },
    );

    const [exitCode, stdout, stderr] = await Promise.all([
      proc.exited,
      new Response(proc.stdout).text(),
      new Response(proc.stderr).text(),
    ]);
    const combined = `${stdout}\n${stderr}`;

    expect(exitCode).toBe(1);
    expect(combined).toContain("local-checker-fixture.ts");
    expect(combined).not.toContain("foreign-checker-fixture.ts");
  }, 30_000);

  it("anchors coding-agent repo-wide refusal on cwd/config root rather than inherited PROJECT_ROOT", async () => {
    const root = makeTempDir("vibe-check-guard-iso-");
    const first = join(root, "first");
    const second = join(root, "second");

    writeMinimalFixtureProject(
      first,
      "foreign-checker-fixture.ts",
      "export const ok = 1;\n",
    );
    writeMinimalFixtureProject(
      second,
      "local-checker-fixture.ts",
      "export const ok = 2;\n",
    );

    // Passing the absolute path of `second` without `--full` MUST be refused
    // even when PROJECT_ROOT points at `first`.
    const proc = Bun.spawn(
      [
        process.execPath,
        VIBE_RUNTIME,
        "--locale=en-US",
        "check",
        "--fix=false",
        second,
      ],
      {
        cwd: second,
        env: {
          ...process.env,
          PROJECT_ROOT: first,
          VIBE_CODING_AGENT: "1",
        },
        stdout: "pipe",
        stderr: "pipe",
      },
    );

    const [exitCode, stdout, stderr] = await Promise.all([
      proc.exited,
      new Response(proc.stdout).text(),
      new Response(proc.stderr).text(),
    ]);
    const combined = `${stdout}\n${stderr}`;

    expect(exitCode).toBe(1);
    expect(combined).toContain("Refused: repo-wide check");
  }, 30_000);
});
