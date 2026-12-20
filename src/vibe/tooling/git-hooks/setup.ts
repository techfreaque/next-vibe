/**
 * Git hooks setup — installs a pre-commit guard that blocks staging or
 * committing ignored/local paths (`scratchpad/`, `.tmp/`, `.env*`, `*.local.*`),
 * including via `git commit --only -- <ignored-path>` which bypasses `.gitignore`.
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
# Blocks committing local/ignored paths even when passed to \`git commit --only -- <path>\`.
_vibe_blocked=()
while IFS= read -r -d '' _vibe_path; do
  _vibe_base="\${_vibe_path##*/}"
  case "$_vibe_path" in
    scratchpad/*|*/scratchpad/*|.tmp/*|*/.tmp/*)
      _vibe_blocked+=("$_vibe_path")
      continue
      ;;
  esac
  case "$_vibe_base" in
    *.example)
      continue
      ;;
    .env|.env.*|*.local|*.local.*)
      _vibe_blocked+=("$_vibe_path")
      ;;
  esac
done < <(git diff --cached --name-only --diff-filter=ACMR -z)

if (( \${#_vibe_blocked[@]} > 0 )); then
  printf 'pre-commit guard: refusing to commit local/ignored path(s):\\n' >&2
  for _vibe_p in "\${_vibe_blocked[@]}"; do
    printf '  - %s\\n' "$_vibe_p" >&2
  done
  printf 'Blocked patterns: scratchpad/, .tmp/, .env* (except *.example), *.local / *.local.* (except *.example).\\n' >&2
  exit 1
fi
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
