import { createHash } from "node:crypto";
import { lstatSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { type NativeRunKey, nativeRunKeySchema } from "./protocol";

export interface NativeSupervisionPaths {
  dir: string;
  database: string;
  launch: string;
  /** What a crashing worker wrote last; its journal cannot say it. */
  log: string;
  socket: string;
}

export function nativeSupervisionPaths(
  workspaceRoot: string,
  key: NativeRunKey,
): NativeSupervisionPaths | null {
  const uid = process.getuid?.();
  const parsed = nativeRunKeySchema.safeParse(key);
  if (uid === undefined || !parsed.success) {
    return null;
  }
  const root = resolve(workspaceRoot, "supervision");
  const { ownerKey, threadId, runId, attempt } = parsed.data;
  const digest = createHash("sha256")
    .update(JSON.stringify([root, ownerKey, threadId, runId, attempt]))
    .digest("hex");
  const dir = join(root, digest);
  return {
    dir,
    database: join(dir, "run.sqlite"),
    launch: join(dir, "launch.json"),
    log: join(dir, "worker.log"),
    socket: join(tmpdir(), `vibe-native-${uid}`, `${digest.slice(0, 40)}.sock`),
  };
}

export function isPrivateDirectory(path: string): boolean {
  const stat = lstatSync(path, { throwIfNoEntry: false });
  return (
    !!stat?.isDirectory() &&
    stat.uid === process.getuid?.() &&
    (stat.mode & 0o777) === 0o700
  );
}

export function createPrivateDirectory(path: string): boolean {
  mkdirSync(path, { recursive: true, mode: 0o700 });
  return isPrivateDirectory(path);
}

export function isPrivateFile(path: string): boolean {
  const stat = lstatSync(path, { throwIfNoEntry: false });
  return (
    !!stat?.isFile() &&
    stat.uid === process.getuid?.() &&
    (stat.mode & 0o777) === 0o600
  );
}

export function isPrivateSocket(path: string): boolean {
  const stat = lstatSync(path, { throwIfNoEntry: false });
  return (
    !!stat?.isSocket() &&
    stat.uid === process.getuid?.() &&
    (stat.mode & 0o777) === 0o600
  );
}
