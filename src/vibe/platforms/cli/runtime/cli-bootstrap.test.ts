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

import { isMcpCliInvocation, sanitizeCliProjectRoot } from "./cli-bootstrap";

const REPO_ROOT = resolve(import.meta.dir, "../../../../..");
const VIBE_RUNTIME = resolve(import.meta.dir, "../vibe-runtime.ts");
const CLI_BOOTSTRAP_PATH = resolve(import.meta.dir, "cli-bootstrap.ts");
const CORE_ENV_PATH = resolve(REPO_ROOT, "src/vibe/core/env.ts");
const REPO_NODE_MODULES = join(REPO_ROOT, "node_modules");

const tempDirs: string[] = [];

function makeTempDir(prefix: string): string {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && existsSync(dir)) {
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe("cli-bootstrap PROJECT_ROOT isolation", () => {
  it("detects mcp subcommand while ignoring flags and later positional args", () => {
    expect(isMcpCliInvocation(["bun", "vibe-runtime.ts", "mcp"])).toBe(true);
    expect(
      isMcpCliInvocation(["bun", "vibe-runtime.ts", "--hermes", "mcp"]),
    ).toBe(true);
    expect(
      isMcpCliInvocation(["bun", "vibe-runtime.ts", "-l", "en-US", "mcp"]),
    ).toBe(true);
    expect(
      isMcpCliInvocation(["bun", "vibe-runtime.ts", "check", "--full"]),
    ).toBe(false);
    expect(isMcpCliInvocation(["bun", "vibe-runtime.ts", "check", "mcp"])).toBe(
      false,
    );
    expect(
      isMcpCliInvocation([
        "bun",
        "vibe-runtime.ts",
        "check",
        "src/vibe/platforms/mcp",
      ]),
    ).toBe(false);
  });

  it("drops mismatched PROJECT_ROOT on non-MCP runs and preserves MCP or matching roots", () => {
    const mismatchedEnv: NodeJS.ProcessEnv = { PROJECT_ROOT: "/foreign/repo" };
    expect(
      sanitizeCliProjectRoot(
        mismatchedEnv,
        "/export/checkout",
        "/export/checkout",
        ["bun", "vibe-runtime.ts", "check", "--full"],
      ),
    ).toBe(true);
    expect(mismatchedEnv.PROJECT_ROOT).toBeUndefined();

    const matchingEnv: NodeJS.ProcessEnv = { PROJECT_ROOT: "/same/repo" };
    expect(
      sanitizeCliProjectRoot(matchingEnv, "/same/repo/src", "/same/repo", [
        "bun",
        "vibe-runtime.ts",
        "check",
      ]),
    ).toBe(false);
    expect(matchingEnv.PROJECT_ROOT).toBe("/same/repo");

    const mcpEnv: NodeJS.ProcessEnv = { PROJECT_ROOT: "/configured/mcp-root" };
    expect(
      sanitizeCliProjectRoot(mcpEnv, "/elsewhere", "/elsewhere", [
        "bun",
        "vibe-runtime.ts",
        "mcp",
      ]),
    ).toBe(false);
    expect(mcpEnv.PROJECT_ROOT).toBe("/configured/mcp-root");
  });

  it("sanitizes inherited PROJECT_ROOT before coreEnv freezes on non-MCP runs and preserves it for mcp", async () => {
    const child = makeTempDir("vibe-bootstrap-order-");
    writeFileSync(join(child, "package.json"), '{"name":"child"}\n');
    writeFileSync(join(child, "bun.lock"), "");

    const script = `import ${JSON.stringify(CLI_BOOTSTRAP_PATH)};
const { coreEnv } = await import(${JSON.stringify(CORE_ENV_PATH)});
process.stdout.write(JSON.stringify({
  envProjectRoot: process.env.PROJECT_ROOT ?? null,
  coreProjectRoot: coreEnv.PROJECT_ROOT ?? null,
}));`;
    const entryPath = join(child, "probe.ts");
    writeFileSync(entryPath, script);

    const nonMcpProc = Bun.spawn([process.execPath, entryPath, "check"], {
      cwd: child,
      env: { ...process.env, PROJECT_ROOT: "/foreign/repo" },
      stdout: "pipe",
      stderr: "pipe",
    });
    const [nonMcpCode, nonMcpOut, nonMcpErr] = await Promise.all([
      nonMcpProc.exited,
      new Response(nonMcpProc.stdout).text(),
      new Response(nonMcpProc.stderr).text(),
    ]);
    expect(nonMcpCode, nonMcpErr).toBe(0);
    expect(JSON.parse(nonMcpOut)).toEqual({
      envProjectRoot: null,
      coreProjectRoot: null,
    });

    const mcpProc = Bun.spawn(
      [process.execPath, entryPath, "-l", "en-US", "mcp"],
      {
        cwd: child,
        env: { ...process.env, PROJECT_ROOT: "/configured/mcp-root" },
        stdout: "pipe",
        stderr: "pipe",
      },
    );
    const [mcpCode, mcpOut, mcpErr] = await Promise.all([
      mcpProc.exited,
      new Response(mcpProc.stdout).text(),
      new Response(mcpProc.stderr).text(),
    ]);
    expect(mcpCode, mcpErr).toBe(0);
    expect(JSON.parse(mcpOut)).toEqual({
      envProjectRoot: "/configured/mcp-root",
      coreProjectRoot: "/configured/mcp-root",
    });
  });

  it("isolates direct vibe-runtime.ts check --full to cwd even with untouched VibeCheckRepository and foreign PROJECT_ROOT", async () => {
    const root = makeTempDir("vibe-bootstrap-disjoint-");
    const first = join(root, "first");
    const second = join(root, "second");

    for (const [dir, fileName] of [
      [first, "foreign-checker-fixture.ts"],
      [second, "local-checker-fixture.ts"],
    ] as const) {
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "package.json"), '{"name":"fixture"}\n');
      writeFileSync(join(dir, "bun.lock"), "");
      writeFileSync(
        join(dir, "tsconfig.json"),
        '{"compilerOptions":{"strict":true,"noEmit":true},"include":["**/*.ts"]}\n',
      );
      writeFileSync(
        join(dir, "check.config.ts"),
        `export default {
  vibeCheck: { fix: false, skipEslint: true, skipTypecheck: true },
  oxlint: {
    enabled: true,
    configPath: ".tmp/.oxlintrc.json",
    ignorePatterns: ["node_modules", ".tmp"],
    rules: { "no-debugger": "error" },
  },
  eslint: { enabled: false },
  typecheck: { enabled: false },
  prettier: { enabled: false },
  vscode: { enabled: false },
};\n`,
      );
      symlinkSync(REPO_NODE_MODULES, join(dir, "node_modules"));
      writeFileSync(join(dir, fileName), "debugger;\n");
    }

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
});
