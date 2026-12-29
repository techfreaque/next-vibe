/**
 * Git hooks setup: installs a pre-commit guard. It refuses local paths (also
 * via `git commit --only -- <ignored-path>`, which bypasses `.gitignore`),
 * files too large for GitHub and keys. Lines of your own go outside its block in the hook file.
 *
 * Discovered by the `setup-index` generator and run by `vibe setup` (and
 * `bun install` postinstall). See docs/patterns/setup.md.
 */

import "server-only";

import { spawnSync } from "node:child_process";
import { existsSync, promises as fs } from "node:fs";
import { dirname, isAbsolute, resolve } from "node:path";

import chalk from "chalk";

import { getProjectRoot } from "@/env/paths";

import type { SetupResult } from "../../core/setup/types";
import { parseError } from "../../core/utils/parse-error";
import type { EndpointLogger } from "../../logger/types";

export const description = "Git pre-commit guard";

const HOOK_SHEBANG = "#!/usr/bin/env bash";
const BLOCK_START = "# BEGIN next-vibe pre-commit guard";
const BLOCK_END = "# END next-vibe pre-commit guard";

const MANAGED_BLOCK = `${BLOCK_START}
# Refuses local files, also with \`git commit --only -- <path>\`, files over 100 MB and keys.
(
set -euo pipefail
refuse() { # <reason>: the findings come on stdin
  local found; found=$(sort -u)
  [ -z "$found" ] || { printf 'pre-commit guard: refusing to commit %s:\\n%s\\n' "$1" "$found" >&2; exit 1; }
}
git diff --cached --name-only --diff-filter=ACMR -z | while IFS= read -r -d '' path; do
  case "$path" in
    scratchpad/*|*/scratchpad/*|.tmp/*|*/.tmp/*) printf '%s\\n' "$path";;
    *.example) ;;
    .env|*/.env|.env.*|*/.env.*|*.local|*.local.*) printf '%s\\n' "$path";;
  esac
done | refuse 'local files (scratchpad/, .tmp/, .env*, *.local, *.local.*)'
git diff --cached --raw --no-abbrev --diff-filter=ACMR | awk -F'\\t' '{ split($1, entry, " "); if (entry[2] != "160000") print entry[4], $NF }' |
  git cat-file --batch-check='%(objectsize) %(rest)' | awk '$1 > 104857600' |
  refuse 'files over 100 MB, which GitHub does not take (size in bytes)'
keys='-----BEGIN [A-Z ]*PRIVATE KEY-----|(^|[^A-Za-z0-9])(sk-(ant-|proj-|or-v1-)?[A-Za-z0-9_-]{32,}|gh[pousr]_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{60,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|xox[baprs]-[0-9A-Za-z-]{20,}|[sr]k_live_[0-9A-Za-z]{20,}|whsec_[0-9A-Za-z+/]{30,})'
added_keys() { # [-- <path>]: how many added lines hold a key; a failing git stops the commit
  git --literal-pathspecs diff --cached --unified=0 --no-ext-diff --diff-filter=ACMR "$@" | { grep -a '^+' || true; } | { grep -acE -e "$keys" || true; }
}
# One pass over the whole diff: git's own search (-G) takes minutes on large generated files.
total=$(added_keys)
if [ "$total" != 0 ]; then
  git diff --cached --name-only --diff-filter=ACMR -z | while IFS= read -r -d '' path; do
    if [ "$(added_keys -- "$path")" != 0 ]; then printf '%s\\n' "$path"; fi
  done | refuse 'keys'
fi
)
[ $? = 0 ] || exit 1
${BLOCK_END}
`;

function resolvePreCommitHookPath(repoRoot: string): string | null {
  const result = spawnSync(
    "git",
    ["rev-parse", "--git-path", "hooks/pre-commit"],
    {
      cwd: repoRoot,
      encoding: "utf8",
    },
  );
  if (result.status !== 0) {
    return null;
  }
  const raw = result.stdout.trim();
  if (!raw) {
    return null;
  }
  return isAbsolute(raw) ? raw : resolve(repoRoot, raw);
}

function stripManagedBlock(content: string): string {
  const startIdx = content.indexOf(BLOCK_START);
  if (startIdx === -1) {
    return content;
  }
  const endIdx = content.indexOf(BLOCK_END, startIdx);
  if (endIdx === -1) {
    return content;
  }
  const afterEnd = endIdx + BLOCK_END.length;
  const trailingNewline = content[afterEnd] === "\n" ? 1 : 0;
  const before = content.slice(0, startIdx);
  const after = content.slice(afterEnd + trailingNewline);
  return `${before}${after}`;
}

function renderHookContent(existing: string | null): string {
  if (existing === null) {
    return `${HOOK_SHEBANG}\nset -euo pipefail\n\n${MANAGED_BLOCK}`;
  }
  const withoutBlock = stripManagedBlock(existing);
  const separator =
    withoutBlock.length > 0 && !withoutBlock.endsWith("\n") ? "\n" : "";
  return `${withoutBlock}${separator}${MANAGED_BLOCK}`;
}

export async function installPreCommitHook(
  repoRoot: string,
): Promise<{ changed: string[]; skipped?: boolean; failed?: string }> {
  const hookPath = resolvePreCommitHookPath(repoRoot);
  if (!hookPath) {
    return { changed: [], skipped: true };
  }

  try {
    const existing = existsSync(hookPath)
      ? await fs.readFile(hookPath, "utf8")
      : null;
    const next = renderHookContent(existing);
    if (existing === next) {
      await fs.chmod(hookPath, 0o755);
      return { changed: [] };
    }
    await fs.mkdir(dirname(hookPath), { recursive: true });
    await fs.writeFile(hookPath, next, { encoding: "utf8", mode: 0o755 });
    await fs.chmod(hookPath, 0o755);
    return { changed: [hookPath] };
  } catch (error) {
    return { changed: [], failed: parseError(error).message };
  }
}

export async function uninstallPreCommitHook(
  repoRoot: string,
): Promise<{ changed: string[]; failed?: string }> {
  const hookPath = resolvePreCommitHookPath(repoRoot);
  if (!hookPath || !existsSync(hookPath)) {
    return { changed: [] };
  }

  try {
    const existing = await fs.readFile(hookPath, "utf8");
    if (!existing.includes(BLOCK_START)) {
      return { changed: [] };
    }
    const stripped = stripManagedBlock(existing);
    const remainingLines = stripped
      .split("\n")
      .map((line) => line.trim())
      .filter(
        (line) =>
          line.length > 0 &&
          line !== HOOK_SHEBANG &&
          line !== "set -euo pipefail",
      );
    if (remainingLines.length === 0) {
      await fs.unlink(hookPath);
    } else {
      await fs.writeFile(hookPath, stripped, "utf8");
    }
    return { changed: [hookPath] };
  } catch (error) {
    return { changed: [], failed: parseError(error).message };
  }
}

export async function install(logger: EndpointLogger): Promise<SetupResult> {
  const result = await installPreCommitHook(getProjectRoot());
  if (result.failed !== undefined) {
    return {
      changed: result.changed,
      summary: result.failed,
      failed: result.failed,
    };
  }
  if (result.skipped) {
    return { changed: [], summary: "skipped (not a git repository)" };
  }
  logger.info(`${chalk.green("✓")} ${description}`);
  return {
    changed: result.changed,
    summary:
      result.changed.length > 0
        ? "installed pre-commit guard"
        : "pre-commit guard already up to date",
  };
}

export async function uninstall(): Promise<SetupResult> {
  const result = await uninstallPreCommitHook(getProjectRoot());
  if (result.failed !== undefined) {
    return {
      changed: result.changed,
      summary: result.failed,
      failed: result.failed,
    };
  }
  return {
    changed: result.changed,
    summary:
      result.changed.length > 0
        ? "removed pre-commit guard"
        : "pre-commit guard not present",
  };
}
