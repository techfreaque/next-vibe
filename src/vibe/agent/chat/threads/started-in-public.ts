import "server-only";

import { inArray, sql } from "drizzle-orm";

import { DefaultFolderId } from "../../../core/execution-context";
import { db } from "../../../database";
import { chatThreads } from "../db";

/**
 * Whether a public chat started one of these, directly or through helpers.
 * Read from the chats and not handed from run to run, so a later turn of the
 * helper knows it as well.
 */
export async function wasStartedInPublic(
  threadIds: readonly (string | null | undefined)[],
): Promise<boolean> {
  const ids = threadIds.filter((id) => typeof id === "string");
  if (ids.length === 0) {
    return false;
  }
  const { rows } = await db.execute<{ found: boolean }>(sql`
    WITH RECURSIVE line AS (
      SELECT parent_thread_id, root_folder_id
      FROM ${chatThreads} WHERE ${inArray(chatThreads.id, ids)}
      UNION
      SELECT t.parent_thread_id, t.root_folder_id
      FROM ${chatThreads} t JOIN line ON t.id = line.parent_thread_id
    )
    SELECT EXISTS (
      SELECT 1 FROM line WHERE root_folder_id = ${DefaultFolderId.PUBLIC}
    ) AS found`);
  return rows[0]?.found;
}

/**
 * The same for one turn. A chat in another folder answers to its parent only
 * while that one waits.
 */
export async function isTurnStartedInPublic({
  rootFolderId,
  threadId,
  parentThreadId,
}: {
  rootFolderId: DefaultFolderId | undefined;
  threadId: string | null | undefined;
  parentThreadId: string | null | undefined;
}): Promise<boolean> {
  return (
    (rootFolderId === DefaultFolderId.BACKGROUND ||
      typeof parentThreadId === "string") &&
    (await wasStartedInPublic([threadId, parentThreadId]))
  );
}
