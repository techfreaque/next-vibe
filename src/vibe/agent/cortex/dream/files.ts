import "server-only";

/**
 * The notes a nightly memory run works on: the memories changed last, as whole
 * texts until the space is used up, the rest by name. Of the documents, which may
 * hold what others wrote, not even the names are shown: a name can be an order,
 * too, and nearly all come from the assistant. A file the model did not see cannot be
 * changed.
 */
import { and, eq, or } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";

import { cortexNodes } from "../db";
import { CortexNodeType, CortexProtectionMode } from "../enum";
import { getVirtualTemplateEntries } from "../repository";
import { atOrUnderPath } from "../workspace-index";
import { DREAM_LOG, FROM_OTHERS } from "./paths";
import type { SeenFiles } from "./proposal";

const ROOTS = ["/memories", "/documents"] as const;
/** About 15,000 tokens of notes in every request. */
const SHOWN_CHARS = 60_000;

export interface DreamFiles {
  /** The part of the request that lists them. */
  text: string;
  /** Files a line from outside can belong to. */
  memories: readonly string[];
  /** Files no run may change. */
  locked: (path: string) => boolean;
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
  const candidates = notes
    .filter(({ path }) => !isBelow(path, DREAM_LOG) && path !== FROM_OTHERS)
    .toSorted(
      (a, b) =>
        b.updatedAt.getTime() - a.updatedAt.getTime() ||
        a.path.localeCompare(b.path),
    );
  const shown = new Map<string, string>();
  let room = SHOWN_CHARS;
  for (const { path, content } of candidates) {
    if (isBelow(path, ROOTS[0]) && content.length <= room) {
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
    memories: [
      ...templates.map(({ path }) => path),
      ...candidates.flatMap(({ path }) =>
        isBelow(path, ROOTS[0]) && !isLocked(path) ? [path] : [],
      ),
    ].toSorted(),
    locked: isLocked,
    text: [
      list(
        "Empty standard files",
        templates.map(({ path }) => path),
      ),
      list(
        "Other notes, text not shown",
        candidates.flatMap(({ path }) =>
          !isBelow(path, ROOTS[0]) || shown.has(path) || isLocked(path)
            ? []
            : [path],
        ),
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
