/**
 * The files of the computer this server runs on. A run that keeps to its
 * project folder reads and changes nothing else here.
 */

import "server-only";

import type { FileHandle } from "node:fs/promises";

import { confinedFolder } from "next-vibe/core/project-scope";

import {
  changeInProject,
  mayRead,
  type ProjectRefusal,
  writeInProject,
} from "../_shared/project-folder";
import { MACHINE_TEXT_MAX_BYTES, machineFile } from "./machine-file";
import type { VirtualListEntry, VirtualReadResult } from "./resolver";

const NOT_LISTED = new Set([
  "node_modules",
  ".git",
  ".next",
  "dist",
  ".turbo",
  ".cache",
]);

export async function readLocalFile(
  path: string,
): Promise<VirtualReadResult | null> {
  const { open, readlink } = await import(
    /* turbopackIgnore: true */ "node:fs/promises"
  );
  const confined = confinedFolder();
  try {
    const file = await open(path);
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

/** `path` of an entry is its place on this computer. Null: no such folder. */
export async function listLocalFolder(
  path: string,
): Promise<VirtualListEntry[] | null> {
  const { open, readdir, readlink, realpath, stat } = await import(
    /* turbopackIgnore: true */ "node:fs/promises"
  );
  const base = path === "/" ? "" : path;
  const confined = confinedFolder();
  let held: FileHandle | undefined;
  try {
    // Held open, the folder that is checked is the one that is listed.
    held = confined && (await open(path));
    const listed = held ? `/proc/self/fd/${held.fd}` : path;
    if (confined && !(await mayRead(confined, await readlink(listed)))) {
      return null;
    }
    const entries: VirtualListEntry[] = [];
    for (const name of await readdir(listed)) {
      if (NOT_LISTED.has(name)) {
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
          path: fullPath,
          nodeType: st.isDirectory() ? "dir" : "file",
          size: st.isDirectory() ? null : st.size,
          updatedAt: st.mtime.toISOString(),
        });
      } catch {
        // skip unreadable entries
      }
    }
    return entries.toSorted((a, b) =>
      a.nodeType === b.nodeType
        ? a.name.localeCompare(b.name)
        : a.nodeType === "dir"
          ? -1
          : 1,
    );
  } catch {
    return null;
  } finally {
    await held?.close();
  }
}

export async function writeLocalFile(
  path: string,
  content: string,
): Promise<{ created: boolean } | { failure: ProjectRefusal }> {
  const confined = confinedFolder();
  if (confined) {
    return writeInProject(confined, path, content);
  }
  const { mkdir, stat, writeFile } = await import(
    /* turbopackIgnore: true */ "node:fs/promises"
  );
  await mkdir(path.split("/").slice(0, -1).join("/") || "/", {
    recursive: true,
  });
  const existed = await stat(path)
    .then(() => true)
    .catch(() => false);
  await writeFile(path, content, "utf8");
  return { created: !existed };
}

/** Runs `change` on the paths, in a folder run only on those inside. */
async function changeLocal(
  paths: string[],
  change: (paths: string[]) => Promise<void>,
): Promise<boolean | { failure: ProjectRefusal }> {
  const confined = confinedFolder();
  try {
    const refused = await (confined
      ? changeInProject(confined, paths, change)
      : change(paths));
    return refused ?? true;
  } catch {
    return false;
  }
}

export async function deleteLocalFile(
  path: string,
): Promise<boolean | { failure: ProjectRefusal }> {
  const { unlink } = await import(
    /* turbopackIgnore: true */ "node:fs/promises"
  );
  return changeLocal([path], ([file]) => unlink(file));
}

export async function moveLocalFile(
  from: string,
  to: string,
): Promise<boolean | { failure: ProjectRefusal }> {
  const { rename } = await import(
    /* turbopackIgnore: true */ "node:fs/promises"
  );
  return changeLocal([from, to], ([source, target]) => rename(source, target));
}
