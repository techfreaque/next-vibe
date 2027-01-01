/** The files of a machine that is reached over SSH. */

import "server-only";

import { defaultLocale } from "next-vibe/core/i18n/core/config";

import type * as SshClient from "@/ssh/client";
import type { ClientT, Ssh2Client } from "@/ssh/client";
import { scopedTranslation as sshScopedTranslation } from "@/ssh/i18n";

import { MACHINE_TEXT_MAX_BYTES, machineFile } from "./machine-file";
import type { SshRow } from "./machines";
import type { VirtualListEntry, VirtualReadResult } from "./resolver";

type SshClientModule = typeof SshClient;

type SftpFailure = "credentials-unavailable" | "ssh-handshake-failed";

/** Callers name the failure themselves, so its text is never shown. */
const unusedText: ClientT = sshScopedTranslation.scopedT(defaultLocale).t;

/** Runs `work` on a connection of its own. What `work` throws is passed on. */
async function onMachine<T>(
  machine: SshRow,
  userId: string,
  work: (client: Ssh2Client, ssh: SshClientModule) => Promise<T>,
): Promise<{ value: T } | { failure: SftpFailure }> {
  const ssh = await import("@/ssh/client");
  const credentials = await ssh.getConnectionCredentials(
    machine.id,
    userId,
    unusedText,
  );
  if (!credentials.success) {
    return { failure: "credentials-unavailable" };
  }
  const connected = await ssh.openSshClient(credentials.data, unusedText);
  if (!connected.success) {
    return { failure: "ssh-handshake-failed" };
  }
  const { client } = connected.data;
  try {
    return { value: await work(client, ssh) };
  } finally {
    client.end();
  }
}

/** Whether the machine did what `work` asks for. */
async function succeeds(
  machine: SshRow,
  userId: string,
  work: (client: Ssh2Client, ssh: SshClientModule) => Promise<void>,
): Promise<boolean> {
  try {
    return "value" in (await onMachine(machine, userId, work));
  } catch {
    return false;
  }
}

export async function readSftpFile(
  machine: SshRow,
  userId: string,
  path: string,
): Promise<VirtualReadResult | null> {
  try {
    const read = await onMachine(machine, userId, (client, ssh) =>
      ssh.sftpReadFile(client, path, MACHINE_TEXT_MAX_BYTES),
    );
    return "value" in read
      ? machineFile(read.value.bytes, read.value.size, new Date().toISOString())
      : null;
  } catch {
    return null;
  }
}

/** `path` of an entry is its place on the machine. Null: no such folder. */
export async function listSftpFolder(
  machine: SshRow,
  userId: string,
  path: string,
): Promise<VirtualListEntry[] | null> {
  try {
    const listed = await onMachine(machine, userId, (client, ssh) =>
      ssh.sftpListDir(client, path),
    );
    if (!("value" in listed)) {
      return null;
    }
    const base = path === "/" ? "" : path;
    return listed.value.map((entry) => ({
      name: entry.name,
      path: `${base}/${entry.name}`,
      nodeType: entry.type === "dir" ? "dir" : "file",
      size: entry.size ?? null,
      updatedAt: entry.modifiedAt ?? new Date().toISOString(),
    }));
  } catch {
    return null;
  }
}

export async function writeSftpFile(
  machine: SshRow,
  userId: string,
  path: string,
  content: string,
): Promise<
  { created: boolean } | { failure: SftpFailure | "sftp-write-failed" }
> {
  try {
    const written = await onMachine(machine, userId, (client, ssh) =>
      ssh.sftpWriteFile(client, path, content, true),
    );
    return "failure" in written ? written : { created: true };
  } catch {
    return { failure: "sftp-write-failed" };
  }
}

export function deleteSftpFile(
  machine: SshRow,
  userId: string,
  path: string,
): Promise<boolean> {
  return succeeds(machine, userId, (client, ssh) =>
    ssh.sftpDeleteFile(client, path),
  );
}

export function moveSftpFile(
  machine: SshRow,
  userId: string,
  from: string,
  to: string,
): Promise<boolean> {
  return succeeds(machine, userId, (client, ssh) =>
    ssh.sftpRenameFile(client, from, to),
  );
}
