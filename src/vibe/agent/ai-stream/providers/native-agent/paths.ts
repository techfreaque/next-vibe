import "server-only";

import { realpathSync } from "node:fs";
import { homedir } from "node:os";
import { isAbsolute, join, relative, resolve, sep } from "node:path";

/** `~` expanded, default `~/.cache/vibe-native-agent`. */
export function nativeWorkspaceRoot(configured: string | undefined): string {
  const raw = configured?.trim() || join("~", ".cache", "vibe-native-agent");
  return resolve(
    raw === "~" || raw.startsWith("~/") ? join(homedir(), raw.slice(1)) : raw,
  );
}

export function safeRealpath(target: string): string | undefined {
  try {
    return realpathSync(target);
  } catch {
    return undefined;
  }
}

/** Canonical containment check without prefix-collision bugs (`/repo` vs `/repo-2`). */
export function isPathWithinRoot(candidate: string, root: string): boolean {
  const rel = relative(root, candidate);
  return (
    rel === "" ||
    (rel !== ".." && !rel.startsWith(`..${sep}`) && !isAbsolute(rel))
  );
}
