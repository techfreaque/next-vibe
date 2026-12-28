import "server-only";

/**
 * The notes a nightly memory run works on. The memories come first, then the
 * documents changed last, as whole texts until the space is used up. The rest
 * is named only, and a file the model did not see cannot be changed.
 */
import { and, eq, or } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";

import { cortexNodes } from "../db";
import { CortexNodeType, CortexProtectionMode } from "../enum";
import { getVirtualTemplateEntries } from "../repository";
import { atOrUnderPath } from "../workspace-index";
import type { SeenFiles } from "./proposal";

const ROOTS = ["/memories", "/documents"] as const;
/** What the run writes itself: the person reads it, the model need not. */
export const DREAM_LOG = "/documents/dream-log";
/** About 15,000 tokens of notes in every request. */
const SHOWN_CHARS = 60_000;

export interface DreamFiles {
  /** The part of the request that lists them. */
  text: string;
  /** The text each file had when it was read, also of those only named. */
  seen: SeenFiles;
  /** All paths there are, for what the run names itself. */
  all: ReadonlyMap<string, string>;
}

function isBelow(path: string, folder: string): boolean {
  return path === folder || path.startsWith(`${folder}/`);
}

// By path, not by date: a file that changes then moves no other.
function list(
  title: string,
  paths: readonly string[],
  content?: ReadonlyMap<string, string>,
): string {
  return paths.length === 0
    ? ""
    : `# ${title}\n${paths
        .toSorted()
        .map((path) =>
          content
            ? `<file path="${path}">\n${content.get(path) ?? ""}\n</file>`
            : `- ${path}`,
        )
        .join("\n")}\n\n`;
}

export async function dreamFiles(
  userId: string,
  locale: CountryLanguage,
): Promise<DreamFiles> {
  const nodes = await db
    .select({
      path: cortexNodes.path,
      content: cortexNodes.content,
      nodeType: cortexNodes.nodeType,
      protection: cortexNodes.protectionMode,
      updatedAt: cortexNodes.updatedAt,
    })
    .from(cortexNodes)
    .where(
      and(
        eq(cortexNodes.userId, userId),
        eq(cortexNodes.isDeleted, false),
        or(...ROOTS.map((root) => atOrUnderPath(cortexNodes.path, root))),
      ),
    );
  const locks = nodes
    .filter(({ protection }) => protection !== CortexProtectionMode.NONE)
    .map(({ path }) => path);
  const notes = nodes.flatMap(({ path, content, nodeType, updatedAt }) =>
    nodeType === CortexNodeType.FILE && content !== null && path.endsWith(".md")
      ? [{ path, content, updatedAt }]
      : [],
  );
  const rank = (path: string): number => (isBelow(path, ROOTS[0]) ? 0 : 1);
  const candidates = notes
    .filter(({ path }) => !isBelow(path, DREAM_LOG))
    .toSorted(
      (a, b) =>
        rank(a.path) - rank(b.path) ||
        b.updatedAt.getTime() - a.updatedAt.getTime() ||
        a.path.localeCompare(b.path),
    );
  const shown = new Map<string, string>();
  let room = SHOWN_CHARS;
  for (const { path, content } of candidates) {
    if (content.length <= room) {
      shown.set(path, content);
      room -= content.length;
    }
  }
  const templates = (
    await Promise.all(
      ROOTS.map((root) => getVirtualTemplateEntries(userId, locale, root)),
    )
  )
    .flat()
    .flatMap(({ path, content, nodeType }) =>
      nodeType === CortexNodeType.FILE &&
      content !== null &&
      isBelow(path, ROOTS[0])
        ? [{ path, content }]
        : [],
    );
  const isLocked = (path: string): boolean =>
    locks.some((lock) => isBelow(path, lock));
  const paths = [...shown.keys()];
  return {
    text: [
      list(
        "Empty standard files",
        templates.map(({ path }) => path),
      ),
      list(
        "Other files, text not shown",
        candidates.flatMap(({ path }) => (shown.has(path) ? [] : [path])),
      ),
      list("Locked, read only", paths.filter(isLocked), shown),
      list(
        "Notes",
        paths.filter((path) => !isLocked(path)),
        shown,
      ),
    ].join(""),
    seen: new Map([
      ...templates.map(({ path, content }) => [path, content] as const),
      ...shown,
    ]),
    all: new Map(notes.map(({ path, content }) => [path, content])),
  };
}
