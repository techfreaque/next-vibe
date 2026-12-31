/**
 * One dev server per role and site in a folder, held by a lock that lasts as long
 * as the server. PID files alone do not see a start with its own `.tmp` or in its
 * own process namespace. `node_modules` is the one folder every start of a
 * checkout has to share. A linked one belongs to another checkout, as in the
 * export that the release tests: that has its lock in its own `.tmp`.
 */

import { execFileSync } from "node:child_process";
import {
  existsSync,
  ftruncateSync,
  lstatSync,
  mkdirSync,
  openSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  writeSync,
} from "node:fs";
import { dirname, join } from "node:path";

import { lockOpenFile } from "../../../core/utils/machine";
import { parseError } from "../../../core/utils/parse-error";
import { readProcess } from "./process-identity";

const NOTE = /^(\d+) (\d+)$/;

function lockDir(): string {
  const modules = "node_modules";
  const linked = lstatSync(modules, {
    throwIfNoEntry: false,
  })?.isSymbolicLink();
  return join(linked ? ".tmp" : modules, ".vibe-dev");
}

export interface DevServerId {
  role: "Atlas" | "Hermes";
  site: string;
}

export interface DevServerLock {
  /** The port of the server this start replaced here, if it had to. */
  previousPort: number | undefined;
  /** Tells later starts who holds the lock. */
  note: (port: number) => void;
}

function lockFile({ role, site }: DevServerId): string {
  return join(lockDir(), `${role}-${site}.lock`);
}

function readNote(file: string): { pid: number; port: number } | undefined {
  const [, pid, port] = NOTE.exec(readFileSync(file, "utf8")) ?? [];
  return pid === undefined || port === undefined
    ? undefined
    : { pid: Number(pid), port: Number(port) };
}

/** The processes that have the file open, as far as this one can see them. */
function processesWith(file: string): number[] {
  try {
    return execFileSync("fuser", [file], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    })
      .trim()
      .split(/\s+/)
      .map(Number)
      .filter((pid) => pid > 0 && pid !== process.pid);
  } catch {
    return [];
  }
}

function signal(pids: readonly number[], name: NodeJS.Signals): void {
  for (const pid of pids) {
    try {
      process.kill(pid, name);
    } catch {
      // It has ended or belongs to somebody else. The lock tells.
    }
  }
}

/** Ends the running server of this role and site. A string is the reason why not. */
export async function takeServerLock(
  id: DevServerId,
  graceMs: number,
): Promise<DevServerLock | string> {
  const file = lockFile(id);
  mkdirSync(dirname(file), { recursive: true });
  // Never closed: the lock ends with this process.
  const fd = openSync(file, "a+");
  const lock: DevServerLock = {
    previousPort: undefined,
    note: (port) => {
      ftruncateSync(fd);
      writeSync(fd, `${String(process.pid)} ${String(port)}`);
    },
  };
  try {
    if (await lockOpenFile(fd, ["-n"])) {
      return lock;
    }
    const holder = readNote(file);
    const running = processesWith(file);
    signal(running, "SIGTERM");
    const wait = running.length > 0 ? String(graceMs / 1000) : "0";
    if (!(await lockOpenFile(fd, ["-w", wait]))) {
      signal(running, "SIGKILL");
      if (!(await lockOpenFile(fd, ["-w", "2"]))) {
        const where = holder
          ? ` (PID ${String(holder.pid)}, port ${String(holder.port)})`
          : "";
        return `${id.role} of the site ${id.site} already runs in this folder${where}, and it cannot be ended from here. Stop it where it was started.`;
      }
    }
    return { ...lock, previousPort: holder?.port };
  } catch (error) {
    if (parseError(error).message.includes("ENOENT")) {
      // No `flock` command: the PID file alone decides.
      return lock;
    }
    return `Could not lock ${file}. ${parseError(error).message}`;
  }
}

/** Who listens where a server wanted to, for the line that names the address. */
export function describeProcess(pid: number | undefined): string {
  if (pid === undefined) {
    return "a program of another user";
  }
  const folderOfLocks = lockDir();
  const file = (existsSync(folderOfLocks) ? readdirSync(folderOfLocks) : [])
    .map((name) => join(folderOfLocks, name))
    .find((path) => readNote(path)?.pid === pid);
  const [, role, site] = /([^/]+?)-([^/]+)\.lock$/.exec(file ?? "") ?? [];
  if (role !== undefined && site !== undefined) {
    return `${role} of the site ${site} (PID ${String(pid)})`;
  }
  const name = readProcess(pid)?.name ?? "a program";
  let folder = "";
  try {
    folder = ` in ${readlinkSync(`/proc/${String(pid)}/cwd`)}`;
  } catch {
    // Only Linux tells the folder.
  }
  return `${name}${folder} (PID ${String(pid)})`;
}
