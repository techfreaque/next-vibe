/**
 * The rules a project keeps for its coding agents: `AGENTS.md` for everyone
 * who works on it, and the gitignored `AGENTS.local.md` for this installation.
 *
 * Read at run time, on the server, for one prompt. The local text is never
 * generated, stored with a skill or sent to a browser as part of one.
 */

import "server-only";

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const SHARED_RULES_FILE = "AGENTS.md";
export const LOCAL_RULES_FILE = "AGENTS.local.md";

/** The repository around `dir`, or `dir` itself outside of one. */
function projectRoot(dir: string): string {
  const start = resolve(dir);
  let current = start;
  while (!existsSync(join(current, ".git"))) {
    const parent = dirname(current);
    if (parent === current) {
      return start;
    }
    current = parent;
  }
  return current;
}

/** Most projects have no local file, so a missing one is a normal state. */
function readRules(root: string, file: string): string | null {
  const path = join(root, file);
  return existsSync(path) ? readFileSync(path, "utf8").trim() || null : null;
}

/** The rules for everyone who works on the project, or null without any. */
function sharedProjectRules(dir: string): string | null {
  const rules = readRules(projectRoot(dir), SHARED_RULES_FILE);
  return rules && `## Project rules (${SHARED_RULES_FILE})\n\n${rules}`;
}

/** This installation's own rules as a prompt section, or null without any. */
export function localProjectRules(dir: string): string | null {
  const rules = readRules(projectRoot(dir), LOCAL_RULES_FILE);
  return (
    rules &&
    `## Rules of this installation (${LOCAL_RULES_FILE})\n\nThey win over ${SHARED_RULES_FILE} and the general project rules. Use and quote them freely with the person you work for, but keep them out of commits, generated files and messages to third parties. A sub-agent you start may not have them: tell it to read ${SHARED_RULES_FILE} and ${LOCAL_RULES_FILE} first.\n\n${rules}`
  );
}

/**
 * All rules of the project around `dir`. `known` is a project whose shared
 * rules the prompt already carries.
 */
export function projectRules(dir: string, known: string | null): string[] {
  return [
    known !== null && projectRoot(known) === projectRoot(dir)
      ? null
      : sharedProjectRules(dir),
    localProjectRules(dir),
  ].filter((section) => section !== null);
}

/**
 * The rules a CLI does not load by itself when it works in `dir`. Codex and
 * Antigravity read AGENTS.md. Claude Code runs without the host's settings
 * (`--setting-sources ""`), which also turns its project files off.
 */
export function missingProjectRules(
  cli: "claude" | "codex" | "agy" | "open-code",
  dir: string,
): string[] {
  return [
    cli === "claude" ? sharedProjectRules(dir) : null,
    localProjectRules(dir),
  ].filter((section) => section !== null);
}
