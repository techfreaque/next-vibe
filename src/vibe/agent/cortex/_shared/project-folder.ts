/**
 * What a turn with a project folder sees and changes on this computer, for its
 * commands and its file tools alike. Full access has no such limits.
 */

import "server-only";

import { constants, existsSync, readdirSync, realpathSync } from "node:fs";
import { type FileHandle, mkdir, open, realpath } from "node:fs/promises";
import { homedir } from "node:os";
import { basename, dirname, join, relative, resolve, sep } from "node:path";

import { coreEnv } from "next-vibe/core/env";
import {
  LEGACY_ATLAS_DB,
  LEGACY_CLI_SESSION_PATH,
  LEGACY_HERMES_DB,
  LOCAL_STATE_DIR,
} from "next-vibe/working-paths";

import type { ProjectFolder } from "../../ai-stream/providers/native-agent/options/schema";
import {
  isPathWithinRoot,
  nativeWorkspaceRoot,
  sensitiveHomePaths,
} from "../../ai-stream/providers/native-agent/workspace";
import { agentEnv } from "../../env";

export type ProjectRefusal = "outside-project" | "project-read-only";

/**
 * What programs need of the system to start. Of `/etc` only what holds no keys:
 * in a container this server is root and could read the rest.
 */
export const SYSTEM_PATHS: readonly string[] = [
  "/usr",
  "/bin",
  "/sbin",
  "/lib",
  "/lib32",
  "/lib64",
  "/libx32",
  ...[
    "alternatives",
    "bash.bashrc",
    "ca-certificates",
    "debian_version",
    "fonts",
    "gitconfig",
    "group",
    "hosts",
    "inputrc",
    "ld.so.cache",
    "ld.so.conf",
    "ld.so.conf.d",
    "locale.alias",
    "locale.conf",
    "localtime",
    "mime.types",
    "nsswitch.conf",
    "os-release",
    "passwd",
    "pki/ca-trust",
    "pki/tls/certs",
    "profile",
    "protocols",
    "services",
    "shells",
    "ssl/cert.pem",
    "ssl/certs",
    "ssl/openssl.cnf",
    "timezone",
  ].map((name) => join("/etc", name)),
];

/** The tools a person installs in their home folder, never its other files. */
export function toolPaths(): string[] {
  return [
    ".bun",
    ".cargo/bin",
    ".cargo/registry",
    ".deno/bin",
    ".local/bin/vibe",
    ".local/share/pnpm",
    ".nvm",
    ".pyenv",
    ".rustup",
    ".volta",
  ].map((name) => join(homedir(), name));
}

/**
 * Keys, logins and stored chats: closed also where the project lies around
 * them, and in the folder of this server when that is the project.
 */
export function secretPaths(): string[] {
  const root = realpathSync(coreEnv.PROJECT_ROOT ?? process.cwd());
  return [
    ...sensitiveHomePaths(),
    resolve(nativeWorkspaceRoot(agentEnv.NATIVE_AGENT_WORKSPACE_ROOT)),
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
  return secretPaths().some(
    (secret) =>
      existsSync(secret) && isPathWithinRoot(path, realpathSync(secret)),
  );
}

/** A hook or setting written there would run outside at the next commit. */
export function gitFolder({ path }: ProjectFolder): string {
  return join(path, ".git");
}

async function real(path: string): Promise<string> {
  try {
    return await realpath(path);
  } catch {
    return path;
  }
}

async function isWithinAny(
  path: string,
  roots: readonly string[],
): Promise<boolean> {
  for (const root of roots) {
    if (
      isPathWithinRoot(path, root) ||
      isPathWithinRoot(path, await real(root))
    ) {
      return true;
    }
  }
  return false;
}

/**
 * The project, the system and the tools, nothing else of this computer.
 * `path` is where an open file really lies, never what the caller named.
 */
export async function mayRead(
  folder: ProjectFolder,
  path: string,
): Promise<boolean> {
  return (
    !(await isWithinAny(path, secretPaths())) &&
    (isPathWithinRoot(path, folder.path) ||
      (await isWithinAny(path, [...SYSTEM_PATHS, ...toolPaths()])))
  );
}

/** The real path of a folder, also of one that is still to be made. */
async function realFolder(path: string): Promise<string> {
  const missing: string[] = [];
  let current = path;
  while (true) {
    try {
      return join(await realpath(current), ...missing);
    } catch {
      const parent = dirname(current);
      if (parent === current) {
        return path;
      }
      missing.unshift(basename(current));
      current = parent;
    }
  }
}

/** An entry of an open folder: no link swapped in later leads elsewhere. */
function entryOf(folder: FileHandle, name: string): string {
  return `/proc/self/fd/${folder.fd}/${name}`;
}

const FOLDER =
  constants.O_RDONLY | constants.O_DIRECTORY | constants.O_NOFOLLOW;

/** Opens the folder of `path` step by step from the project, or refuses. */
async function openFolderOf(
  project: ProjectFolder,
  path: string,
  createFolders: boolean,
): Promise<{ folder: FileHandle; entry: string } | null> {
  const parent = await realFolder(dirname(path));
  const target = join(parent, basename(path));
  if (
    !isPathWithinRoot(parent, project.path) ||
    isPathWithinRoot(target, gitFolder(project)) ||
    (await isWithinAny(target, secretPaths()))
  ) {
    return null;
  }
  let folder = await open(project.path, FOLDER);
  const steps = relative(project.path, parent).split(sep).filter(Boolean);
  for (const step of steps) {
    const next = entryOf(folder, step);
    try {
      if (createFolders) {
        await mkdir(next).catch(() => undefined);
      }
      const opened = await open(next, FOLDER);
      await folder.close();
      folder = opened;
    } catch {
      await folder.close();
      return null;
    }
  }
  return { folder, entry: entryOf(folder, basename(path)) };
}

/**
 * Runs `change` with the paths as entries of folders that were opened inside
 * the project. A link that leads out, `..`, `.git` and places with keys are
 * refused, and a read-only run changes nothing.
 */
export async function changeInProject<T>(
  project: ProjectFolder,
  paths: readonly string[],
  change: (entries: string[]) => Promise<T>,
  createFolders = false,
): Promise<T | { failure: ProjectRefusal }> {
  if (project.sandbox === "read-only") {
    return { failure: "project-read-only" };
  }
  const opened: { folder: FileHandle; entry: string }[] = [];
  try {
    for (const path of paths) {
      const place = await openFolderOf(project, path, createFolders);
      if (!place) {
        return { failure: "outside-project" };
      }
      opened.push(place);
    }
    return await change(opened.map(({ entry }) => entry));
  } finally {
    await Promise.all(opened.map(({ folder }) => folder.close()));
  }
}

/** Writes one file of the project. A link to another one in it is followed. */
export async function writeInProject(
  project: ProjectFolder,
  path: string,
  content: string,
): Promise<{ created: boolean } | { failure: ProjectRefusal }> {
  const write = async ([entry]: string[]): Promise<{ created: boolean }> => {
    const flags =
      constants.O_WRONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK;
    const fresh = await open(
      entry,
      flags | constants.O_CREAT | constants.O_EXCL,
      0o666,
    ).catch(() => null);
    const file = fresh ?? (await open(entry, flags | constants.O_TRUNC));
    try {
      await file.writeFile(content, "utf8");
    } finally {
      await file.close();
    }
    return { created: fresh !== null };
  };
  return changeInProject(project, [await real(path)], write, true);
}
