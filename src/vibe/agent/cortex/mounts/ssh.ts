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
 * This computer (authType=LOCAL): local-files.ts. SSH connections: sftp-files.ts.
 * Remote connections (reverse-WS) appear as readonly virtual entries.
 * Files can be written, deleted and moved. Manage connections via ssh_connections_* tools.
 */

import "server-only";

import { confinedFolder } from "next-vibe/core/project-scope";

import { SshAuthType } from "@/ssh/enum";

import type { ProjectRefusal } from "../_shared/project-folder";
import {
  deleteLocalFile,
  listLocalFolder,
  moveLocalFile,
  readLocalFile,
  writeLocalFile,
} from "./local-files";
import {
  findMachine,
  getMountsForConnection,
  labelToSlug,
  listMachines,
  mountName,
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
import {
  deleteSftpFile,
  listSftpFolder,
  moveSftpFile,
  readSftpFile,
  writeSftpFile,
} from "./sftp-files";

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

function isLocal(machine: SshRow): boolean {
  return machine.authType === SshAuthType.LOCAL;
}

/** A run with a project folder has no other machine than this computer. */
function isOutOfReach(machine: SshRow): boolean {
  return confinedFolder() !== undefined && !isLocal(machine);
}

/** Where the segments after `/ssh/<label-slug>` lie: in a mount, or as named. */
async function realPathOf(
  machine: SshRow,
  userId: string,
  segments: string[],
): Promise<string> {
  const mounts = await getMountsForConnection(machine.id, userId);
  return resolveMountPath(mounts, segments) ?? `/${segments.join("/")}`;
}

function listFolder(
  machine: SshRow,
  userId: string,
  path: string,
): Promise<VirtualListEntry[] | null> {
  return isLocal(machine)
    ? listLocalFolder(path)
    : listSftpFolder(machine, userId, path);
}

/** Machines are for admins: hosted users get no files of one. */
export async function readSshPath(
  userId: string,
  path: string,
  isAdmin: boolean,
): Promise<VirtualReadResult | null> {
  const [, name, ...rest] = path.split("/").filter(Boolean);
  const machine = isAdmin && name ? await findMachine(userId, name) : null;
  if (!machine) {
    return null;
  }
  if (machine.kind === "remote") {
    return rest.length === 0
      ? renderRemoteConnectionSummary(machine.row, userId)
      : null;
  }
  if (rest.length === 0) {
    return renderConnectionSummary(machine.row, userId);
  }
  if (isOutOfReach(machine.row)) {
    return null;
  }
  const realPath = await realPathOf(machine.row, userId, rest);
  return isLocal(machine.row)
    ? readLocalFile(realPath)
    : readSftpFile(machine.row, userId, realPath);
}

/** Null: there is no such folder, or none that the caller may see. */
export async function listSshPath(
  userId: string,
  path: string,
  isAdmin: boolean,
): Promise<VirtualListEntry[] | null> {
  if (!isAdmin) {
    return null;
  }
  const [, name, ...rest] = path.split("/").filter(Boolean);
  if (!name) {
    return listMachines(userId);
  }
  const machine = await findMachine(userId, name);
  if (machine?.kind === "remote" && rest.length === 0) {
    // An instance is there, but its files are read through its own tools.
    return [];
  }
  if (machine?.kind !== "ssh" || isOutOfReach(machine.row)) {
    return null;
  }
  const root = `/ssh/${labelToSlug(machine.row.label)}`;
  const mounts = await getMountsForConnection(machine.row.id, userId);

  if (rest.length === 0 && mounts.length > 1) {
    return mounts.map((mount) => ({
      name: mountName(mount),
      path: `${root}/${mountName(mount)}`,
      nodeType: "dir",
      size: null,
      updatedAt: mount.updatedAt.toISOString(),
    }));
  }
  // One mount is opened at once. The path keeps its name, so that deeper paths
  // find it again.
  const [only] = rest.length === 0 ? mounts : [];
  const inMount = only ? only.path : resolveMountPath(mounts, rest);
  const shown = only
    ? `${root}/${mountName(only)}`
    : inMount === null
      ? root
      : path;
  const entries = await listFolder(
    machine.row,
    userId,
    inMount ?? `/${rest.join("/")}`,
  );
  if (!entries) {
    return null;
  }
  return entries.map((entry) => ({
    ...entry,
    path: inMount === null ? `${shown}${entry.path}` : `${shown}/${entry.name}`,
  }));
}

/** The machine and the place on it that a change is for. */
async function resolveChange(
  userId: string,
  path: string,
): Promise<
  | { machine: SshRow; realPath: string }
  | { failure: SshPathFailure | ProjectRefusal }
> {
  const [, name, ...rest] = path.split("/").filter(Boolean);
  if (!name || rest.length === 0) {
    return { failure: "invalid-file-path" };
  }
  const machine = await findMachine(userId, name);
  if (!machine) {
    return { failure: "connection-not-found" };
  }
  if (machine.kind === "remote") {
    return { failure: "remote-instance-read-only" };
  }
  if (isOutOfReach(machine.row)) {
    return { failure: "outside-project" };
  }
  return {
    machine: machine.row,
    realPath: await realPathOf(machine.row, userId, rest),
  };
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
): Promise<VirtualWriteResult | { failure: SshWriteFailure }> {
  const target = await resolveChange(userId, path);
  if ("failure" in target) {
    return target;
  }
  const { machine, realPath } = target;
  const written = isLocal(machine)
    ? await writeLocalFile(realPath, content)
    : await writeSftpFile(machine, userId, realPath, content);
  return "failure" in written ? written : { path, ...written };
}

export async function deleteSshPath(
  userId: string,
  path: string,
): Promise<VirtualDeleteResult | { failure: ProjectRefusal } | null> {
  const target = await resolveChange(userId, path);
  if ("failure" in target) {
    return projectRefusal(target.failure);
  }
  const { machine, realPath } = target;
  const done = isLocal(machine)
    ? await deleteLocalFile(realPath)
    : await deleteSftpFile(machine, userId, realPath);
  return typeof done === "object"
    ? done
    : done
      ? { path, deleted: true }
      : null;
}

export async function moveSshPath(
  userId: string,
  fromPath: string,
  toPath: string,
): Promise<VirtualMoveResult | { failure: ProjectRefusal } | null> {
  const from = await resolveChange(userId, fromPath);
  if ("failure" in from) {
    return projectRefusal(from.failure);
  }
  const to = await resolveChange(userId, toPath);
  if ("failure" in to) {
    return projectRefusal(to.failure);
  }
  // From one machine to another is not supported.
  if (from.machine.id !== to.machine.id) {
    return null;
  }
  const done = isLocal(from.machine)
    ? await moveLocalFile(from.realPath, to.realPath)
    : await moveSftpFile(from.machine, userId, from.realPath, to.realPath);
  return typeof done === "object"
    ? done
    : done
      ? { from: fromPath, to: toPath }
      : null;
}
