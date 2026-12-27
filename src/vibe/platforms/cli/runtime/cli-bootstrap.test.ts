import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { afterEach, describe, expect, it } from "bun:test";

import { isMcpCliInvocation, sanitizeCliProjectRoot } from "./cli-bootstrap";

const REPO_ROOT = resolve(import.meta.dir, "../../../../..");
const CLI_BOOTSTRAP_PATH = resolve(import.meta.dir, "cli-bootstrap.ts");
const RUN_CLI_PATH = resolve(import.meta.dir, "run-cli.ts");
const CORE_ENV_PATH = resolve(REPO_ROOT, "src/vibe/core/env.ts");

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
    const mismatchedEnv: NodeJS.ProcessEnv = { NODE_ENV: "test", PROJECT_ROOT: "/foreign/repo" };
    expect(
      sanitizeCliProjectRoot(
        mismatchedEnv,
        "/export/checkout",
        "/export/checkout",
        ["bun", "vibe-runtime.ts", "check", "--full"],
      ),
    ).toBe(true);
    expect(mismatchedEnv.PROJECT_ROOT).toBeUndefined();

    const matchingEnv: NodeJS.ProcessEnv = { NODE_ENV: "test", PROJECT_ROOT: "/same/repo" };
    expect(
      sanitizeCliProjectRoot(matchingEnv, "/same/repo/src", "/same/repo", [
        "bun",
        "vibe-runtime.ts",
        "check",
      ]),
    ).toBe(false);
    expect(matchingEnv.PROJECT_ROOT).toBe("/same/repo");

    const mcpEnv: NodeJS.ProcessEnv = { NODE_ENV: "test", PROJECT_ROOT: "/configured/mcp-root" };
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

  it("anchors run-cli.ts projectRoot and coreEnv.PROJECT_ROOT on divergent archive cwd without leaking foreign PROJECT_ROOT", async () => {
    const root = makeTempDir("vibe-bootstrap-disjoint-");
    const first = join(root, "first");
    const second = join(root, "second");

    mkdirSync(first, { recursive: true });
    mkdirSync(second, { recursive: true });
    writeFileSync(join(first, "package.json"), '{"name":"first"}\n');
    writeFileSync(join(first, "bun.lock"), "");
    writeFileSync(join(first, ".env"), "ARCHIVE_MARKER=first-foreign\n");

    writeFileSync(join(second, "package.json"), '{"name":"second"}\n');
    writeFileSync(join(second, "bun.lock"), "");
    writeFileSync(join(second, ".env"), "ARCHIVE_MARKER=second-local\n");

    const probePath = join(second, "run-cli-import-probe.ts");
    // The probe exits like the CLI does: without DATABASE_URL the import starts
    // the embedded database, which keeps a process alive.
    writeFileSync(
      probePath,
      `import { projectRoot } from ${JSON.stringify(RUN_CLI_PATH)};
import { coreEnv } from ${JSON.stringify(CORE_ENV_PATH)};
process.stdout.write(JSON.stringify({
  cwd: process.cwd(),
  projectRoot,
  envProjectRoot: process.env.PROJECT_ROOT ?? null,
  coreProjectRoot: coreEnv.PROJECT_ROOT ?? null,
  archiveMarker: process.env.ARCHIVE_MARKER ?? null,
}), () => process.exit(0));`,
    );

    const cleanEnv: Record<string, string> = {};
    for (const [key, value] of Object.entries(process.env)) {
      if (value !== undefined && key !== "ARCHIVE_MARKER") {
        cleanEnv[key] = value;
      }
    }
    cleanEnv["PROJECT_ROOT"] = first;

    const proc = Bun.spawn([process.execPath, probePath, "help"], {
      cwd: second,
      env: cleanEnv,
      stdout: "pipe",
      stderr: "pipe",
    });

    const [exitCode, stdout, stderr] = await Promise.all([
      proc.exited,
      new Response(proc.stdout).text(),
      new Response(proc.stderr).text(),
    ]);

    expect(exitCode, stderr).toBe(0);
    expect(JSON.parse(stdout)).toEqual({
      cwd: second,
      projectRoot: second,
      envProjectRoot: null,
      coreProjectRoot: null,
      archiveMarker: "second-local",
    });
  }, 30_000);
});
