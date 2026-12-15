import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

/**
 * Standalone project root markers. Upward `.env` discovery stops when it hits
 * a directory containing any of these (or `.env.example`), so a clean exported
 * checkout or nested standalone project never climbs out into an enclosing
 * parent repo's live `.env`. Monorepo apps without their own lockfile, `.git`,
 * or `.env.example` still walk up to the workspace root's `.env`.
 */
const ENV_PROJECT_BOUNDARY_MARKERS = [
  "bun.lock",
  "bun.lockb",
  "package-lock.json",
  "yarn.lock",
  "pnpm-lock.yaml",
  ".git",
] as const;

/**
 * Walk upward from `startDir` looking for the project's `.env` and root without
 * crossing a standalone project boundary into an enclosing repository.
 */
export function findProjectEnvironment(startDir: string): {
  envPath: string | null;
  projectRoot: string | null;
} {
  let dir = resolve(startDir);
  let nearestPackageRoot: string | null = null;

  for (;;) {
    const envCandidate = join(dir, ".env");
    if (existsSync(envCandidate)) {
      return { envPath: envCandidate, projectRoot: dir };
    }

    if (nearestPackageRoot === null && existsSync(join(dir, "package.json"))) {
      nearestPackageRoot = dir;
    }

    const isStandaloneBoundary =
      ENV_PROJECT_BOUNDARY_MARKERS.some((marker) =>
        existsSync(join(dir, marker)),
      ) || existsSync(join(dir, ".env.example"));
    if (isStandaloneBoundary) {
      return { envPath: null, projectRoot: dir };
    }

    const parent = dirname(dir);
    if (parent === dir) {
      return { envPath: null, projectRoot: nearestPackageRoot };
    }
    dir = parent;
  }
}
