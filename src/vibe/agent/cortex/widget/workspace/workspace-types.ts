/**
 * Shared types and pure helpers of the Cortex workspace.
 */

import { readableFileName } from "next-vibe/agent/cortex/_shared/readable-file-name";
import type { CortexListResponseOutput } from "next-vibe/agent/cortex/list/definition";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

export type CortexEntry = CortexListResponseOutput["entries"][number];

/** One folder as loaded from cortex-list. */
export type FolderState =
  | { status: "loading" }
  | {
      status: "error";
      message: string;
      /** The question never reached the server. */
      offline: boolean;
    }
  | {
      status: "ready";
      entries: CortexEntry[];
      /** Loaded before, and out of reach now. */
      offline?: boolean;
      writable: boolean;
      complete?: boolean;
      /** Written last, in all folders below. */
      recent?: CortexListResponseOutput["recent"];
      protectionMode?: CortexListResponseOutput["protectionMode"];
    };

export type SaveState =
  | { status: "idle" }
  | { status: "saving" }
  | { status: "saved" }
  | { status: "error"; message: string };

/** An open file. `draft` holds unsaved text; undefined = clean. */
export interface OpenFile {
  path: string;
  draft: string | undefined;
  /** The stored text the draft was started from. */
  base: string | undefined;
}

/** What the workspace shows. "browse" is the folder tree as its own page on a phone. */
export type Place =
  | { view: "start" }
  | { view: "browse" }
  | { view: "changes" }
  | { view: "trash" }
  | { view: "search"; query: string }
  | { view: "folder"; path: string }
  | { view: "file"; path: string };

export const ROOT_PATH = "/";

export function isDirEntry(entry: { nodeType: string }): boolean {
  return entry.nodeType === "dir" || entry.nodeType === "enums.nodeType.dir";
}

export function folderOf(path: string): string {
  return path.slice(0, path.lastIndexOf("/")) || ROOT_PATH;
}

export function isInside(path: string, folder: string): boolean {
  return path === folder || path.startsWith(`${folder}/`);
}

export function isDirty(file: OpenFile): boolean {
  return file.draft !== undefined;
}

export type SortKey = "name" | "date" | "size";
export interface Sorting {
  key: SortKey;
  descending: boolean;
}

/** Folders first, then by the chosen column; the same names never jump around. */
export function sortEntries(
  entries: readonly CortexEntry[],
  { key, descending }: Sorting,
  nameOf: (entry: CortexEntry) => string,
  locale: string,
): CortexEntry[] {
  const collator = new Intl.Collator(locale, {
    numeric: true,
    sensitivity: "base",
  });
  const names = new Map(entries.map((entry) => [entry, nameOf(entry)]));
  const byName = (a: CortexEntry, b: CortexEntry): number =>
    collator.compare(names.get(a) ?? "", names.get(b) ?? "");
  const time = ({ updatedAt }: CortexEntry): number =>
    updatedAt ? new Date(updatedAt).getTime() : 0;
  const compare = {
    name: byName,
    date: (a: CortexEntry, b: CortexEntry): number => time(a) - time(b),
    size: (a: CortexEntry, b: CortexEntry): number =>
      (a.size ?? 0) - (b.size ?? 0),
  }[key];
  const sign = descending ? -1 : 1;
  return entries.toSorted(
    (a, b) =>
      Number(isDirEntry(b)) - Number(isDirEntry(a)) ||
      sign * compare(a, b) ||
      byName(a, b),
  );
}

/**
 * sessionStorage key: open files and folders survive a reload of this tab, and
 * the next person who signs in here does not see their names.
 */
export function workspaceSessionKey(userId: string | undefined): string {
  return `cortex-workspace:${userId ?? "guest"}`;
}

export interface WorkspaceSession {
  files: string[];
  expanded: string[];
}

const SESSION_FILE = "T:";
const SESSION_EXPANDED = "E:";

/** One line per item (paths never hold a newline). */
export function writeWorkspaceSession(session: WorkspaceSession): string {
  return [
    ...session.files.map((path) => `${SESSION_FILE}${path}`),
    ...session.expanded.map((path) => `${SESSION_EXPANDED}${path}`),
  ].join("\n");
}

export function readWorkspaceSession(raw: string | null): WorkspaceSession {
  const session: WorkspaceSession = { files: [], expanded: [] };
  for (const line of (raw ?? "").split("\n")) {
    const path = line.slice(2);
    if (!path.startsWith("/")) {
      continue;
    }
    if (line.startsWith(SESSION_FILE)) {
      session.files.push(path);
    } else if (line.startsWith(SESSION_EXPANDED)) {
      session.expanded.push(path);
    }
  }
  return session;
}

/** Address of the full page for a place, so that Back and a shared link work. */
export function placeToSearch(place: Place): Record<string, string> {
  switch (place.view) {
    case "start":
      return {};
    case "file":
      return { path: place.path };
    case "folder":
      return { folder: place.path };
    case "search":
      return { q: place.query };
    default:
      return { view: place.view };
  }
}

export function placeFromSearch(search: {
  get: (name: string) => string | null;
}): Place {
  const path = search.get("path");
  const folder = search.get("folder");
  const query = search.get("q");
  const view = search.get("view");
  if (path?.startsWith("/")) {
    return { view: "file", path };
  }
  if (folder?.startsWith("/")) {
    return { view: "folder", path: folder };
  }
  if (query) {
    return { view: "search", query };
  }
  return view === "browse" || view === "changes" || view === "trash"
    ? { view }
    : { view: "start" };
}

/** Something that can be found by its name. */
export interface Named {
  path: string;
  name: string;
  isFolder: boolean;
  /** How its text begins, where that is loaded. */
  text?: string;
}

/** Whose name holds every word, in any order. The earlier, the better. */
export function findByName(
  query: string,
  all: readonly Named[],
  locale: CountryLanguage,
): Named[] {
  const words = query.toLocaleLowerCase(locale).split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return [];
  }
  return all
    .map((named) => {
      const name = named.name.toLocaleLowerCase(locale);
      return {
        named,
        at: Math.min(...words.map((word) => name.indexOf(word))),
      };
    })
    .filter(({ at }) => at !== -1)
    .toSorted(
      (a, b) => a.at - b.at || a.named.name.length - b.named.name.length,
    )
    .map(({ named }) => named);
}

const BEFORE_HIT = 24;

/**
 * What is loaded and fits, while somebody types: names first, then texts, with
 * the words around the hit.
 */
export function findLoaded(
  query: string,
  all: readonly Named[],
  locale: CountryLanguage,
): (Named & { around?: string })[] {
  const byName = findByName(query, all, locale);
  const named = new Set(byName.map(({ path }) => path));
  const wanted = query.trim().toLocaleLowerCase(locale);
  return [
    ...byName,
    ...all.flatMap((one) => {
      const text = one.text ?? "";
      const at = text.toLocaleLowerCase(locale).indexOf(wanted);
      if (wanted === "" || at === -1 || named.has(one.path)) {
        return [];
      }
      // From the start of a word.
      const from = at > BEFORE_HIT ? text.indexOf(" ", at - BEFORE_HIT) + 1 : 0;
      return [{ ...one, around: from > 0 ? `… ${text.slice(from)}` : text }];
    }),
  ];
}

/** What people look for. The best of each is among the few that are shown. */
const MAIN_KINDS = ["/memories", "/documents", "/threads"] as const;

/** The first ones, but with the best memory, document and chat among them. */
export function bestOfEach<T extends { path: string }>(
  hits: readonly T[],
  count: number,
): T[] {
  const sure = MAIN_KINDS.flatMap(
    (kind) => hits.find(({ path }) => isInside(path, kind)) ?? [],
  );
  const chosen = new Set([...new Set([...sure, ...hits])].slice(0, count));
  return hits.filter((hit) => chosen.has(hit));
}

const SHOWN_SIMILAR = 3;

/** Files whose name shares a word with the one that is not there, closest first. */
export function similarPaths(
  missing: string,
  paths: readonly string[],
  locale: CountryLanguage,
): string[] {
  const wordsOf = (path: string): string[] =>
    readableFileName(path, locale)
      .toLocaleLowerCase(locale)
      .split(/[^\p{L}\p{N}]+/u)
      .filter((word) => word.length > 2);
  const wanted = new Set(wordsOf(missing));
  return paths
    .map((path) => ({
      path,
      shared: wordsOf(path).filter((word) => wanted.has(word)).length,
    }))
    .filter(({ path, shared }) => shared > 0 && path !== missing)
    .toSorted((a, b) => b.shared - a.shared || a.path.length - b.path.length)
    .slice(0, SHOWN_SIMILAR)
    .map(({ path }) => path);
}
