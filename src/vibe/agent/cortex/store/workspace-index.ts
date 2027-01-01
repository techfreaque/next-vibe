import "server-only";

/**
 * Workspace index: the one answer to "what exists" in a user's Cortex.
 *
 * Every root is registered once, as stored (rows in cortex_nodes plus the
 * platform templates), live (rendered from other tables) or browsed (machines,
 * opened one folder at a time). List, tree, search, prompt, project pages and
 * the embedding backfill read this index and only format it, so they can never
 * disagree about what is there. A root without a loader does not compile; it
 * can never again read as an empty folder.
 */
import { and, eq, inArray, isNotNull, type SQL, sql } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";

import {
  DOCUMENTS_PREFIX,
  MEMORIES_PREFIX,
  type NATIVE_WRITABLE_PREFIXES,
  type VIRTUAL_MOUNTS,
} from "../_shared/roots";
import { textExcerpt, writtenTitle } from "../_shared/text-utils";
import { cortexNodes } from "../db";
import { CortexNodeType, type CortexProtectionModeValue } from "../enum";
import type { LiveMountIndex, VirtualListEntry } from "../mounts/resolver";
import {
  basename,
  escapeLikePattern,
  getMountPrefix,
  getVirtualTemplateEntries,
  parentPath,
} from "../repository";

type StoredRoot = (typeof NATIVE_WRITABLE_PREFIXES)[number];
/** Machines are live file systems: listed folder by folder, never counted. */
type BrowsedRoot = "/ssh";
export type LiveRoot = Exclude<(typeof VIRTUAL_MOUNTS)[number], BrowsedRoot>;
type WorkspaceRoot = StoredRoot | LiveRoot | BrowsedRoot;

export interface WorkspaceEntry {
  path: string;
  name: string;
  nodeType: "file" | "dir";
  size: number | null;
  updatedAt: Date;
  /** Live entries only: the real name behind the file name. */
  title?: string;
  /** Stored entries only. */
  protectionMode?: CortexProtectionModeValue;
  /** Stored entries only. */
  frontmatter?: Record<string, string | number | boolean | null>;
  /** Stored files and templates, when the caller asked for content. */
  content?: string | null;
  /** A platform template the user has not written: readable, holds nothing of theirs. */
  template?: true;
}

export interface WorkspaceListing {
  /** The path is a root, a stored or live folder, or has something in it. */
  exists: boolean;
  entries: WorkspaceEntry[];
  /** Listing one folder: everything further down in it. */
  below?: WorkspaceEntry[];
  /** False when a live root stopped at its scan limit: older entries exist. */
  complete: boolean;
}

interface IndexScope {
  userId: string;
  locale: CountryLanguage;
  isAdmin: boolean;
}

/** Every live root and its loader. Adding a mount without one is a type error. */
const LIVE_ROOTS: Record<
  LiveRoot,
  (options: {
    userId: string;
    locale: CountryLanguage;
    ids: readonly string[] | undefined;
  }) => Promise<LiveMountIndex>
> = {
  "/threads": async ({ userId, locale }) =>
    (await import("../mounts/threads")).indexThreads(userId, locale),
  "/skills": async ({ userId }) =>
    (await import("../mounts/skills")).indexSkills(userId),
  "/favorites": async ({ userId }) =>
    (await import("../mounts/favorites")).indexFavorites(userId),
  "/tasks": async ({ userId }) =>
    (await import("../mounts/tasks")).indexTasks(userId),
  "/uploads": async ({ userId, ids }) =>
    (await import("../mounts/uploads")).indexUploads(userId, ids),
  "/searches": async ({ userId, ids }) =>
    (await import("../mounts/searches")).indexSearches(userId, ids),
  "/gens": async ({ userId, ids }) =>
    (await import("../mounts/gens")).indexGens(userId, ids),
};

export function isLiveRoot(root: string): root is LiveRoot {
  return Object.hasOwn(LIVE_ROOTS, root);
}

/** Rows at `path` or below it. LIKE wildcards in the path match literally. */
export function atOrUnderPath(column: PgColumn, path: string): SQL {
  return sql`(${column} = ${path} OR ${column} LIKE ${`${escapeLikePattern(path)}/%`} ESCAPE ${"\\"})`;
}

function fromLiveEntry(entry: VirtualListEntry): WorkspaceEntry {
  return {
    path: entry.path,
    name: entry.name,
    nodeType: entry.nodeType,
    size: entry.size,
    updatedAt: new Date(entry.updatedAt),
    ...(entry.title && { title: entry.title }),
  };
}

/**
 * Stored entries at or below `path`: rows, templates not written yet, and
 * folders that only exist because a file sits in them (a file can arrive by
 * sync or import without a row for its folder).
 */
async function loadStored(
  { userId, locale }: Pick<IndexScope, "userId" | "locale">,
  path: string,
  withContent: boolean,
): Promise<WorkspaceEntry[]> {
  const [rows, templates] = await Promise.all([
    db
      .select({
        path: cortexNodes.path,
        nodeType: cortexNodes.nodeType,
        size: cortexNodes.size,
        updatedAt: cortexNodes.updatedAt,
        protectionMode: cortexNodes.protectionMode,
        frontmatter: cortexNodes.frontmatter,
        content: withContent ? cortexNodes.content : sql<null>`NULL`,
      })
      .from(cortexNodes)
      .where(
        and(
          eq(cortexNodes.userId, userId),
          eq(cortexNodes.isDeleted, false),
          atOrUnderPath(cortexNodes.path, path),
        ),
      )
      .orderBy(cortexNodes.sortOrder, cortexNodes.path),
    getVirtualTemplateEntries(userId, locale, path),
  ]);
  const now = new Date();
  const entries = new Map<string, WorkspaceEntry>();
  for (const row of rows) {
    entries.set(row.path, {
      path: row.path,
      name: basename(row.path),
      nodeType: row.nodeType === CortexNodeType.DIR ? "dir" : "file",
      size: row.size,
      updatedAt: row.updatedAt,
      protectionMode: row.protectionMode,
      frontmatter: row.frontmatter,
      ...(withContent && { content: row.content }),
    });
  }
  for (const template of templates) {
    entries.set(template.path, {
      path: template.path,
      name: basename(template.path),
      nodeType: template.nodeType === CortexNodeType.DIR ? "dir" : "file",
      size:
        template.content === null
          ? null
          : Buffer.byteLength(template.content, "utf8"),
      updatedAt: now,
      template: true,
      ...(withContent && { content: template.content }),
    });
  }
  for (const entry of [...entries.values()]) {
    let folder = parentPath(entry.path);
    while (folder.length > path.length && !entries.has(folder)) {
      entries.set(folder, {
        path: folder,
        name: basename(folder),
        nodeType: "dir",
        size: null,
        updatedAt: entry.updatedAt,
        ...(entry.template && { template: true }),
      });
      folder = parentPath(folder);
    }
  }
  return [...entries.values()];
}

/** How many characters of a file an excerpt is taken from: past a header and a title. */
const EXCERPT_SOURCE_CHARS = 1200;

/** How each of these stored files begins, and how its name is spelled. */
export async function fileExcerpts(
  userId: string,
  paths: readonly string[],
): Promise<Map<string, { excerpt: string; title?: string }>> {
  const stored = paths.filter(
    (path) =>
      path.startsWith(`${MEMORIES_PREFIX}/`) ||
      path.startsWith(`${DOCUMENTS_PREFIX}/`),
  );
  if (stored.length === 0) {
    return new Map();
  }
  const rows = await db
    .select({
      path: cortexNodes.path,
      start: sql<string>`LEFT(${cortexNodes.content}, ${EXCERPT_SOURCE_CHARS})`,
    })
    .from(cortexNodes)
    .where(
      and(
        eq(cortexNodes.userId, userId),
        eq(cortexNodes.isDeleted, false),
        isNotNull(cortexNodes.content),
        inArray(cortexNodes.path, stored),
      ),
    );
  return new Map(
    rows.map(({ path, start }) => [
      path,
      { excerpt: textExcerpt(start), title: writtenTitle(start, path) },
    ]),
  );
}

/** The names of the person's files, where a file spells its own better than its path. */
export async function fileTitles(userId: string): Promise<Map<string, string>> {
  const rows = await db
    .select({
      path: cortexNodes.path,
      start: sql<string>`LEFT(${cortexNodes.content}, ${EXCERPT_SOURCE_CHARS})`,
    })
    .from(cortexNodes)
    .where(
      and(
        eq(cortexNodes.userId, userId),
        eq(cortexNodes.isDeleted, false),
        // Only those with a first heading.
        sql`LEFT(${cortexNodes.content}, ${EXCERPT_SOURCE_CHARS}) ~ '(^|\n)# '`,
      ),
    );
  return new Map(
    rows.flatMap(({ path, start }) => {
      const title = writtenTitle(start, path);
      return title ? [[path, title] as const] : [];
    }),
  );
}

/** Every stored file and folder below a /documents or /memories path. */
export async function indexStoredPath(
  scope: Pick<IndexScope, "userId" | "locale">,
  path: string,
  { withContent = false }: { withContent?: boolean } = {},
): Promise<WorkspaceEntry[]> {
  const entries = await loadStored(scope, path, withContent);
  return entries.filter((entry) => entry.path !== path);
}

/**
 * Every entry of one live root. With `ids` (the ids in the entries' paths) a
 * root that reads messages looks up only those instead of scanning the chats.
 */
export async function indexLiveRoot(
  userId: string,
  root: LiveRoot,
  ids?: readonly string[],
  locale = defaultLocale,
): Promise<{
  entries: WorkspaceEntry[];
  complete: boolean;
  aliases?: LiveMountIndex["aliases"];
}> {
  const { entries, complete, aliases } = await LIVE_ROOTS[root]({
    userId,
    locale,
    ids,
  });
  return {
    entries: entries.map(fromLiveEntry),
    complete,
    ...(aliases ? { aliases } : {}),
  };
}

/**
 * Everything below `path`, at every depth. For /ssh only the folder itself:
 * machines are opened one folder at a time.
 */
export async function indexPath(
  scope: IndexScope,
  path: string,
): Promise<WorkspaceListing> {
  const root: WorkspaceRoot | null = getMountPrefix(path, scope.locale);
  if (root === null) {
    return { exists: false, entries: [], complete: true };
  }
  if (root === DOCUMENTS_PREFIX || root === MEMORIES_PREFIX) {
    const entries = await loadStored(scope, path, false);
    return {
      exists: path === root || entries.length > 0,
      entries: entries.filter((entry) => entry.path !== path),
      complete: true,
    };
  }
  if (root === "/ssh") {
    const { listSshPath } = await import("../mounts/ssh");
    const entries = await listSshPath(scope.userId, path, scope.isAdmin);
    return {
      exists: entries !== null,
      entries: (entries ?? []).map(fromLiveEntry),
      complete: true,
    };
  }
  const { entries, complete } = await indexLiveRoot(
    scope.userId,
    root,
    undefined,
    scope.locale,
  );
  if (path === root) {
    return { exists: true, entries, complete };
  }
  return {
    exists: entries.some(
      (entry) => entry.path === path && entry.nodeType === "dir",
    ),
    entries: entries.filter((entry) => entry.path.startsWith(`${path}/`)),
    complete,
  };
}

/** The direct children of `path`. */
export async function listFolder(
  scope: IndexScope,
  path: string,
): Promise<WorkspaceListing> {
  const listing = await indexPath(scope, path);
  if (path === "/ssh" || path.startsWith("/ssh/")) {
    // Already one folder. A machine with a single mount lists that mount's
    // files under their real path, one level deeper.
    return listing;
  }
  return {
    ...listing,
    entries: listing.entries.filter((entry) => parentPath(entry.path) === path),
    below: listing.entries.filter((entry) => parentPath(entry.path) !== path),
  };
}

/** The files somebody has written, the newest first. */
export function writtenFiles(
  entries: readonly WorkspaceEntry[],
): WorkspaceEntry[] {
  return entries
    .filter((entry) => entry.nodeType === "file" && !entry.template)
    .toSorted((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
}

export function countFiles(entries: readonly WorkspaceEntry[]): number {
  return entries.reduce(
    (total, entry) => total + (entry.nodeType === "file" ? 1 : 0),
    0,
  );
}

/** Entries by their folder, so a renderer can walk the index as a tree. */
export function groupByFolder(
  entries: readonly WorkspaceEntry[],
): Map<string, WorkspaceEntry[]> {
  const folders = new Map<string, WorkspaceEntry[]>();
  for (const entry of entries) {
    const folder = parentPath(entry.path);
    const siblings = folders.get(folder);
    if (siblings) {
      siblings.push(entry);
    } else {
      folders.set(folder, [entry]);
    }
  }
  return folders;
}
