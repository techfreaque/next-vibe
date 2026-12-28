/**
 * Git hooks setup: installs a pre-commit guard. It refuses local paths (also
 * via `git commit --only -- <ignored-path>`, which bypasses `.gitignore`),
 * keys, and what the installation lists, and formats the committed code.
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
# Refuses local files, keys and what this installation keeps back, and formats the code of the commit as \`vibe check\` does.
# Two optional lists, one entry per line, # for comments:
#   git config vibe.commitWaitList <file>      paths that may not be committed yet (* matches all, a trailing / the folder)
#   git config vibe.commitPrivateWords <file>  words that may not be in new lines, such as server names
(
set -euo pipefail
export LC_ALL=C
tmp=$(mktemp -d); trap 'rm -rf -- "$tmp"' EXIT
refuse() { # <reason>: the findings come on stdin
  sort -u > "$tmp/found"
  [ -s "$tmp/found" ] || return 0
  { printf 'pre-commit guard: refusing to commit %s\\n' "$1"; sed 's/^/  - /' "$tmp/found"; } >&2
  exit 1
}
entries() { # <setting>: the lines of the list it names
  local list; list=$(git config --path "vibe.$1" || true)
  if [ -n "$list" ] && [ -f "$list" ]; then grep -vE '^[[:space:]]*(#|$)' "$list" || true; fi
}

git diff --cached --name-only --diff-filter=ACMR -z > "$tmp/files"
while IFS= read -r -d '' path; do
  case "$path" in
    scratchpad/*|*/scratchpad/*|.tmp/*|*/.tmp/*) printf '%s\\n' "$path"; continue;;
  esac
  case "\${path##*/}" in
    *.example) ;;
    .env|.env.*|*.local|*.local.*) printf '%s\\n' "$path";;
  esac
done < "$tmp/files" | refuse 'local files (scratchpad/, .tmp/, .env*, *.local, *.local.*)'

entries commitWaitList > "$tmp/waits"
if [ -s "$tmp/waits" ]; then
  mapfile -t waits < <(sed -e 's/[[\\]/\\\\&/g' -e 's:/$:/*:' "$tmp/waits")
  git diff --cached --name-only --no-renames -z | while IFS= read -r -d '' path; do
    for wait in "\${waits[@]}"; do
      case "$path" in $wait) printf '%s\\n' "$path"; break;; esac
    done
  done | refuse "files that wait for approval ($(git config vibe.commitWaitList))"
fi

git diff --cached --unified=0 --no-color --no-ext-diff --diff-filter=ACMR | awk '
  /^diff --git /{ body = 0 }
  !body && /^\\+\\+\\+ /{ file = substr($0, 7) }
  /^@@ /{ split(substr($3, 2), at, ","); line = at[1]; body = 1; next }
  body && /^\\+/{ print file ":" line++ "\\t" substr($0, 2) }' > "$tmp/added"
found() { cut -f1 "$tmp/match" | refuse "$1"; } # where it is, never what it is
forms='-----BEGIN [A-Z ]*PRIVATE KEY-----|(^|[^A-Za-z0-9])(sk-(ant-|proj-|or-v1-)?[A-Za-z0-9_-]{32,}|gh[pousr]_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{60,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|xox[baprs]-[0-9A-Za-z-]{20,}|[sr]k_live_[0-9A-Za-z]{20,}|whsec_[0-9A-Za-z+/]{30,})'
grep -aE -e "$forms" "$tmp/added" > "$tmp/match" || true
found 'keys'
values() { sed -nE "s/^[[:space:]]*(export )?[A-Za-z0-9_]*(KEY|SECRET|TOKEN|PASS)[A-Za-z0-9_]*=[\\"']?([^\\"' ]{16,}).*/\\3/p" "$1"; }
if [ -f .env ]; then
  { [ ! -f .env.example ] || values .env.example; } > "$tmp/public"
  grep -v PUBLIC .env | values /dev/stdin | { grep -vxF -f "$tmp/public" || true; } > "$tmp/values"
  grep -aF -f "$tmp/values" "$tmp/added" > "$tmp/match" || true
  found 'values of your .env'
fi
entries commitPrivateWords > "$tmp/words"
grep -aF -f "$tmp/words" "$tmp/added" > "$tmp/match" || true
found "words from $(git config vibe.commitPrivateWords || true)"

root=$PWD
formatter='${resolve(import.meta.dirname, "../check/config/format-staged.ts").replaceAll("'", "'\\''")}'
grep -zv '^src/generated/' "$tmp/files" > "$tmp/format-paths" || true
if [ -s "$tmp/format-paths" ] && [ -x node_modules/.bin/oxfmt ] && git show :check.config.ts > "$tmp/check.config.ts" 2>/dev/null; then
  git checkout-index -z --stdin --prefix="$tmp/old/" < "$tmp/format-paths"
  cp -a "$tmp/old" "$tmp/new"
  format_paths=()
  while IFS= read -r -d '' path; do
    if [ -f "$tmp/new/$path" ] && [ ! -L "$tmp/new/$path" ]; then format_paths+=("$path"); fi
  done < "$tmp/format-paths"
  if [ "\${#format_paths[@]}" -gt 0 ] && ! bun "$formatter" "$root" "$tmp/new" "$tmp/check.config.ts" "\${format_paths[@]}" > "$tmp/log" 2>&1; then
    { printf '%s\\n' 'pre-commit guard: staged formatting failed' >&2; cat "$tmp/log" >&2; }
    exit 1
  fi
  while IFS= read -r -d '' path; do
    if [ -L "$tmp/new/$path" ] || cmp -s "$tmp/old/$path" "$tmp/new/$path"; then continue; fi
    mode=$(git --literal-pathspecs ls-files -s -- "$path"); mode=\${mode%% *}
    printf '%s %s\\t%s\\0' "$mode" "$(git hash-object -w --path="$path" --stdin < "$tmp/new/$path")" "$path"
    if cmp -s "$path" "$tmp/old/$path"; then cat "$tmp/new/$path" > "$path"; fi # else it holds edits that are not in this commit
  done < "$tmp/format-paths" > "$tmp/formatted"
  if [ -s "$tmp/formatted" ]; then
    git update-index -z --index-info < "$tmp/formatted"
    # \`git commit -- <paths>\` commits from an index of its own and has the shared one ready beside it.
    case "\${GIT_INDEX_FILE:-}" in
      */next-index-*) GIT_INDEX_FILE=$(git rev-parse --absolute-git-dir)/index.lock git update-index -z --index-info < "$tmp/formatted";;
    esac
  fi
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
