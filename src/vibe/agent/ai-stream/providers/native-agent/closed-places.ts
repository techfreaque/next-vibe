/**
 * The places of this computer that no agent works in: keys, logins, stored
 * chats and the system. One list for choosing a project folder and for what a
 * run in one gets to see.
 */

import "server-only";

import { readdirSync, realpathSync } from "node:fs";
import { homedir } from "node:os";
import { join, parse, resolve } from "node:path";

import { coreEnv } from "next-vibe/core/env";
import {
  LEGACY_ATLAS_DB,
  LEGACY_CLI_SESSION_PATH,
  LEGACY_HERMES_DB,
  LOCAL_STATE_DIR,
} from "next-vibe/working-paths";

import { agentEnv } from "../../../env";
import { isPathWithinRoot, nativeWorkspaceRoot, safeRealpath } from "./paths";

const SYSTEM_DIRS = [
  "/etc",
  "/proc",
  "/sys",
  "/dev",
  "/root",
  "/boot",
  "/run",
  "/var/run",
  "/private/etc",
  "/private/var/run",
] as const;

/** Keys and logins of this person, in their home folder. */
const HOME_ENTRIES = [
  ".ssh",
  ".aws",
  ".gnupg",
  ".kube",
  ".docker",
  ".claude",
  ".claude-accounts",
  ".codex",
  ".gemini",
  ".config",
  ".netrc",
  ".npmrc",
  ".pypirc",
  ".git-credentials",
] as const;

/** `path` is a real path, `place` may be a link. */
function liesIn(path: string, place: string): boolean {
  const real = safeRealpath(place);
  return (
    isPathWithinRoot(path, place) ||
    (real !== undefined && isPathWithinRoot(path, real))
  );
}

/**
 * Keys, logins and stored chats: closed also where the project lies around
 * them, and in the folder of this server when that is the project.
 */
export function secretPaths(): string[] {
  const root = realpathSync(coreEnv.PROJECT_ROOT ?? process.cwd());
  return [
    ...HOME_ENTRIES.map((name) => join(homedir(), name)),
    nativeWorkspaceRoot(agentEnv.NATIVE_AGENT_WORKSPACE_ROOT),
    ...readdirSync(root)
      .filter((name) => name.startsWith(".env") && name !== ".env.example")
      .map((name) => join(root, name)),
    ...[
      LOCAL_STATE_DIR,
      LEGACY_ATLAS_DB,
      LEGACY_HERMES_DB,
      LEGACY_CLI_SESSION_PATH,
    ].map((name) => join(root, name)),
    ...(agentEnv.CHAT_STORAGE_TYPE === "filesystem"
      ? [resolve(root, agentEnv.CHAT_STORAGE_PATH)]
      : []),
  ];
}

export function liesInSecretPlace(path: string): boolean {
  return secretPaths().some((secret) => liesIn(path, secret));
}

/** The file system, the home folder, the system and what holds keys: no project. */
export function isSensitiveHostPath(canonicalPath: string): boolean {
  const home = safeRealpath(homedir()) ?? resolve(homedir());
  return (
    parse(canonicalPath).root === canonicalPath ||
    // The home folder itself, or one around it.
    isPathWithinRoot(home, canonicalPath) ||
    [...HOME_ENTRIES.map((name) => join(home, name)), ...SYSTEM_DIRS].some(
      (place) => liesIn(canonicalPath, place),
    )
  );
}
