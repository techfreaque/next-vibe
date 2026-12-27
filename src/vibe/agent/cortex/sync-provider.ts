import "server-only";

import { and, asc, eq, inArray, or, sql } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { WidgetDataSchema } from "next-vibe/core/utils/json";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { SyncDomain } from "next-vibe/realtime/core/sync-domain";
import type { StandardSyncCursor } from "next-vibe/remote-connection/db";
import {
  type SyncProvider,
  toStandardCursor,
} from "next-vibe/remote-connection/sync/provider";
import { z } from "zod";

import { cortexNodes } from "./db";
import { CortexNodeType, CortexSyncPolicy } from "./enum";
import {
  DOCUMENTS_PREFIX,
  escapeLikePattern,
  MEMORIES_PREFIX,
} from "./repository";
import { commitCortex, syncCaller, type SyncedCortexNode } from "./store";

// ─── Wire Schema ─────────────────────────────────────────────────────────────

const syncedNodeSchema = z.object({
  syncId: z.string(),
  path: z.string(),
  content: z.string().nullable(),
  size: z.number(),
  frontmatter: z.record(
    z.string(),
    z.union([z.string(), z.number(), z.boolean(), z.null()]),
  ),
  tags: z
    .union([z.array(z.string()), z.record(z.string(), WidgetDataSchema)])
    .transform((v) => (Array.isArray(v) ? v : [])),
  nodeType: z.enum([CortexNodeType.FILE, CortexNodeType.DIR]),
  updatedAt: z.string(),
  isDeleted: z.boolean().optional(),
});

type SyncedNode = z.infer<typeof syncedNodeSchema>;

// ─── Factory ─────────────────────────────────────────────────────────────────

/** Rows at `pathPrefix` itself or anywhere below it. */
function pathPrefixCondition(pathPrefix: string): ReturnType<typeof or> {
  return or(
    eq(cortexNodes.path, pathPrefix),
    sql`${cortexNodes.path} LIKE ${`${escapeLikePattern(pathPrefix)}/%`} ESCAPE ${"\\"}`,
  );
}

function nodeFilter(
  userId: string,
  pathPrefix: string,
): ReturnType<typeof and> {
  return and(
    eq(cortexNodes.userId, userId),
    pathPrefixCondition(pathPrefix),
    or(
      sql`${cortexNodes.syncPolicy} IS NULL`,
      eq(cortexNodes.syncPolicy, CortexSyncPolicy.SYNC),
    ),
    sql`${cortexNodes.syncId} IS NOT NULL`,
  );
}

/**
 * Wire paths are peer-controlled: accept only the provider's own subtree
 * (prefix itself or prefix/...), with no "." / ".." / empty segments that
 * could escape it once normalised.
 */
function isPathUnderPrefix(path: string, pathPrefix: string): boolean {
  if (path !== pathPrefix && !path.startsWith(`${pathPrefix}/`)) {
    return false;
  }
  const rest = path.slice(pathPrefix.length + 1);
  return (
    rest === "" ||
    rest.split("/").every((seg) => seg !== "" && seg !== "." && seg !== "..")
  );
}

/** The parts of a node that travel. Its size is computed again here. */
function toLocalNode(node: SyncedNode): SyncedCortexNode {
  const { syncId, path, content, frontmatter, tags, nodeType } = node;
  return {
    syncId,
    path,
    content,
    frontmatter,
    tags,
    nodeType,
    updatedAt: new Date(node.updatedAt),
  };
}

function makeCortexNodeSyncProvider(
  pathPrefix: string,
  key: SyncDomain,
  labelKey: string,
): SyncProvider {
  const filter = (userId: string): ReturnType<typeof nodeFilter> =>
    nodeFilter(userId, pathPrefix);

  return {
    key,
    labelKey,

    async getCursor(userId): Promise<StandardSyncCursor> {
      const [row] = await db
        .select({ updatedAt: cortexNodes.updatedAt })
        .from(cortexNodes)
        .where(filter(userId))
        .orderBy(sql`${cortexNodes.updatedAt} DESC`)
        .limit(1);

      return {
        updatedAt: row?.updatedAt.toISOString() ?? new Date(0).toISOString(),
      };
    },

    async serializeFromCursor(userId, cursor, logger) {
      const typedCursor = toStandardCursor(cursor);
      const fallbackCursor: StandardSyncCursor = typedCursor ?? {
        updatedAt: new Date(0).toISOString(),
      };
      try {
        // Compare at MILLISECOND precision: the served updatedAt is serialized via
        // toISOString() (ms), but Postgres stores µs. Without truncation the
        // boundary row whose µs tail is non-zero is strictly greater than the
        // returned ms cursor and re-syncs forever. date_trunc keeps the round-trip
        // exact so a current cursor short-circuits to empty.
        // Pass cursor as a raw SQL string literal to avoid pg driver timezone
        // conversion. The DB stores TIMESTAMP WITHOUT TIMEZONE in local time;
        // new Date(cursor) → toISOString() → pg converts to local+offset, making
        // the comparison 2h ahead in CEST and returning 0 rows.
        const where = typedCursor
          ? and(
              filter(userId),
              sql`date_trunc('milliseconds', ${cortexNodes.updatedAt}) > ${typedCursor.updatedAt}::timestamp`,
            )
          : filter(userId);

        const rows = await db
          .select()
          .from(cortexNodes)
          .where(where)
          .orderBy(asc(cortexNodes.updatedAt));

        const items: SyncedNode[] = rows
          .filter((r): r is typeof r & { syncId: string } => r.syncId !== null)
          .map((r) => ({
            syncId: r.syncId,
            path: r.path,
            content: r.content,
            size: r.size,
            frontmatter: r.frontmatter,
            tags: r.tags,
            nodeType: r.nodeType,
            updatedAt: r.updatedAt.toISOString(),
            ...(r.isDeleted ? { isDeleted: true } : {}),
          }));

        const lastIncluded = items[items.length - 1];
        return {
          json: JSON.stringify(items),
          cursor: lastIncluded
            ? { updatedAt: lastIncluded.updatedAt }
            : fallbackCursor,
        };
      } catch (error) {
        logger.error(`Failed to serialize ${key} for sync`, parseError(error));
        return { json: "[]", cursor: fallbackCursor };
      }
    },

    async upsertFromJson(json, userId, logger) {
      const remoteNodes = z
        .array(syncedNodeSchema)
        .parse(JSON.parse(json))
        .filter((n) => {
          if (isPathUnderPrefix(n.path, pathPrefix)) {
            return true;
          }
          logger.warn(
            `Synced ${key} node dropped: path outside ${pathPrefix}`,
            {
              userId,
              syncId: n.syncId,
              path: n.path,
            },
          );
          return false;
        });
      let synced = 0;

      const existingRows =
        remoteNodes.length > 0
          ? await db
              .select({
                id: cortexNodes.id,
                syncId: cortexNodes.syncId,
                path: cortexNodes.path,
                updatedAt: cortexNodes.updatedAt,
              })
              .from(cortexNodes)
              .where(
                and(
                  eq(cortexNodes.userId, userId),
                  // Only match rows inside this provider's subtree, so a
                  // syncId collision can't move/overwrite a node elsewhere.
                  pathPrefixCondition(pathPrefix),
                  or(
                    inArray(
                      cortexNodes.syncId,
                      remoteNodes.map((n) => n.syncId),
                    ),
                    inArray(
                      cortexNodes.path,
                      remoteNodes.map((n) => n.path),
                    ),
                  ),
                ),
              )
          : [];

      const existingBySyncId = new Map<
        string,
        { id: string; path: string; updatedAt: Date }
      >();
      const existingByPath = new Map<
        string,
        { id: string; path: string; updatedAt: Date }
      >();
      for (const row of existingRows) {
        if (row.syncId !== null) {
          existingBySyncId.set(row.syncId, row);
        }
        existingByPath.set(row.path, row);
      }

      const added: SyncedCortexNode[] = [];
      let keptByProtection = 0;

      if (remoteNodes.length === 0) {
        return synced;
      }
      await commitCortex(syncCaller(userId, defaultLocale), async (store) => {
        for (const remoteNode of remoteNodes) {
          const remoteTime = new Date(remoteNode.updatedAt).getTime();
          const existing =
            existingBySyncId.get(remoteNode.syncId) ??
            (remoteNode.isDeleted
              ? undefined
              : existingByPath.get(remoteNode.path));
          if (!existing) {
            if (!remoteNode.isDeleted) {
              added.push(toLocalNode(remoteNode));
            }
            synced++;
            continue;
          }
          // Last-writer-wins; tie → remote wins (deterministic tiebreak per
          // spec). A file edited here after it was deleted there stays, and
          // goes back with the next sync.
          if (remoteTime < existing.updatedAt.getTime()) {
            synced++;
            continue;
          }
          try {
            const applied = await store.separately(
              async (own): Promise<{ success: boolean }> =>
                remoteNode.isDeleted
                  ? await own.removeSynced(existing.id, new Date(remoteTime))
                  : await own.putSynced(existing.id, toLocalNode(remoteNode)),
            );
            if (applied.success) {
              synced++;
            } else {
              keptByProtection++;
            }
          } catch (error) {
            const parsed = parseError(error);
            logger.error(`Failed to upsert ${key} node`, {
              syncId: remoteNode.syncId,
              message: parsed.message,
              name: parsed.name,
            });
          }
        }
        for (let i = 0; i < added.length; i += 500) {
          const batch = added.slice(i, i + 500);
          try {
            const { refused } = await store.separately((own) =>
              own.addSynced(batch),
            );
            keptByProtection += refused;
            synced -= refused;
          } catch (error) {
            const parsed = parseError(error);
            logger.error(`Failed to batch insert ${key} nodes`, {
              message: parsed.message,
              name: parsed.name,
            });
          }
        }
      });
      if (keptByProtection > 0) {
        logger.info(`Synced ${key} kept out by the protection here`, {
          userId,
          count: keptByProtection,
        });
      }

      return synced;
    },
  };
}

// ─── Providers ───────────────────────────────────────────────────────────────

export const documentsSyncProvider = makeCortexNodeSyncProvider(
  DOCUMENTS_PREFIX,
  "documents",
  "documents",
);

export const memoriesSyncProvider = makeCortexNodeSyncProvider(
  MEMORIES_PREFIX,
  "memories",
  "memories",
);
