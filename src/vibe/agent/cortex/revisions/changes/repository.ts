import "server-only";

/**
 * Changes by request. A request is one message of the user with everything the
 * assistant did for it, agents included; a change made without a chat stands
 * alone.
 */
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { cronTasks } from "next-vibe/tasks/cron/db";

import { chatMessages, chatThreads } from "../../../chat/db";
import { requestKey } from "../../_shared/change-request";
import { writtenTitle } from "../../_shared/text-utils";
import { type CortexNodeRevision, cortexNodeRevisions } from "../../db";
import {
  CortexRevisionOperation,
  type CortexRevisionOperationValue,
} from "../enum";
import type { CortexChangesResponseOutput } from "./definition";

/** Files listed per request; the count is always the full one. */
const FILES_SHOWN = 50;

type FileVersion = Pick<
  CortexNodeRevision,
  "id" | "nodeId" | "path" | "previousPath" | "operation"
>;

/** The versions of each file, in the order the files were first touched. */
export function byFile<T extends FileVersion>(versions: readonly T[]): T[][] {
  const files = new Map<string, T[]>();
  for (const version of versions) {
    const key = version.nodeId ?? version.path;
    const file = files.get(key);
    if (file) {
      file.push(version);
    } else {
      files.set(key, [version]);
    }
  }
  return [...files.values()];
}

/** What a request did to one file in the end. Null: made and removed again. */
function outcome(
  versions: readonly FileVersion[],
): CortexRevisionOperationValue | null {
  const operations = versions.map((version) => version.operation);
  const created = operations[0] === CortexRevisionOperation.CREATE;
  if (operations.at(-1) === CortexRevisionOperation.DELETE) {
    return created ? null : CortexRevisionOperation.DELETE;
  }
  if (created) {
    return CortexRevisionOperation.CREATE;
  }
  const text = operations.findLast(
    (operation) =>
      operation !== CortexRevisionOperation.MOVE &&
      operation !== CortexRevisionOperation.PROTECT,
  );
  return text ?? operations.at(-1) ?? CortexRevisionOperation.EDIT;
}

export class CortexChangesRepository {
  static async list({
    user,
    limit,
    changeId,
  }: {
    user: JwtPrivatePayloadType;
    limit: number;
    /** Only this one. */
    changeId?: string | undefined;
  }): Promise<ResponseType<CortexChangesResponseOutput>> {
    const mine = eq(cortexNodeRevisions.userId, user.id);
    const requests = await db
      .select({
        changeId: requestKey,
        changedAt: sql<Date>`max(${cortexNodeRevisions.createdAt})`.mapWith(
          cortexNodeRevisions.createdAt,
        ),
      })
      .from(cortexNodeRevisions)
      .where(changeId ? and(mine, eq(requestKey, changeId)) : mine)
      .groupBy(requestKey)
      .orderBy(desc(sql`max(${cortexNodeRevisions.createdAt})`))
      .limit(limit);
    if (requests.length === 0) {
      return success({ changes: [] });
    }
    const ids = requests.map((request) => request.changeId);
    const [versions, chats] = await Promise.all([
      db
        .select({
          changeId: requestKey,
          id: cortexNodeRevisions.id,
          nodeId: cortexNodeRevisions.nodeId,
          path: cortexNodeRevisions.path,
          previousPath: cortexNodeRevisions.previousPath,
          operation: cortexNodeRevisions.operation,
          // Only as much as holds the heading.
          start: sql<string>`LEFT(COALESCE(NULLIF(${cortexNodeRevisions.afterContent}, ''), ${cortexNodeRevisions.beforeContent}), 600)`,
          source: cortexNodeRevisions.source,
          taskName: cronTasks.displayName,
        })
        .from(cortexNodeRevisions)
        .leftJoin(
          cronTasks,
          and(
            eq(cronTasks.id, cortexNodeRevisions.taskId),
            eq(cronTasks.userId, user.id),
          ),
        )
        .where(and(mine, inArray(requestKey, ids)))
        .orderBy(
          asc(cortexNodeRevisions.createdAt),
          asc(cortexNodeRevisions.id),
        ),
      db
        .select({ id: chatMessages.id, title: chatThreads.title })
        .from(chatMessages)
        .innerJoin(chatThreads, eq(chatThreads.id, chatMessages.threadId))
        .where(
          and(inArray(chatMessages.id, ids), eq(chatThreads.userId, user.id)),
        ),
    ]);
    const titles = new Map(chats.map((chat) => [chat.id, chat.title]));
    return success({
      changes: requests.map(({ changeId: id, changedAt }) => {
        const own = versions.filter((version) => version.changeId === id);
        const files = byFile(own).flatMap((file) => {
          const last = file.at(-1);
          const operation = outcome(file);
          if (!last || !operation) {
            return [];
          }
          const from = file[0].previousPath ?? file[0].path;
          return [
            {
              path: last.path,
              title: writtenTitle(last.start, last.path),
              previousPath: from === last.path ? null : from,
              operation,
              revisionId: last.id,
            },
          ];
        });
        return {
          changeId: id,
          changedAt,
          source: own.at(-1)?.source ?? null,
          chatTitle: titles.get(id) ?? null,
          taskName:
            own.findLast((version) => version.taskName)?.taskName ?? null,
          fileCount: files.length,
          files: files.slice(0, FILES_SHOWN),
        };
      }),
    });
  }
}
