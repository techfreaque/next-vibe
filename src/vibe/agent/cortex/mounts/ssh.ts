import "server-only";

/**
 * SSH Connections Virtual Mount
 *
 * Structure:
 *   /ssh/                                → lists all connections as directories
 *   /ssh/<label-slug>                    → connection summary (host, user, notes)
 *   /ssh/<label-slug>/                   → root filesystem listing (local fs or SFTP)
 *   /ssh/<label-slug>/etc/hosts          → reads file (local fs or SFTP)
 *   /ssh/<label-slug>/var/log/           → directory listing (local fs or SFTP)
 *
 * <label-slug> = label.toLowerCase().replace(/\s+/g, "-")
 * e.g. "Local Machine" → "local-machine"
 *
 * LOCAL connections (authType=LOCAL) use node:fs directly.
 * SSH connections use SFTP via ssh2.
 * Remote connections (reverse-WS) appear as readonly virtual entries.
 * Files can be written, deleted and moved. Manage connections via ssh_connections_* tools.
 */
import type { FileHandle } from "node:fs/promises";

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { confinedFolder } from "next-vibe/core/project-scope";

import type { ClientT } from "@/ssh/client";
import { SshAuthType } from "@/ssh/enum";
import { scopedTranslation as sshScopedTranslation } from "@/ssh/i18n";

import type { ProjectFolder } from "../../ai-stream/providers/native-agent/options/schema";
import { decodeUtf8 } from "../../tools/run-code/file-types";
import {
  changeInProject,
  mayRead,
  type ProjectRefusal,
  writeInProject,
} from "../_shared/project-folder";
import {
  findMachine,
  getMountsForConnection,
  labelToSlug,
  listMachines,
  renderConnectionSummary,
  renderRemoteConnectionSummary,
  resolveMountPath,
  type SshRow,
} from "./machines";
import type {
  VirtualDeleteResult,
  VirtualListEntry,
  VirtualMoveResult,
  VirtualReadResult,
  VirtualWriteResult,
} from "./resolver";

/** Minimal t() helper for client helpers — errors yield null returns */
const stubT: ClientT = sshScopedTranslation.scopedT(defaultLocale).t;

/** A larger file is read up to here and not edited. */
export const MACHINE_TEXT_MAX_BYTES = 2 * 1024 * 1024;

// ─── Public API ───────────────────────────────────────────────────────────────

export async function readSshPath(
  userId: string,
  path: string,
  isAdmin: boolean,
  folder?: ProjectFolder,
): Promise<VirtualReadResult | null> {
  // Machine access (local fs / SFTP) is admin-only — hosted users get no
  // terminal or filesystem access to machines.
  if (!isAdmin) {
    return null;
  }
  const segments = path.split("/").filter(Boolean);
  if (segments.length < 2) {
    return null;
  }

  const connectionId = segments[1];
  const resolved = await findMachine(userId, connectionId);
  if (!resolved) {
    return null;
  }

  // /ssh/<connectionId> → render connection summary
  if (segments.length === 2) {
    return resolved.kind === "ssh"
      ? renderConnectionSummary(resolved.row, userId)
      : renderRemoteConnectionSummary(resolved.row, userId);
  }

  // Remote connections don't support filesystem browsing
  if (resolved.kind === "remote") {
    return null;
  }

  const conn = resolved.row;
  const confined = confinedFolder(folder);
  if (confined && conn.authType !== SshAuthType.LOCAL) {
    return null;
  }
  const mounts = await getMountsForConnection(conn.id, userId);
  const afterConn = segments.slice(2); // segments after /ssh/<slug>/

  // Try mount name resolution first; fall back to raw path
  const resolvedPath = resolveMountPath(mounts, afterConn);
  const remotePath = resolvedPath ?? `/${afterConn.join("/")}`;

  return conn.authType === SshAuthType.LOCAL
    ? readLocalFile(remotePath, confined)
    : readRemoteFile(conn, userId, remotePath);
}

export async function listSshPath(
  userId: string,
  path: string,
  isAdmin: boolean,
): Promise<VirtualListEntry[]> {
  if (!isAdmin) {
    return [];
  }
  const segments = path.split("/").filter(Boolean);

  // /ssh → list all connections as directories
  if (segments.length <= 1) {
    return listMachines(userId);
  }

  const connectionId = segments[1];
  const resolved = await findMachine(userId, connectionId);
  if (!resolved) {
    return [];
  }

  // Remote connections don't support filesystem listing
  if (resolved.kind === "remote") {
    return [];
  }

  const conn = resolved.row;
  if (confinedFolder() && conn.authType !== SshAuthType.LOCAL) {
    return [];
  }
  const mounts = await getMountsForConnection(conn.id, userId);
  const afterConn = segments.slice(2); // segments after /ssh/<slug>/

  // /ssh/<slug>/ — connection root:
  // If there's exactly one mount (or a default mount), browse its contents directly.
  // Only show the mount list when there are multiple non-default mounts to choose from.
  if (afterConn.length === 0) {
    const slug = labelToSlug(conn.label);
    const defaultMount = mounts.find((m) => m.isDefault) ?? mounts[0];
    if (defaultMount && mounts.length === 1) {
      // Single mount — jump straight into its contents.
      // Virtual path keeps the mount name as first segment so resolveMountPath
      // can resolve deeper navigation correctly.
      const mountName =
        defaultMount.name ??
        defaultMount.path.split("/").filter(Boolean).at(-1) ??
        defaultMount.path;
      const entries =
        conn.authType === SshAuthType.LOCAL
          ? await listLocalDir(conn, defaultMount.path)
          : await listRemoteDir(conn, userId, defaultMount.path);
      return entries.map((e) => ({
        ...e,
        path: `/ssh/${slug}/${mountName}/${e.name}`,
      }));
    }
    if (defaultMount) {
      // Multiple mounts — show mount list so user can pick entry point
      return mounts.map((m) => {
        const name =
          m.name ?? m.path.split("/").filter(Boolean).at(-1) ?? m.path;
        return {
          name,
          path: `/ssh/${slug}/${name}`,
          nodeType: "dir" as const,
          size: null,
          updatedAt: m.updatedAt.toISOString(),
        };
      });
    }
    // No mounts — list filesystem root directly
    const entries =
      conn.authType === SshAuthType.LOCAL
        ? await listLocalDir(conn, "/")
        : await listRemoteDir(conn, userId, "/");
    return entries.map((e) => ({ ...e, path: `/ssh/${slug}/${e.name}` }));
  }

  // /ssh/<slug>/<segment>/... — try mount resolution first
  const resolvedPath = resolveMountPath(mounts, afterConn);
  if (resolvedPath !== null) {
    const entries =
      conn.authType === SshAuthType.LOCAL
        ? await listLocalDir(conn, resolvedPath)
        : await listRemoteDir(conn, userId, resolvedPath);
    // Remap real FS paths back to cortex virtual paths
    return entries.map((e) => ({ ...e, path: `${path}/${e.name}` }));
  }

  // Raw filesystem path
  const remotePath = `/${afterConn.join("/")}`;
  return conn.authType === SshAuthType.LOCAL
    ? listLocalDir(conn, remotePath)
    : listRemoteDir(conn, userId, remotePath);
}

// ─── LOCAL filesystem ─────────────────────────────────────────────────────────

/** What a file holds, and whether that is all of it as it is. */
function machineFile(
  bytes: Buffer,
  size: number,
  updatedAt: string,
): VirtualReadResult {
  if (size > bytes.length) {
    return {
      // Without the character the limit cuts through.
      content: new TextDecoder("utf-8", { ignoreBOM: true }).decode(bytes, {
        stream: true,
      }),
      nodeType: "file",
      updatedAt,
      partial: { reason: "too-large", size },
    };
  }
  const text = decodeUtf8(bytes);
  return text === null
    ? {
        content: bytes.toString("utf8"),
        nodeType: "file",
        updatedAt,
        partial: { reason: "not-text", size },
      }
    : { content: text, nodeType: "file", updatedAt };
}

async function readLocalFile(
  filePath: string,
  confined: ProjectFolder | undefined,
): Promise<VirtualReadResult | null> {
  const { open, readlink } = await import(
    /* turbopackIgnore: true */ "node:fs/promises"
  );
  try {
    const file = await open(filePath);
    try {
      if (
        confined &&
        !(await mayRead(confined, await readlink(`/proc/self/fd/${file.fd}`)))
      ) {
        return null;
      }
      const { size, mtime } = await file.stat();
      const bytes =
        size > MACHINE_TEXT_MAX_BYTES
          ? Buffer.alloc(MACHINE_TEXT_MAX_BYTES)
          : await file.readFile();
      if (size > MACHINE_TEXT_MAX_BYTES) {
        await file.read(bytes, 0, bytes.length, 0);
      }
      return machineFile(
        bytes,
        Math.max(size, bytes.length),
        mtime.toISOString(),
      );
    } finally {
      await file.close();
    }
  } catch {
    return null;
  }
}

async function listLocalDir(
  conn: SshRow,
  dirPath: string,
): Promise<VirtualListEntry[]> {
  const { open, readdir, readlink, realpath, stat } = await import(
    /* turbopackIgnore: true */ "node:fs/promises"
  );
  const base = dirPath === "/" ? "" : dirPath;
  const confined = confinedFolder();
  let held: FileHandle | undefined;
  try {
    // Held open, the folder that is checked is the one that is listed.
    held = confined && (await open(dirPath));
    const listed = held ? `/proc/self/fd/${held.fd}` : dirPath;
    if (confined && !(await mayRead(confined, await readlink(listed)))) {
      return [];
    }
    const names = await readdir(listed);
    const entries: VirtualListEntry[] = [];
    const SKIP = new Set([
      "node_modules",
      ".git",
      ".next",
      "dist",
      ".turbo",
      ".cache",
    ]);
    for (const name of names) {
      if (SKIP.has(name)) {
        continue;
      }
      const fullPath = `${base}/${name}`;
      try {
        if (confined && !(await mayRead(confined, await realpath(fullPath)))) {
          continue;
        }
        const st = await stat(fullPath);
        entries.push({
          name,
          path: `/ssh/${labelToSlug(conn.label)}${fullPath}`,
          nodeType: st.isDirectory() ? "dir" : "file",
          size: st.isDirectory() ? null : st.size,
          updatedAt: st.mtime.toISOString(),
        });
      } catch {
        // skip unreadable entries
      }
    }
    entries.sort((a, b) => {
      if (a.nodeType === "dir" && b.nodeType !== "dir") {
        return -1;
      }
      if (b.nodeType === "dir" && a.nodeType !== "dir") {
        return 1;
      }
      return a.name.localeCompare(b.name);
    });
    return entries;
  } catch {
    return [];
  } finally {
    await held?.close();
  }
}

// ─── Remote SFTP ─────────────────────────────────────────────────────────────

async function readRemoteFile(
  conn: SshRow,
  userId: string,
  remotePath: string,
): Promise<VirtualReadResult | null> {
  const { getConnectionCredentials, openSshClient, sftpReadFile } =
    await import("@/ssh/client");

  const credsResult = await getConnectionCredentials(conn.id, userId, stubT);
  if (!credsResult.success) {
    return null;
  }

  const clientResult = await openSshClient(credsResult.data, stubT);
  if (!clientResult.success) {
    return null;
  }

  const { client } = clientResult.data;
  try {
    const { bytes, size } = await sftpReadFile(
      client,
      remotePath,
      MACHINE_TEXT_MAX_BYTES,
    );
    return machineFile(bytes, size, new Date().toISOString());
  } catch {
    return null;
  } finally {
    client.end();
  }
}

// ─── Write / Delete / Move ────────────────────────────────────────────────────

type SshPathFailure =
  | "invalid-file-path"
  | "connection-not-found"
  | "remote-instance-read-only";

export type SshWriteFailure =
  | SshPathFailure
  | "credentials-unavailable"
  | "ssh-handshake-failed"
  | "sftp-write-failed"
  | ProjectRefusal;

/** Resolve real filesystem path for a write/delete/move operation */
async function resolveRealPath(
  userId: string,
  path: string,
  folder: ProjectFolder | undefined,
): Promise<
  | { conn: SshRow; realPath: string; confined: ProjectFolder | undefined }
  | { failure: SshPathFailure | ProjectRefusal }
> {
  const segments = path.split("/").filter(Boolean);
  if (segments.length < 3) {
    return { failure: "invalid-file-path" };
  }
  const connectionId = segments[1];
  const resolved = await findMachine(userId, connectionId);
  if (!resolved) {
    return { failure: "connection-not-found" };
  }
  if (resolved.kind === "remote") {
    return { failure: "remote-instance-read-only" };
  }
  const conn = resolved.row;
  const confined = confinedFolder(folder);
  if (confined && conn.authType !== SshAuthType.LOCAL) {
    return { failure: "outside-project" };
  }
  const mounts = await getMountsForConnection(conn.id, userId);
  const afterConn = segments.slice(2);
  const resolvedPath = resolveMountPath(mounts, afterConn);
  const realPath = resolvedPath ?? `/${afterConn.join("/")}`;
  return { conn, realPath, confined };
}

/** Other failures have no text of their own: the target is not there. */
function projectRefusal(
  failure: SshPathFailure | ProjectRefusal,
): { failure: ProjectRefusal } | null {
  return failure === "outside-project" || failure === "project-read-only"
    ? { failure }
    : null;
}

export async function writeSshPath(
  userId: string,
  path: string,
  content: string,
  folder: ProjectFolder | undefined,
): Promise<VirtualWriteResult | { failure: SshWriteFailure }> {
  const r = await resolveRealPath(userId, path, folder);
  if ("failure" in r) {
    return r;
  }
  const { conn, realPath, confined } = r;
  if (confined) {
    const written = await writeInProject(confined, realPath, content);
    return "failure" in written ? written : { path, ...written };
  }
  if (conn.authType === SshAuthType.LOCAL) {
    const fsP = await import(/* turbopackIgnore: true */ "node:fs/promises");
    const parentDir = realPath.split("/").slice(0, -1).join("/") || "/";
    await fsP.mkdir(parentDir, { recursive: true });
    const existed = await fsP
      .stat(realPath)
      .then(() => true)
      .catch(() => false);
    await fsP.writeFile(realPath, content, "utf8");
    return { path, created: !existed };
  }
  const { getConnectionCredentials, openSshClient, sftpWriteFile } =
    await import("@/ssh/client");
  const credsResult = await getConnectionCredentials(conn.id, userId, stubT);
  if (!credsResult.success) {
    return { failure: "credentials-unavailable" };
  }
  const clientResult = await openSshClient(credsResult.data, stubT);
  if (!clientResult.success) {
    return { failure: "ssh-handshake-failed" };
  }
  const { client } = clientResult.data;
  try {
    await sftpWriteFile(client, realPath, content, true);
    return { path, created: true };
  } catch {
    return { failure: "sftp-write-failed" };
  } finally {
    client.end();
  }
}

export async function deleteSshPath(
  userId: string,
  path: string,
  folder: ProjectFolder | undefined,
): Promise<VirtualDeleteResult | { failure: ProjectRefusal } | null> {
  const r = await resolveRealPath(userId, path, folder);
  if ("failure" in r) {
    return projectRefusal(r.failure);
  }
  const { conn, realPath, confined } = r;
  if (conn.authType === SshAuthType.LOCAL) {
    const { unlink } = await import(
      /* turbopackIgnore: true */ "node:fs/promises"
    );
    try {
      if (confined) {
        const refused = await changeInProject(
          confined,
          [realPath],
          async ([entry]) => unlink(entry),
        );
        return refused ?? { path, deleted: true };
      }
      await unlink(realPath);
      return { path, deleted: true };
    } catch {
      return null;
    }
  }
  const { getConnectionCredentials, openSshClient, sftpDeleteFile } =
    await import("@/ssh/client");
  const credsResult = await getConnectionCredentials(conn.id, userId, stubT);
  if (!credsResult.success) {
    return null;
  }
  const clientResult = await openSshClient(credsResult.data, stubT);
  if (!clientResult.success) {
    return null;
  }
  const { client } = clientResult.data;
  try {
    await sftpDeleteFile(client, realPath);
    return { path, deleted: true };
  } catch {
    return null;
  } finally {
    client.end();
  }
}

export async function moveSshPath(
  userId: string,
  fromPath: string,
  toPath: string,
  folder: ProjectFolder | undefined,
): Promise<VirtualMoveResult | { failure: ProjectRefusal } | null> {
  const fromR = await resolveRealPath(userId, fromPath, folder);
  const toR = await resolveRealPath(userId, toPath, folder);
  if ("failure" in fromR) {
    return projectRefusal(fromR.failure);
  }
  if ("failure" in toR) {
    return projectRefusal(toR.failure);
  }
  if (fromR.conn.id !== toR.conn.id) {
    return null; // cross-machine moves not supported
  }
  const { conn, realPath: realFrom, confined } = fromR;
  const { realPath: realTo } = toR;
  if (conn.authType === SshAuthType.LOCAL) {
    const { rename } = await import(
      /* turbopackIgnore: true */ "node:fs/promises"
    );
    try {
      if (confined) {
        const refused = await changeInProject(
          confined,
          [realFrom, realTo],
          async ([from, to]) => rename(from, to),
        );
        return refused ?? { from: fromPath, to: toPath };
      }
      await rename(realFrom, realTo);
      return { from: fromPath, to: toPath };
    } catch {
      return null;
    }
  }
  const { getConnectionCredentials, openSshClient, sftpRenameFile } =
    await import("@/ssh/client");
  const credsResult = await getConnectionCredentials(conn.id, userId, stubT);
  if (!credsResult.success) {
    return null;
  }
  const clientResult = await openSshClient(credsResult.data, stubT);
  if (!clientResult.success) {
    return null;
  }
  const { client } = clientResult.data;
  try {
    await sftpRenameFile(client, realFrom, realTo);
    return { from: fromPath, to: toPath };
  } catch {
    return null;
  } finally {
    client.end();
  }
}

async function listRemoteDir(
  conn: SshRow,
  userId: string,
  remotePath: string,
): Promise<VirtualListEntry[]> {
  const { getConnectionCredentials, openSshClient, sftpListDir } =
    await import("@/ssh/client");

  const credsResult = await getConnectionCredentials(conn.id, userId, stubT);
  if (!credsResult.success) {
    return [];
  }

  const clientResult = await openSshClient(credsResult.data, stubT);
  if (!clientResult.success) {
    return [];
  }

  const { client } = clientResult.data;
  try {
    const entries = await sftpListDir(client, remotePath);
    const base = remotePath === "/" ? "" : remotePath;
    return entries.map((e) => ({
      name: e.name,
      path: `/ssh/${labelToSlug(conn.label)}${base}/${e.name}`,
      nodeType: e.type === "dir" ? "dir" : "file",
      size: e.size ?? null,
      updatedAt: e.modifiedAt ?? new Date().toISOString(),
    }));
  } catch {
    return [];
  } finally {
    client.end();
  }
}
