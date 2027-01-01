import { afterAll, describe, expect, it } from "bun:test";
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join, resolve } from "node:path";

import { codingAgentChildEnv } from "./agent-guard";

const GUARDS = resolve(import.meta.dir, "../../../../../scripts/agent-bin");
// A checkout of its own with a copy of the guard: nothing here can reach ours.
const repo = mkdtempSync(join(tmpdir(), "repo-guard-"));
afterAll(() => rmSync(repo, { recursive: true, force: true }));

function write(path: string, content: string): void {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), content);
}

for (const file of [
  "repo-copy-guard.py",
  "importers.py",
  "next_command.py",
]) {
  cpSync(join(GUARDS, file), join(repo, "scripts/agent-bin", file));
}
for (const tool of ["rm", "mv", "git"]) {
  symlinkSync("repo-copy-guard.py", join(repo, "scripts/agent-bin", tool));
}
write(
  "tsconfig.json",
  `{ // comments and trailing commas, as in the real one
  "compilerOptions": { "paths": { "@/*": ["./src/*"], "next-vibe/*": ["./src/vibe/*"], }, },
}`,
);
write("src/vibe/used.ts", "export const used = 1;\n");
write("src/alias.ts", 'import { used } from "next-vibe/used";\n');
write("src/folder/index.ts", "export const index = 1;\n");
write("src/folder/leaf.ts", 'export * from "./inner";\n');
write("src/folder/inner.ts", "export const inner = 1;\n");
write("src/lazy.tsx", 'export const page = () => import(\n  "@/folder"\n);\n');
write("src/free.ts", 'import { join } from "node:path";\n');
write("src/routed.ts", "export const routed = 1;\n");
write("src/generated/index.ts", 'import "@/routed";\n');
const identity = "-c user.name=test -c user.email=test@example.com".split(" ");
for (const args of [
  ["init", "-q"],
  ["add", "."],
  [...identity, "commit", "-qm", "start"],
]) {
  spawnSync("git", args, { cwd: repo });
}

function guarded(
  command: string,
  cwd = repo,
): { status: number | null; output: string } {
  const [tool = "", ...args] = command.split(" ");
  const run = spawnSync(join(repo, "scripts/agent-bin", tool), args, {
    cwd,
    encoding: "utf8",
  });
  return { status: run.status, output: run.stdout + run.stderr };
}

describe.skipIf(process.platform === "win32")("repository guard", () => {
  it.each([
    ["rm src/vibe/used.ts", "src/alias.ts"],
    ["rm -rf src/vibe", "src/alias.ts"],
    ["rm src/folder/index.ts", "src/lazy.tsx"],
    ["rm src/folder/inner.ts", "src/folder/leaf.ts"],
    ["mv src/vibe/used.ts src/vibe/renamed.ts", "src/alias.ts"],
    ["mv -t .. src/vibe/used.ts", "src/alias.ts"],
    ["git rm -q src/vibe/used.ts", "src/alias.ts"],
    ["git -C src mv vibe/used.ts vibe/renamed.ts", "src/alias.ts"],
  ])("refuses %s and names the importer", (command, importer) => {
    const { status, output } = guarded(command);
    expect(output).toContain("these files are still imported");
    expect(output).toContain(importer);
    expect(status).toBe(1);
    expect(existsSync(join(repo, "src/vibe/used.ts"))).toBe(true);
    expect(existsSync(join(repo, "src/folder/index.ts"))).toBe(true);
  });

  it.each([
    "git reset -q",
    "git -C src reset HEAD alias.ts",
    "git stash",
    "git checkout -- src/free.ts",
    "git restore src/free.ts",
    "git restore --staged .",
    "git restore --staged --worktree src/free.ts",
    "git clean -fd",
    "git rebase main",
    "git merge main",
    "git pull",
    "git switch -c other",
  ])("refuses %s", (command) => {
    const { status, output } = guarded(command);
    expect(output).toContain("other agents have open work");
    expect(status).toBe(1);
  });

  it.each([
    "git status --short",
    "git stash list",
    "git clean -n",
    "git rm -q --cached src/vibe/used.ts",
    "git add src/vibe/used.ts",
    "git restore --staged src/free.ts",
    // Nothing imports it, or only code that `vibe gen` writes again.
    "rm src/free.ts",
    "rm src/routed.ts",
    // The import still resolves afterwards.
    "mv src/vibe/used.ts src/vibe/used.tsx",
    // The importer goes along.
    "rm -r src/vibe src/alias.ts",
  ])("lets %s run", (command) => {
    const { status, output } = guarded(command);
    expect(output).not.toContain("Refused");
    expect(status).toBe(0);
  });

  it("leaves a repository of its own alone", () => {
    const own = join(repo, ".tmp/own");
    mkdirSync(own, { recursive: true });
    spawnSync("git", ["init", "-q"], { cwd: own });
    expect(guarded("git reset -q", own).status).toBe(0);
  });

  it("stays behind an inherited rm check, which would skip it otherwise", () => {
    const check = "/home/me/.claude/rm-guard/1";
    const env = codingAgentChildEnv(
      { PATH: [check, "/usr/bin"].join(delimiter) },
      repo,
    );
    expect(env.PATH?.split(delimiter)).toEqual([
      check,
      join(repo, "scripts", "agent-bin"),
      "/usr/bin",
    ]);
  });
});
