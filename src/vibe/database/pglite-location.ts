import { createHash } from "node:crypto";
import { existsSync, lstatSync, mkdirSync, renameSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import {
  ATLAS_DB_PATH,
  HERMES_DB_PATH,
  LEGACY_ATLAS_DB,
  LEGACY_HERMES_DB,
  LOCAL_STATE_DIR,
  PGLITE_STATE_DIR,
} from "../working-paths";

export function pgliteDataPath(url: string): string {
  return resolve(
    url.startsWith("file:///") || url.startsWith("file://localhost/")
      ? fileURLToPath(url)
      : url.replace(/^file:(\/\/)?/, ""),
  );
}

interface ProjectPgliteLocation {
  path: string;
  legacyPath: string;
  holdPath: string;
}

export function projectPgliteLocation(
  path: string,
  root: string,
): ProjectPgliteLocation | null {
  const atlas =
    path === join(root, LEGACY_ATLAS_DB) || path === join(root, ATLAS_DB_PATH);
  const hermes =
    path === join(root, LEGACY_HERMES_DB) ||
    path === join(root, HERMES_DB_PATH);
  if (!atlas && !hermes) {
    return null;
  }

  return {
    path: join(root, atlas ? ATLAS_DB_PATH : HERMES_DB_PATH),
    legacyPath: join(root, atlas ? LEGACY_ATLAS_DB : LEGACY_HERMES_DB),
    holdPath: join(
      root,
      LOCAL_STATE_DIR,
      `${atlas ? LEGACY_ATLAS_DB : LEGACY_HERMES_DB}.hold-move`,
    ),
  };
}

export function projectPgliteUrl(url: string, root: string): string {
  const path = pgliteDataPath(url);
  const location = projectPgliteLocation(path, root);
  return pathToFileURL(
    location && existsSync(location.holdPath) && existsSync(location.legacyPath)
      ? location.legacyPath
      : (location?.path ?? path),
  ).href;
}

/** Keep the loopback identity shared with clients from before the move. */
export function pglitePortIdentity(path: string, root: string): string {
  return `${projectPgliteLocation(path, root)?.legacyPath ?? path}.pg`;
}

export function pgliteStatePath(path: string, root: string): string {
  const identity = pglitePortIdentity(path, root);
  const key = createHash("sha256").update(identity).digest("hex").slice(0, 24);
  return join(root, PGLITE_STATE_DIR, key);
}

/** Move a stopped Postgres data directory without copying or replacing files. */
export function renameClosedPgliteDirectory(
  source: string,
  destination: string,
): Error | undefined {
  if (
    !lstatSync(source, { throwIfNoEntry: false })?.isDirectory() ||
    !lstatSync(join(source, "PG_VERSION"), {
      throwIfNoEntry: false,
    })?.isFile() ||
    !lstatSync(join(source, "global", "pg_control"), {
      throwIfNoEntry: false,
    })?.isFile() ||
    lstatSync(join(source, "postmaster.pid"), { throwIfNoEntry: false }) ||
    lstatSync(destination, { throwIfNoEntry: false })
  ) {
    return new Error(
      `Cannot migrate PGlite from ${source} to ${destination}. Stop all database processes and inspect both paths.`,
    );
  }
  try {
    mkdirSync(dirname(destination), { recursive: true });
    renameSync(source, destination);
    return undefined;
  } catch (error) {
    return error instanceof Error ? error : new Error(String(error));
  }
}
