import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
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

  it("refuses keys, listed words and files that wait, without printing them", async () => {
    const repo = createTempRepo();
    await installPreCommitHook(repo);
    const password = "a-long-local-password";
    writeRepoFile(repo, ".env", `ADMIN_PASSWORD="${password}"\nMODE=test\n`);
    writeRepoFile(repo, ".tmp/words", "# servers\nhost-one.example\n");
    writeRepoFile(repo, ".tmp/waits", "src/[id]/\nsrc/home-*\n");
    git(repo, ["config", "vibe.commitPrivateWords", ".tmp/words"]);
    git(repo, ["config", "vibe.commitWaitList", ".tmp/waits"]);

    const refused = [
      ["src/a.ts", `// ${["sk", "live", "x".repeat(24)].join("_")}`],
      ["src/b.ts", `// ${password}`],
      ["src/c.ts", "// runs on host-one.example"],
      ["src/[id]/page.ts", "// unapproved draft"],
      ["src/home-hero.ts", "// unapproved draft"],
    ];
    for (const [path, content] of refused) {
      writeRepoFile(repo, path, `// first line\n${content}\n`);
      git(repo, ["add", "--", `:(literal)${path}`]);
      const commit = git(repo, ["commit", "-m", path]);
      expect(commit.status).not.toBe(0);
      expect(commit.stderr).toContain(path);
      expect(commit.stderr).not.toContain(content.slice(3));
      git(repo, ["reset", "-q"]);
    }

    writeRepoFile(repo, "src/i/page.ts", "// MODE=test\n");
    git(repo, ["add", "src/i/page.ts"]);
    expect(git(repo, ["commit", "-m", "Free"]).status).toBe(0);
  });

  it("commits formatted code by path and leaves nothing behind in the index", async () => {
    const repo = createTempRepo();
    await installPreCommitHook(repo);
    symlinkSync(
      join(process.cwd(), "node_modules"),
      join(repo, "node_modules"),
    );
    writeRepoFile(
      repo,
      "check.config.ts",
      `export default {
        prettier: { enabled: true, semi: true },
        oxlint: {
          enabled: true,
          jsPlugins: ["eslint-plugin-simple-import-sort"],
          lintableExtensions: [".ts"],
          nonExtensiveIgnorePatterns: ["**/*.test.ts"],
          rules: { "simple-import-sort/imports": "error" },
        },
      };`,
    );
    git(repo, ["add", "check.config.ts"]);
    expect(git(repo, ["commit", "-m", "Configure the formatter"]).status).toBe(
      0,
    );
    const paths = ["src/[id]/a b.ts", "src/other.ts"];
    for (const path of paths) {
      writeRepoFile(
        repo,
        path,
        'import { z } from "zod";\nimport { resolve } from "node:path";\nexport const a={z,resolve}\n',
      );
    }
    git(repo, ["add", "-N", "src"]);
    const commit = git(repo, [
      "commit",
      "-m",
      "One",
      "--",
      `:(literal)${paths[0]}`,
    ]);
    expect(commit.stderr).toBe("");
    expect(commit.status).toBe(0);
    const formatted =
      'import { resolve } from "node:path";\n\nimport { z } from "zod";\nexport const a = { z, resolve };\n';
    expect(git(repo, ["show", `HEAD:${paths[0]}`]).stdout).toBe(formatted);
    expect(readFileSync(join(repo, paths[0]), "utf8")).toBe(formatted);
    // The other file keeps its open state, and the committed one is clean.
    expect(git(repo, ["status", "--porcelain"]).stdout).toBe(
      " A src/other.ts\n?? node_modules\n",
    );

    // Edits after staging stay out of the commit and in the file.
    writeRepoFile(repo, paths[1], "export const b=1\n");
    git(repo, ["add", paths[1]]);
    writeRepoFile(repo, paths[1], "export const b=1\nexport const c=2\n");
    expect(git(repo, ["commit", "-m", "Two"]).status).toBe(0);
    expect(git(repo, ["show", `HEAD:${paths[1]}`]).stdout).toBe(
      "export const b = 1;\n",
    );
    expect(readFileSync(join(repo, paths[1]), "utf8")).toContain("c=2");

    writeRepoFile(repo, paths[1], "export const = ;\n");
    const broken = git(repo, ["commit", "-m", "Broken", "--", paths[1]]);
    expect(broken.status).not.toBe(0);
    expect(broken.stderr).toContain("staged formatting failed");

    const ignored = "src/standalone.test.ts";
    const source = "export const testOnly=1\n";
    writeRepoFile(repo, ignored, source);
    git(repo, ["add", "-N", ignored]);
    const testOnly = git(repo, ["commit", "-m", "Test only", "--", ignored]);
    expect(testOnly.stderr).toBe("");
    expect(testOnly.status).toBe(0);
    expect(git(repo, ["show", `HEAD:${ignored}`]).stdout).toBe(source);
  });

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
