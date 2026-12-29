import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  truncateSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { installPreCommitHook, uninstallPreCommitHook } from "./setup";

const tempDirs: string[] = [];

function createTempRepo(): string {
  const dir = mkdtempSync(join(tmpdir(), "vibe-git-hooks-test-"));
  tempDirs.push(dir);
  const run = (args: string[]): void => {
    const res = spawnSync("git", args, { cwd: dir, encoding: "utf8" });
    expect(res.status).toBe(0);
  };
  run(["init", "-q"]);
  run(["config", "user.email", "test@example.com"]);
  run(["config", "user.name", "Test User"]);
  writeFileSync(
    join(dir, ".gitignore"),
    "/scratchpad\n/.tmp\n/.env\n/*.local.*\n",
    "utf8",
  );
  writeFileSync(join(dir, "README.md"), "# Test\n", "utf8");
  run(["add", ".gitignore", "README.md"]);
  run(["commit", "-q", "-m", "Initial commit"]);
  return dir;
}

function writeRepoFile(repo: string, relPath: string, content: string): void {
  const full = join(repo, relPath);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content, "utf8");
}

function git(
  repo: string,
  args: string[],
): { status: number | null; stdout: string; stderr: string } {
  const res = spawnSync("git", args, { cwd: repo, encoding: "utf8" });
  return { status: res.status, stdout: res.stdout, stderr: res.stderr };
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && existsSync(dir)) {
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe("git-hooks pre-commit guard", () => {
  it("blocks committing ignored/local paths including via git commit --only", async () => {
    const repo = createTempRepo();
    const first = await installPreCommitHook(repo);
    expect(first.failed).toBeUndefined();
    expect(first.changed).toHaveLength(1);

    // Idempotent second install
    const second = await installPreCommitHook(repo);
    expect(second.failed).toBeUndefined();
    expect(second.changed).toHaveLength(0);

    const blockedPaths = [
      "scratchpad/notes/secret.md",
      ".tmp/cache.txt",
      ".env",
      ".env.staging",
      "AGENTS.local.md",
      "ha/ha.local.env",
      "ha/failover/ha.env.s1.local",
      "ha/edge-dns/zone.records.local",
    ];

    for (const relPath of blockedPaths) {
      writeRepoFile(repo, relPath, "local content\n");
      // Force-add to simulate staging or --only on a tracked/ignored file
      const addRes = git(repo, ["add", "-f", relPath]);
      expect(addRes.status).toBe(0);
      const commitRes = git(repo, [
        "commit",
        "--only",
        "-m",
        `Attempt ${relPath}`,
        "--",
        relPath,
      ]);
      expect(commitRes.status).not.toBe(0);
      expect(commitRes.stderr).toContain("pre-commit guard");
      expect(commitRes.stderr).toContain(relPath);
      // Unstage before next case
      git(repo, ["reset", "-q", "HEAD", "--", relPath]);
    }
  });

  it("allows normal files, *.example files, and deleting forbidden files", async () => {
    const repo = createTempRepo();
    await installPreCommitHook(repo);

    writeRepoFile(repo, ".env.example", "FOO=bar\n");
    writeRepoFile(repo, "ha/ha.local.env.example", "HA_DOMAIN=example.com\n");
    writeRepoFile(repo, "src/app.ts", "export const ok = true;\n");

    expect(
      git(repo, [
        "add",
        ".env.example",
        "ha/ha.local.env.example",
        "src/app.ts",
      ]).status,
    ).toBe(0);
    const okCommit = git(repo, ["commit", "-q", "-m", "Allowed files"]);
    expect(okCommit.status).toBe(0);

    // Simulate untracking a previously committed scratchpad file (--no-verify to seed, then rm with hook active)
    writeRepoFile(repo, "scratchpad/legacy.md", "legacy\n");
    expect(git(repo, ["add", "-f", "scratchpad/legacy.md"]).status).toBe(0);
    expect(
      git(repo, ["commit", "--no-verify", "-q", "-m", "Seed legacy"]).status,
    ).toBe(0);

    expect(git(repo, ["rm", "-q", "scratchpad/legacy.md"]).status).toBe(0);
    const rmCommit = git(repo, [
      "commit",
      "--only",
      "-q",
      "-m",
      "Untrack legacy scratchpad file",
      "--",
      "scratchpad/legacy.md",
    ]);
    expect(rmCommit.status).toBe(0);
  });

  it("refuses a new line with a key without printing it, and lets one be removed", async () => {
    const repo = createTempRepo();
    const key = ["sk", "live", "x".repeat(24)].join("_");
    const path = "src/[id]/a b.ts";
    writeRepoFile(repo, path, `// ${key}\n`);
    git(repo, ["add", "src"]);
    expect(git(repo, ["commit", "-q", "-m", "Seed"]).status).toBe(0);
    await installPreCommitHook(repo);

    writeRepoFile(repo, "src/other.ts", `// first line\n// ${key}\n`);
    git(repo, ["add", "src/other.ts"]);
    const refused = git(repo, ["commit", "-m", "Key"]);
    expect(refused.status).not.toBe(0);
    expect(refused.stderr).toContain("src/other.ts");
    expect(refused.stderr).not.toContain(key);
    git(repo, ["reset", "-q"]);

    writeRepoFile(repo, path, "// gone\n");
    expect(git(repo, ["commit", "-m", "Gone", "--", "src"]).status).toBe(0);
  });

  it("names a file GitHub does not take before the commit", async () => {
    const repo = createTempRepo();
    await installPreCommitHook(repo);
    const limit = 100 * 1024 * 1024;
    writeRepoFile(repo, "src/a b.json", "");
    truncateSync(join(repo, "src/a b.json"), limit + 1);
    git(repo, ["add", "src"]);
    const refused = git(repo, ["commit", "-m", "Large"]);
    expect(refused.status).not.toBe(0);
    expect(refused.stderr).toContain(`${String(limit + 1)} src/a b.json`);

    truncateSync(join(repo, "src/a b.json"), limit);
    git(repo, ["add", "src"]);
    expect(git(repo, ["commit", "-m", "At the limit"]).status).toBe(0);
  }, 60_000);

  it("preserves custom hook content on install and uninstall", async () => {
    const repo = createTempRepo();
    const hookPath = join(repo, ".git", "hooks", "pre-commit");
    writeFileSync(
      hookPath,
      "#!/usr/bin/env bash\necho custom-hook-ran\n",
      "utf8",
    );

    const installed = await installPreCommitHook(repo);
    expect(installed.changed).toEqual([hookPath]);
    const contentAfterInstall = readFileSync(hookPath, "utf8");
    expect(contentAfterInstall).toContain("echo custom-hook-ran");
    expect(contentAfterInstall).toContain("# BEGIN next-vibe pre-commit guard");

    const uninstalled = await uninstallPreCommitHook(repo);
    expect(uninstalled.changed).toEqual([hookPath]);
    const contentAfterUninstall = readFileSync(hookPath, "utf8");
    expect(contentAfterUninstall).toContain("echo custom-hook-ran");
    expect(contentAfterUninstall).not.toContain(
      "# BEGIN next-vibe pre-commit guard",
    );
  });
});
