/**
 * Unit tests for the pre-build deploy safety gate (`deploy-gate.ts`).
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

import { createEndpointLogger } from "../../logger/server";
import {
  buildGateChildEnv,
  checkedMarkerPath,
  gateOutlivesExport,
  type DeployGateDeps,
  decideDeployGateAction,
  evaluateVibeCheckResult,
  evaluateVibeGenResult,
  type GateCommandResult,
  gateDirtyMarkerPath,
  parsePorcelainPaths,
  runDeployGate,
  stripAnsi,
} from "./deploy-gate";
import { imagePushEnv } from "./env";
import { scopedTranslation } from "./i18n";

const TEST_SHA = "a".repeat(40);
const TEST_SHORT = TEST_SHA.slice(0, 10);
const { t } = scopedTranslation.scopedT("en-US");

function createStubLogger(): {
  logger: ReturnType<typeof createEndpointLogger>;
  warnings: string[];
  infos: string[];
  errors: string[];
} {
  const warnings: string[] = [];
  const infos: string[] = [];
  const errors: string[] = [];
  const base = createEndpointLogger(false, "en-US");
  const logger: ReturnType<typeof createEndpointLogger> = {
    ...base,
    warn: (message: string): void => {
      warnings.push(message);
    },
    info: (message: string): void => {
      infos.push(message);
    },
    error: (message: string): void => {
      errors.push(message);
    },
    debug: (): void => undefined,
  };
  return { logger, warnings, infos, errors };
}

function makeFakeDeps(options: {
  existingFiles?: Set<string>;
  fileContents?: Map<string, string>;
  dirEntries?: Map<string, string[]>;
  commandHandler: (
    command: string,
    args: string[],
  ) => GateCommandResult | Promise<GateCommandResult>;
}): {
  deps: DeployGateDeps;
  calls: { command: string; args: string[]; cwd: string }[];
  written: Map<string, string>;
  symlinks: { target: string; path: string }[];
  renames: { oldPath: string; newPath: string }[];
} {
  const existing = options.existingFiles ?? new Set<string>();
  const calls: { command: string; args: string[]; cwd: string }[] = [];
  const written = new Map<string, string>();
  const symlinks: { target: string; path: string }[] = [];
  const renames: { oldPath: string; newPath: string }[] = [];

  const deps: DeployGateDeps = {
    runCommand: async (command, args, cmdOpts) => {
      calls.push({ command, args, cwd: cmdOpts.cwd });
      return await options.commandHandler(command, args);
    },
    exists: (path) => existing.has(path),
    lstatExists: (path) => existing.has(path),
    mkdir: () => undefined,
    writeFile: (path, content) => {
      existing.add(path);
      written.set(path, content);
    },
    copyFile: (_src, dest) => {
      existing.add(dest);
    },
    symlink: (target, path) => {
      existing.add(path);
      symlinks.push({ target, path });
    },
    rename: (oldPath, newPath) => {
      existing.delete(oldPath);
      existing.add(newPath);
      renames.push({ oldPath, newPath });
    },
    readFile: (path) => options.fileContents?.get(path) ?? "",
    readDir: (path) => options.dirEntries?.get(path) ?? [],
    now: () => 1700000000000,
    isoNow: () => "2026-11-26T20:00:00.000Z",
    bunExecutable: "bun",
  };

  return { deps, calls, written, symlinks, renames };
}

describe("deploy-gate pure helpers", () => {
  it("strips ANSI color sequences and OSC-8 hyperlinks", () => {
    const esc = String.fromCharCode(27);
    const bel = String.fromCharCode(7);
    const colored = `${esc}[31m❌ TypeScript ${esc}]8;;vscode://file/a.ts${bel}FAILED TO RUN${esc}]8;;${bel}${esc}[0m`;
    expect(stripAnsi(colored)).toBe("❌ TypeScript FAILED TO RUN");
  });

  it("parses git status --porcelain paths without losing leading status spaces", () => {
    const status = [
      " M src/generated/endpoints/meta/en.ts",
      "?? src/generated/new-file.ts",
      " D src/generated/removed.ts",
      "R  src/generated/old.ts -> src/generated/renamed.ts",
      ' M "src/generated/with space.ts"',
      "",
    ].join("\n");
    expect(parsePorcelainPaths(status)).toEqual([
      "src/generated/endpoints/meta/en.ts",
      "src/generated/new-file.ts",
      "src/generated/removed.ts",
      "src/generated/renamed.ts",
      "src/generated/with space.ts",
    ]);
    expect(parsePorcelainPaths(status, { untrackedOnly: true })).toEqual([
      "src/generated/new-file.ts",
    ]);
    expect(parsePorcelainPaths("")).toEqual([]);
  });

  it("decides between skipCheck, cached marker, and full run", () => {
    expect(
      decideDeployGateAction({
        skipCheck: "  emergency hotfix  ",
        hasCheckedMarker: false,
      }),
    ).toEqual({ action: "skip", reason: "emergency hotfix" });
    expect(
      decideDeployGateAction({
        skipCheck: "   ",
        hasCheckedMarker: true,
      }),
    ).toEqual({ action: "cached" });
    expect(
      decideDeployGateAction({
        skipCheck: undefined,
        hasCheckedMarker: false,
      }),
    ).toEqual({ action: "run" });
  });

  it("clears parent-process root, mode, secret, and DB overrides in child env", () => {
    const env = buildGateChildEnv({
      NODE_ENV: "test",
      PATH: "/usr/bin",
      HOME: "/home/max",
      PROJECT_ROOT: "/repo",
      VIBE_START_TIME: "123",
      IS_PREVIEW_MODE: "true",
      VIBE_BUILD_PLACEHOLDER_ENV: "true",
      OPENROUTER_API_KEY: "sk-or-secret",
      VIBE_REGENERATE_EMBEDDINGS: "true",
      DATABASE_URL: "postgres://prod",
      HERMES_DATABASE_URL: "postgres://hermes",
    });
    expect(env.PATH).toBe("/usr/bin");
    expect(env.HOME).toBe("/home/max");
    expect(env.PROJECT_ROOT).toBeUndefined();
    expect(env.VIBE_START_TIME).toBeUndefined();
    expect(env.IS_PREVIEW_MODE).toBeUndefined();
    expect(env.VIBE_BUILD_PLACEHOLDER_ENV).toBeUndefined();
    expect(env.OPENROUTER_API_KEY).toBeUndefined();
    expect(env.VIBE_REGENERATE_EMBEDDINGS).toBeUndefined();
    expect(env.DATABASE_URL).toBeUndefined();
    expect(env.HERMES_DATABASE_URL).toBeUndefined();
  });
});

describe("evaluateVibeCheckResult", () => {
  it("passes when exit code is 0 and output confirms no issues", () => {
    expect(
      evaluateVibeCheckResult({
        exitCode: 0,
        signal: null,
        output:
          "✓ Oxlint 0 issues 1.2s\n✓ TypeScript 0 issues 4.3s\n✓ No issues found\n",
      }),
    ).toEqual({ ok: true });
  });

  it("passes when exit code is 0 with completed checkers and 0 errors", () => {
    expect(
      evaluateVibeCheckResult({
        exitCode: 0,
        signal: null,
        output:
          "✓ Oxlint 2 issues 1.2s\n✓ TypeScript 0 issues 4.3s\nSummary\nFiles: 1\nIssues: 2\n",
      }),
    ).toEqual({ ok: true });
  });

  it("fails as incomplete when output contains FAILED TO RUN even with exit code 0", () => {
    const esc = String.fromCharCode(27);
    const verdict = evaluateVibeCheckResult({
      exitCode: 0,
      signal: null,
      output: `❌ TypeScript ${esc}[31mFAILED TO RUN${esc}[0m - result unknown, NOT a pass`,
    });
    expect(verdict.ok).toBe(false);
    if (!verdict.ok) {
      expect(verdict.kind).toBe("incomplete");
      expect(verdict.detail).toContain("FAILED TO RUN");
    }
  });

  it("fails as incomplete on OOM SIGKILL signal or exit code 137", () => {
    const sigkill = evaluateVibeCheckResult({
      exitCode: null,
      signal: "SIGKILL",
      output: "",
    });
    expect(sigkill.ok).toBe(false);
    if (!sigkill.ok) {
      expect(sigkill.kind).toBe("incomplete");
      expect(sigkill.detail).toContain("SIGKILL");
    }

    const code137 = evaluateVibeCheckResult({
      exitCode: 137,
      signal: null,
      output: "",
    });
    expect(code137.ok).toBe(false);
    if (!code137.ok) {
      expect(code137.kind).toBe("incomplete");
    }
  });

  it("fails as incomplete when oxlint reports no files found to lint", () => {
    const verdict = evaluateVibeCheckResult({
      exitCode: 0,
      signal: null,
      output: "No files found to lint.\n✓ No issues found\n",
    });
    expect(verdict.ok).toBe(false);
    if (!verdict.ok) {
      expect(verdict.kind).toBe("incomplete");
    }
  });

  it("fails on non-zero exit code with errors", () => {
    const verdict = evaluateVibeCheckResult({
      exitCode: 1,
      signal: null,
      output: "❌ TypeScript 3 issues\nErrors: 3\n",
    });
    expect(verdict.ok).toBe(false);
    if (!verdict.ok) {
      expect(verdict.kind).toBe("errors");
      expect(verdict.detail).toContain("3 error(s)");
    }
  });

  it("fails as incomplete when exit code is 0 with empty output", () => {
    const verdict = evaluateVibeCheckResult({
      exitCode: 0,
      signal: null,
      output: "",
    });
    expect(verdict.ok).toBe(false);
    if (!verdict.ok) {
      expect(verdict.kind).toBe("incomplete");
    }
  });
});

describe("evaluateVibeGenResult", () => {
  it("passes with empty refreshedFiles when vibe gen succeeds and git status is clean", () => {
    expect(
      evaluateVibeGenResult(
        { exitCode: 0, signal: null, output: "✅ All generators completed\n" },
        "",
      ),
    ).toEqual({ ok: true, refreshedFiles: [] });
  });

  it("passes and reports refreshedFiles when vibe gen updates generated files", () => {
    const verdict = evaluateVibeGenResult(
      { exitCode: 0, signal: null, output: "✅ All generators completed\n" },
      " M src/generated/remote-capabilities/en/admin.json\n?? src/generated/new.ts\n",
    );
    expect(verdict).toEqual({
      ok: true,
      refreshedFiles: [
        "src/generated/remote-capabilities/en/admin.json",
        "src/generated/new.ts",
      ],
    });
  });

  it("fails when vibe gen exits non-zero", () => {
    const verdict = evaluateVibeGenResult(
      { exitCode: 1, signal: null, output: "Generators failed: endpoints\n" },
      "",
    );
    expect(verdict.ok).toBe(false);
    if (!verdict.ok) {
      expect(verdict.kind).toBe("errors");
    }
  });
});

describe("runDeployGate orchestration", () => {
  // The lane of this machine would replace the command the tests look for.
  const testLane = imagePushEnv.VIBE_OPS_DEPLOY_TEST_LANE;
  beforeAll(() => {
    imagePushEnv.VIBE_OPS_DEPLOY_TEST_LANE = undefined;
  });
  afterAll(() => {
    imagePushEnv.VIBE_OPS_DEPLOY_TEST_LANE = testLane;
  });

  const repoRoot = "/fake/repo";
  const buildRoot = "/fake/repo/.tmp/image-build";
  const contextDir = join(buildRoot, TEST_SHA);
  const runtimePath = join(
    contextDir,
    "src",
    "vibe",
    "platforms",
    "cli",
    "vibe-runtime.ts",
  );
  const baseExisting = (): Set<string> =>
    new Set([
      join(repoRoot, "node_modules"),
      runtimePath,
      join(contextDir, ".env.example"),
    ]);

  it("refuses a commit whose migration journal lists a tag without its SQL file, before any command runs", async () => {
    const { logger, errors } = createStubLogger();
    const journalPath = join(contextDir, "drizzle", "meta", "_journal.json");
    const existing = baseExisting();
    existing.add(journalPath);
    const { deps, calls } = makeFakeDeps({
      existingFiles: existing,
      fileContents: new Map([
        [
          journalPath,
          JSON.stringify({
            entries: [{ tag: "0001_first", when: 1 }, { tag: "0002_second", when: 2 }],
          }),
        ],
      ]),
      dirEntries: new Map([
        [join(contextDir, "drizzle"), ["0001_first.sql", "meta", "README.md"]],
      ]),
      commandHandler: () => ({ exitCode: 0, signal: null, output: "" }),
    });

    const result = await runDeployGate(
      {
        sha: TEST_SHA,
        shortSha: TEST_SHORT,
        contextDir,
        buildRoot,
        repoRoot,
        skipCheck: undefined,
      },
      logger,
      t,
      deps,
    );

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.message).toContain("0002_second");
    }
    expect(calls).toHaveLength(0);
    expect(errors.some((line) => line.includes("migration journal"))).toBe(
      true,
    );
  });

  it("skips checks with --skipCheck=<reason>, logs the reason, and never writes .checked", async () => {
    const { logger, warnings } = createStubLogger();
    const { deps, calls, written } = makeFakeDeps({
      existingFiles: baseExisting(),
      commandHandler: () => ({ exitCode: 0, signal: null, output: "" }),
    });

    const result = await runDeployGate(
      {
        sha: TEST_SHA,
        shortSha: TEST_SHORT,
        contextDir,
        buildRoot,
        repoRoot,
        skipCheck: "urgent rollback hotfix",
      },
      logger,
      t,
      deps,
    );

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({
        status: "skipped",
        reason: "urgent rollback hotfix",
      });
    }
    expect(calls).toHaveLength(0);
    expect(
      warnings.some((line) => line.includes("urgent rollback hotfix")),
    ).toBe(true);
    expect(written.has(checkedMarkerPath(buildRoot, TEST_SHA))).toBe(false);
  });

  it("skips checks when <fullsha>.checked marker already exists", async () => {
    const { logger, infos } = createStubLogger();
    const existing = baseExisting();
    existing.add(checkedMarkerPath(buildRoot, TEST_SHA));
    const { deps, calls } = makeFakeDeps({
      existingFiles: existing,
      commandHandler: () => ({ exitCode: 0, signal: null, output: "" }),
    });

    const result = await runDeployGate(
      {
        sha: TEST_SHA,
        shortSha: TEST_SHORT,
        contextDir,
        buildRoot,
        repoRoot,
        skipCheck: undefined,
      },
      logger,
      t,
      deps,
    );

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({ status: "cached" });
    }
    expect(calls).toHaveLength(0);
    expect(infos.some((line) => line.includes("already passed"))).toBe(true);
  });

  it("runs only the browser tests on a checked commit and leaves its .checked alone", async () => {
    const { logger } = createStubLogger();
    const existing = baseExisting();
    existing.add(checkedMarkerPath(buildRoot, TEST_SHA));
    const { deps, calls, written } = makeFakeDeps({
      existingFiles: existing,
      commandHandler: () => ({ exitCode: 0, signal: null, output: "" }),
    });

    const result = await runDeployGate(
      {
        sha: TEST_SHA,
        shortSha: TEST_SHORT,
        contextDir,
        buildRoot,
        repoRoot,
        skipCheck: undefined,
        browserTests: true,
      },
      logger,
      t,
      deps,
    );

    expect(result.success).toBe(true);
    expect(calls.some(({ args }) => args.includes("check"))).toBe(false);
    expect(calls.find(({ command }) => command === "bash")?.args.slice(1)).toEqual(
      [join(buildRoot, "browser-tests"), "browsers", TEST_SHA],
    );
    expect(written.has(checkedMarkerPath(buildRoot, TEST_SHA))).toBe(false);
  });

  it("runs vibe gen + vibe check, restores export artifacts, and writes .checked on pass", async () => {
    const { logger } = createStubLogger();
    const existing = baseExisting();
    const { deps, calls, written, symlinks, renames } = makeFakeDeps({
      existingFiles: existing,
      commandHandler: (command, args) => {
        if (command === "git" && args[0] === "init") {
          existing.add(join(contextDir, ".git"));
          return { exitCode: 0, signal: null, output: "" };
        }
        if (command === "bun" && args[1] === "gen") {
          existing.add(join(contextDir, ".tmp"));
          return { exitCode: 0, signal: null, output: "✅ done\n" };
        }
        if (command === "bun" && args[1] === "check") {
          return {
            exitCode: 0,
            signal: null,
            output:
              "✓ Oxlint 0 issues\n✓ TypeScript 0 issues\n✓ No issues found\n",
          };
        }
        return { exitCode: 0, signal: null, output: "" };
      },
    });

    const result = await runDeployGate(
      {
        sha: TEST_SHA,
        shortSha: TEST_SHORT,
        contextDir,
        buildRoot,
        repoRoot,
        skipCheck: undefined,
      },
      logger,
      t,
      deps,
    );

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({ status: "passed" });
    }
    expect(symlinks).toEqual([
      {
        target: join(repoRoot, "node_modules"),
        path: join(contextDir, "node_modules"),
      },
    ]);
    expect(
      calls.some((call) => call.command === "bun" && call.args[1] === "gen"),
    ).toBe(true);
    expect(
      calls.some(
        (call) =>
          call.command === "bun" &&
          call.args[1] === "check" &&
          call.args.includes("--full"),
      ),
    ).toBe(true);
    expect(
      gateOutlivesExport(
        written.get(checkedMarkerPath(buildRoot, TEST_SHA)) ?? "",
      ),
    ).toBe(true);
    // Gate artifacts and dirty marker were parked (never left in contextDir).
    expect(
      renames.some((r) => r.oldPath === join(contextDir, "node_modules")),
    ).toBe(true);
    expect(renames.some((r) => r.oldPath === join(contextDir, ".git"))).toBe(
      true,
    );
    expect(renames.some((r) => r.oldPath === join(contextDir, ".tmp"))).toBe(
      true,
    );
    expect(
      renames.some(
        (r) => r.oldPath === gateDirtyMarkerPath(buildRoot, TEST_SHA),
      ),
    ).toBe(true);
  });

  it("regenerates stale generated files in the snapshot, runs vibe check against them, and passes", async () => {
    const { logger } = createStubLogger();
    const existing = baseExisting();
    let statusCalls = 0;
    const { deps, calls, written } = makeFakeDeps({
      existingFiles: existing,
      commandHandler: (command, args) => {
        if (command === "git" && args[0] === "init") {
          existing.add(join(contextDir, ".git"));
          return { exitCode: 0, signal: null, output: "" };
        }
        if (command === "git" && args[0] === "status") {
          statusCalls += 1;
          return {
            exitCode: 0,
            signal: null,
            output:
              statusCalls === 1
                ? " M src/generated/remote-capabilities/en/admin.json\n M src/generated/remote-capabilities/version.ts\n"
                : "",
          };
        }
        if (command === "bun" && args[1] === "check") {
          return {
            exitCode: 0,
            signal: null,
            output:
              "✓ Oxlint 0 issues\n✓ TypeScript 0 issues\n✓ No issues found\n",
          };
        }
        return { exitCode: 0, signal: null, output: "" };
      },
    });

    const result = await runDeployGate(
      {
        sha: TEST_SHA,
        shortSha: TEST_SHORT,
        contextDir,
        buildRoot,
        repoRoot,
        skipCheck: undefined,
      },
      logger,
      t,
      deps,
    );

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({
        status: "passed",
        refreshedFiles: [
          "src/generated/remote-capabilities/en/admin.json",
          "src/generated/remote-capabilities/version.ts",
        ],
      });
    }
    expect(
      calls.some(
        (call) =>
          call.command === "git" &&
          call.args.includes("commit") &&
          call.args.includes("regenerated"),
      ),
    ).toBe(true);
    expect(
      calls.some((call) => call.command === "bun" && call.args[1] === "check"),
    ).toBe(true);
    expect(written.has(checkedMarkerPath(buildRoot, TEST_SHA))).toBe(true);
    // The regenerated files are only in this export.
    expect(
      gateOutlivesExport(
        written.get(checkedMarkerPath(buildRoot, TEST_SHA)) ?? "",
      ),
    ).toBe(false);
  });

  it("stops a commit whose tool policy is older than the definitions", async () => {
    const { logger } = createStubLogger();
    const existing = baseExisting();
    const { deps, calls, written } = makeFakeDeps({
      existingFiles: existing,
      commandHandler: (command, args) => {
        if (command === "git" && args[0] === "init") {
          existing.add(join(contextDir, ".git"));
        }
        return {
          exitCode: 0,
          signal: null,
          output:
            command === "git" && args[0] === "status"
              ? " M src/generated/endpoints/meta/ai-tool-policy.ts\n M src/generated/endpoints/meta/en.ts\n"
              : "",
        };
      },
    });

    const result = await runDeployGate(
      {
        sha: TEST_SHA,
        shortSha: TEST_SHORT,
        contextDir,
        buildRoot,
        repoRoot,
        skipCheck: undefined,
      },
      logger,
      t,
      deps,
    );

    expect(result).toMatchObject({
      success: false,
      message: expect.stringContaining("vibe gen --commit"),
    });
    expect(
      calls.some((call) => call.command === "bun" && call.args[1] === "check"),
    ).toBe(false);
    expect(written.has(checkedMarkerPath(buildRoot, TEST_SHA))).toBe(false);
  });

  it("runs a second vibe gen pass when pass 1 updates src/generated/env/*", async () => {
    const { logger } = createStubLogger();
    const existing = baseExisting();
    let statusCalls = 0;
    const { deps, calls } = makeFakeDeps({
      existingFiles: existing,
      commandHandler: (command, args) => {
        if (command === "git" && args[0] === "init") {
          existing.add(join(contextDir, ".git"));
          return { exitCode: 0, signal: null, output: "" };
        }
        if (command === "git" && args[0] === "status") {
          statusCalls += 1;
          if (statusCalls === 1) {
            return {
              exitCode: 0,
              signal: null,
              output: " M src/generated/env/keys.ts\n",
            };
          }
          if (statusCalls === 2) {
            return {
              exitCode: 0,
              signal: null,
              output:
                " M src/generated/env/keys.ts\n M src/generated/remote-capabilities/en/admin.json\n",
            };
          }
          return { exitCode: 0, signal: null, output: "" };
        }
        if (command === "bun" && args[1] === "check") {
          return {
            exitCode: 0,
            signal: null,
            output: "✓ Oxlint 0 issues\n✓ TypeScript 0 issues\n✓ No issues found\n",
          };
        }
        return { exitCode: 0, signal: null, output: "" };
      },
    });

    const result = await runDeployGate(
      {
        sha: TEST_SHA,
        shortSha: TEST_SHORT,
        contextDir,
        buildRoot,
        repoRoot,
        skipCheck: undefined,
      },
      logger,
      t,
      deps,
    );

    expect(result.success).toBe(true);
    const genCalls = calls.filter(
      (call) => call.command === "bun" && call.args[1] === "gen",
    );
    expect(genCalls).toHaveLength(2);
  });

  it("blocks deploy when vibe gen fails without running vibe check or writing .checked", async () => {
    const { logger } = createStubLogger();
    const existing = baseExisting();
    const { deps, calls, written } = makeFakeDeps({
      existingFiles: existing,
      commandHandler: (command, args) => {
        if (command === "git" && args[0] === "init") {
          existing.add(join(contextDir, ".git"));
          return { exitCode: 0, signal: null, output: "" };
        }
        if (command === "bun" && args[1] === "gen") {
          return {
            exitCode: 1,
            signal: null,
            output: "Generators failed: endpoints\n",
          };
        }
        return { exitCode: 0, signal: null, output: "" };
      },
    });

    const result = await runDeployGate(
      {
        sha: TEST_SHA,
        shortSha: TEST_SHORT,
        contextDir,
        buildRoot,
        repoRoot,
        skipCheck: undefined,
      },
      logger,
      t,
      deps,
    );

    expect(result.success).toBe(false);
    expect(
      calls.some((call) => call.command === "bun" && call.args[1] === "check"),
    ).toBe(false);
    expect(written.has(checkedMarkerPath(buildRoot, TEST_SHA))).toBe(false);
  });

  it("blocks deploy when vibe check outputs FAILED TO RUN and never writes .checked", async () => {
    const { logger } = createStubLogger();
    const existing = baseExisting();
    const { deps, written } = makeFakeDeps({
      existingFiles: existing,
      commandHandler: (command, args) => {
        if (command === "git" && args[0] === "init") {
          existing.add(join(contextDir, ".git"));
          return { exitCode: 0, signal: null, output: "" };
        }
        if (command === "bun" && args[1] === "check") {
          return {
            exitCode: 1,
            signal: null,
            output:
              "✓ Oxlint 0 issues 1.0s\n❌ TypeScript FAILED TO RUN - result unknown, NOT a pass\n",
          };
        }
        return { exitCode: 0, signal: null, output: "" };
      },
    });

    const result = await runDeployGate(
      {
        sha: TEST_SHA,
        shortSha: TEST_SHORT,
        contextDir,
        buildRoot,
        repoRoot,
        skipCheck: undefined,
      },
      logger,
      t,
      deps,
    );

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.message).toContain("FAILED TO RUN");
    }
    expect(written.has(checkedMarkerPath(buildRoot, TEST_SHA))).toBe(false);
  });

  it("blocks the release and names the failed release tests", async () => {
    const { logger } = createStubLogger();
    const { deps, calls, written } = makeFakeDeps({
      existingFiles: baseExisting(),
      commandHandler: (command, args) => {
        if (command === "bash") {
          return {
            exitCode: 1,
            signal: null,
            output:
              "PASSED gateway\nFAILED shard-2: src/a.test.ts > keeps the balance\n",
          };
        }
        return {
          exitCode: 0,
          signal: null,
          output: args[1] === "check" ? "✓ No issues found\n" : "",
        };
      },
    });

    const result = await runDeployGate(
      {
        sha: TEST_SHA,
        shortSha: TEST_SHORT,
        contextDir,
        buildRoot,
        repoRoot,
        skipCheck: undefined,
      },
      logger,
      t,
      deps,
    );

    expect(calls.some((call) => call.command === "bash")).toBe(true);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.message).toContain(
        "shard-2: src/a.test.ts > keeps the balance",
      );
      expect(result.message).not.toContain("gateway");
    }
    expect(written.has(checkedMarkerPath(buildRoot, TEST_SHA))).toBe(false);
  });

  it("keeps regenerated output in contextDir on pass while reverting check-time edits and cleaning gate artifacts", async () => {
    const sandboxRoot = join(
      process.cwd(),
      ".tmp",
      `deploy-gate-fs-pass-${String(Date.now())}`,
    );
    try {
      const fakeRepoRoot = join(sandboxRoot, "repo");
      const fakeBuildRoot = join(fakeRepoRoot, ".tmp", "image-build");
      const fakeExportDir = join(fakeBuildRoot, TEST_SHA);
      const fakeRuntime = join(
        fakeExportDir,
        "src",
        "vibe",
        "platforms",
        "cli",
        "vibe-runtime.ts",
      );
      const generatedFile = join(
        fakeExportDir,
        "src",
        "generated",
        "sample.ts",
      );
      const extraGeneratedFile = join(
        fakeExportDir,
        "src",
        "generated",
        "extra.ts",
      );
      const sourceFile = join(fakeExportDir, "src", "source.ts");

      mkdirSync(join(fakeRepoRoot, "node_modules"), { recursive: true });
      mkdirSync(join(fakeExportDir, "src", "vibe", "platforms", "cli"), {
        recursive: true,
      });
      mkdirSync(join(fakeExportDir, "src", "generated"), { recursive: true });
      writeFileSync(
        join(fakeExportDir, ".gitignore"),
        "node_modules\n/.tmp\n/.env\n",
      );
      writeFileSync(join(fakeExportDir, ".env.example"), "FOO=bar\n");
      writeFileSync(fakeRuntime, "// stub runtime\n");
      writeFileSync(generatedFile, "export const v = 1;\n");
      writeFileSync(sourceFile, "export const original = true;\n");

      const { logger } = createStubLogger();

      const passResult = await runDeployGate(
        {
          sha: TEST_SHA,
          shortSha: TEST_SHORT,
          contextDir: fakeExportDir,
          buildRoot: fakeBuildRoot,
          repoRoot: fakeRepoRoot,
          skipCheck: undefined,
        },
        logger,
        t,
        {
          runCommand: async (command, args, opts) => {
            if (command === "bun" && args[1] === "gen") {
              writeFileSync(generatedFile, "export const v = 2;\n");
              writeFileSync(extraGeneratedFile, "export const extra = true;\n");
              return { exitCode: 0, signal: null, output: "✅ gen ran\n" };
            }
            if (command === "bun" && args[1] === "check") {
              // Simulate check auto-formatting a source file and leaving a stray file.
              writeFileSync(sourceFile, "export const reformatted = true;\n");
              writeFileSync(
                join(fakeExportDir, "stray-check.tmp"),
                "stray\n",
              );
              return {
                exitCode: 0,
                signal: null,
                output:
                  "✓ Oxlint 0 issues\n✓ TypeScript 0 issues\n✓ No issues found\n",
              };
            }
            if (command === "bash") {
              // The tests must not see the example values, nor walk up to a real .env.
              expect(readFileSync(join(fakeExportDir, ".env"), "utf-8")).toBe(
                "",
              );
              return { exitCode: 0, signal: null, output: "PASSED shard-1\n" };
            }
            const proc = Bun.spawn([command, ...args], {
              cwd: opts.cwd,
              stdout: "pipe",
              stderr: "pipe",
            });
            const [stdout, stderr, exitCode] = await Promise.all([
              new Response(proc.stdout).text(),
              new Response(proc.stderr).text(),
              proc.exited,
            ]);
            return { exitCode, signal: null, output: `${stdout}${stderr}` };
          },
          bunExecutable: "bun",
        },
      );

      expect(passResult.success).toBe(true);
      // Regenerated output is preserved in contextDir for docker buildx!
      expect(readFileSync(generatedFile, "utf-8")).toBe(
        "export const v = 2;\n",
      );
      expect(readFileSync(extraGeneratedFile, "utf-8")).toBe(
        "export const extra = true;\n",
      );
      // Check-time mutations and stray files were reverted/parked.
      expect(readFileSync(sourceFile, "utf-8")).toBe(
        "export const original = true;\n",
      );
      expect(existsSync(join(fakeExportDir, "stray-check.tmp"))).toBe(false);
      expect(existsSync(join(fakeExportDir, ".git"))).toBe(false);
      expect(existsSync(join(fakeExportDir, ".env"))).toBe(false);
      expect(existsSync(join(fakeExportDir, ".tmp"))).toBe(false);
      expect(() => lstatSync(join(fakeExportDir, "node_modules"))).toThrow();
      expect(existsSync(gateDirtyMarkerPath(fakeBuildRoot, TEST_SHA))).toBe(
        false,
      );
      expect(existsSync(checkedMarkerPath(fakeBuildRoot, TEST_SHA))).toBe(true);
    } finally {
      rmSync(sandboxRoot, { recursive: true, force: true });
    }
  });

  it("restores original exported files and cleans temporary artifacts on disk when vibe check fails after regen", async () => {
    const sandboxRoot = join(
      process.cwd(),
      ".tmp",
      `deploy-gate-fs-fail-${String(Date.now())}`,
    );
    try {
      const fakeRepoRoot = join(sandboxRoot, "repo");
      const fakeBuildRoot = join(fakeRepoRoot, ".tmp", "image-build");
      const fakeExportDir = join(fakeBuildRoot, TEST_SHA);
      const fakeRuntime = join(
        fakeExportDir,
        "src",
        "vibe",
        "platforms",
        "cli",
        "vibe-runtime.ts",
      );
      const generatedFile = join(
        fakeExportDir,
        "src",
        "generated",
        "sample.ts",
      );

      mkdirSync(join(fakeRepoRoot, "node_modules"), { recursive: true });
      mkdirSync(join(fakeExportDir, "src", "vibe", "platforms", "cli"), {
        recursive: true,
      });
      mkdirSync(join(fakeExportDir, "src", "generated"), { recursive: true });
      writeFileSync(
        join(fakeExportDir, ".gitignore"),
        "node_modules\n/.tmp\n/.env\n",
      );
      writeFileSync(join(fakeExportDir, ".env.example"), "FOO=bar\n");
      writeFileSync(fakeRuntime, "// stub runtime\n");
      writeFileSync(generatedFile, "export const v = 1;\n");

      const { logger } = createStubLogger();

      const failResult = await runDeployGate(
        {
          sha: TEST_SHA,
          shortSha: TEST_SHORT,
          contextDir: fakeExportDir,
          buildRoot: fakeBuildRoot,
          repoRoot: fakeRepoRoot,
          skipCheck: undefined,
        },
        logger,
        t,
        {
          runCommand: async (command, args, opts) => {
            if (command === "bun" && args[1] === "gen") {
              writeFileSync(generatedFile, "export const v = 2;\n");
              writeFileSync(
                join(fakeExportDir, "src", "generated", "extra.ts"),
                "export const extra = true;\n",
              );
              return { exitCode: 0, signal: null, output: "✅ gen ran\n" };
            }
            if (command === "bun" && args[1] === "check") {
              writeFileSync(
                join(fakeExportDir, "stray-check.tmp"),
                "stray\n",
              );
              return {
                exitCode: 1,
                signal: null,
                output: "❌ TypeScript 1 issue\nErrors: 1\n",
              };
            }
            const proc = Bun.spawn([command, ...args], {
              cwd: opts.cwd,
              stdout: "pipe",
              stderr: "pipe",
            });
            const [stdout, stderr, exitCode] = await Promise.all([
              new Response(proc.stdout).text(),
              new Response(proc.stderr).text(),
              proc.exited,
            ]);
            return { exitCode, signal: null, output: `${stdout}${stderr}` };
          },
          bunExecutable: "bun",
        },
      );

      expect(failResult.success).toBe(false);
      // Export dir was restored to exact original content with no gate leftovers.
      expect(readFileSync(generatedFile, "utf-8")).toBe(
        "export const v = 1;\n",
      );
      expect(
        existsSync(join(fakeExportDir, "src", "generated", "extra.ts")),
      ).toBe(false);
      expect(existsSync(join(fakeExportDir, "stray-check.tmp"))).toBe(false);
      expect(existsSync(join(fakeExportDir, ".git"))).toBe(false);
      expect(existsSync(join(fakeExportDir, ".env"))).toBe(false);
      expect(existsSync(join(fakeExportDir, ".tmp"))).toBe(false);
      expect(() => lstatSync(join(fakeExportDir, "node_modules"))).toThrow();
      expect(existsSync(gateDirtyMarkerPath(fakeBuildRoot, TEST_SHA))).toBe(
        false,
      );
      expect(existsSync(checkedMarkerPath(fakeBuildRoot, TEST_SHA))).toBe(
        false,
      );
    } finally {
      rmSync(sandboxRoot, { recursive: true, force: true });
    }
  });
});
