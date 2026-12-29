import "server-only";

/**
 * Links between files, looked up in the files themselves: which file a link
 * means today, and which files point at one. Nothing is kept twice, so a link
 * can never disagree with the text it stands in.
 */
import { and, desc, eq, exists, inArray, like, ne, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "next-vibe/database";

import { cortexNodeRevisions, cortexNodes } from "../db";
import { CortexNodeType } from "../enum";
import { CortexRevisionOperation } from "../revisions/enum";
import { atOrUnderPath } from "../store/workspace-index";
import { fileLink, linkedFileId, linkedFileIds } from "./file-link";

/** Most files named as using another one. */
const USED_IN_SHOWN = 20;

export interface ResolvedFileLink {
  link: string;
  /** Where the file is today, or was when it was deleted. */
  path: string;
  title: string;
  mimeType?: string;
  /** Set when the file is in the trash: cortex-restore brings it back. */
  deletedRevisionId?: string;
}

const text = (value: string | number | boolean | null | undefined): string =>
  typeof value === "string" ? value : "";

/** First heading of a file, else its name. */
function titleOf(path: string, content: string | null): string {
  const heading = /^#\s+(.+)$/m.exec(content ?? "")?.[1]?.trim();
  return heading ?? path.slice(path.lastIndexOf("/") + 1);
}

/** The path a link stands for. Any other value stays as it is. */
export async function linkedFilePath(
  userId: string,
  value: string,
): Promise<string> {
  const id = linkedFileId(value);
  if (!id) {
    return value;
  }
  const [node] = await db
    .select({ path: cortexNodes.path })
    .from(cortexNodes)
    .where(and(eq(cortexNodes.userId, userId), eq(cortexNodes.id, id)))
    .limit(1);
  return node?.path ?? value;
}

/** The ready link to a file, for a note that wants to point at it. */
export function linkToFile(node: {
  id: string;
  path: string;
  content: string | null;
  frontmatter: Record<string, string | number | boolean | null>;
}): string {
  return fileLink(
    node.id,
    titleOf(node.path, node.content),
    text(node.frontmatter["mimeType"]).startsWith("image/"),
  );
}

/** What the links in a text point at today. */
export async function resolveFileLinks(
  userId: string,
  content: string,
): Promise<ResolvedFileLink[]> {
  const ids = linkedFileIds(content);
  if (ids.length === 0) {
    return [];
  }
  const [nodes, deletions] = await Promise.all([
    db
      .select({
        id: cortexNodes.id,
        path: cortexNodes.path,
        content: cortexNodes.content,
        frontmatter: cortexNodes.frontmatter,
        isDeleted: cortexNodes.isDeleted,
      })
      .from(cortexNodes)
      .where(and(eq(cortexNodes.userId, userId), inArray(cortexNodes.id, ids))),
    db
      .select({
        id: cortexNodeRevisions.nodeId,
        revisionId: cortexNodeRevisions.id,
        path: cortexNodeRevisions.path,
        content: cortexNodeRevisions.beforeContent,
      })
      .from(cortexNodeRevisions)
      .where(
        and(
          eq(cortexNodeRevisions.userId, userId),
          inArray(cortexNodeRevisions.nodeId, ids),
          eq(cortexNodeRevisions.operation, CortexRevisionOperation.DELETE),
        ),
      )
      .orderBy(desc(cortexNodeRevisions.createdAt)),
  ]);
  return ids.flatMap((id) => {
    const link = `cortex:${id}`;
    const node = nodes.find((entry) => entry.id === id && !entry.isDeleted);
    if (node) {
      const mimeType = text(node.frontmatter["mimeType"]);
      return [
        {
          link,
          path: node.path,
          title: titleOf(node.path, node.content),
          ...(mimeType && { mimeType }),
        },
      ];
    }
    const deleted = deletions.find((entry) => entry.id === id);
    return deleted
      ? [
          {
            link,
            path: deleted.path,
            title: titleOf(deleted.path, deleted.content),
            deletedRevisionId: deleted.revisionId,
          },
        ]
      : [];
  });
}

/** The user's files that point at a file, or at anything in a folder. */
export async function filesLinkingTo(
  userId: string,
  path: string,
): Promise<string[]> {
  const used = alias(cortexNodes, "used");
  const rows = await db
    .select({ path: cortexNodes.path })
    .from(cortexNodes)
    .where(
      and(
        eq(cortexNodes.userId, userId),
        eq(cortexNodes.isDeleted, false),
        ne(cortexNodes.path, path),
        like(cortexNodes.content, "%cortex:%"),
        exists(
          db
            .select({ id: used.id })
            .from(used)
            .where(
              and(
                eq(used.userId, userId),
                eq(used.nodeType, CortexNodeType.FILE),
                atOrUnderPath(used.path, path),
                sql`lower(${cortexNodes.content}) LIKE '%cortex:' || ${used.id} || '%'`,
              ),
            ),
        ),
      ),
    )
    .orderBy(cortexNodes.path)
    .limit(USED_IN_SHOWN);
  return rows.map((row) => row.path);
}
