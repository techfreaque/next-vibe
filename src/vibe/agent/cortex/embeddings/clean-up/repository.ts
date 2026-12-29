import "server-only";

/**
 * Search rows without a source, and rows under an earlier name of their chat.
 *
 * Triggers remove the row of whatever is deleted (migration
 * cortex_search_rows_leave), and a renamed chat drops its old rows when it is
 * indexed again. This removes what was left before that. Every statement
 * decides by itself, on the rows as they are at that moment: nothing is
 * deleted because an earlier count said so. It touches rows of live mounts
 * only, which hold no text and are rebuilt from their source.
 */
import { setTimeout } from "node:timers/promises";

import { and, eq, inArray, type SQL, sql } from "drizzle-orm";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { cronTasks } from "next-vibe/tasks/cron/db";

import { chatMessages, chatThreads } from "../../../chat/db";
import { studioGenerations } from "../../../media/media-studio/db";
import { customSkills } from "../../../skills/db";
import { cortexNodes } from "../../db";
import { fileName } from "../sync-virtual";
import type { CortexCleanUpResponseOutput } from "./definition";

/** Rows one statement deletes, and the rest after it, so the standby keeps up. */
const BATCH = 500;
const PAUSE_MS = 1000;

const UUID = "^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$";
const path = cortexNodes.path;
const key = sql`cortex_source_key(${path})`;
/** The key as an id; null for a row whose path holds none. */
const id = sql`(CASE WHEN ${key} ~ ${UUID} THEN ${key}::uuid END)`;
const under = (root: string): SQL => sql`starts_with(${path}, ${`${root}/`})`;

const chat = sql`FROM ${chatThreads} WHERE ${chatThreads.id} = ${id} AND ${chatThreads.userId} = ${cortexNodes.userId}`;
const files = sql`(CASE WHEN jsonb_typeof(${chatMessages.metadata}->'attachments') = 'array' THEN ${chatMessages.metadata}->'attachments' ELSE '[]'::jsonb END)`;
const slug = (name: SQL, max: 50 | 60): SQL =>
  sql`cortex_slug(${name}, ${max}::int)`;
const uploadName = slug(fileName(sql`${path}`), 50);

/** Where the row of a chat or upload that still exists belongs today. */
const currentPath = sql`(SELECT CASE WHEN ${under("/threads")}
    THEN '/threads/' || ${chatThreads.rootFolderId} || '/' || ${slug(sql`COALESCE(${chatThreads.title}, 'untitled')`, 60)} || '-' || ${chatThreads.id} || '.md'
    ELSE '/uploads/' || split_part(${path}, '/', 3) || '/' || ${slug(sql`COALESCE(${chatThreads.title}, 'Untitled')`, 50)} || '-' || ${chatThreads.id} || '/' || ${uploadName} || '.md'
  END ${chat})`;

const CHAT_GONE = sql`${id} IS NOT NULL AND NOT EXISTS (SELECT 1 ${chat})`;

/** What may go. Each condition holds the proof that the source is gone. */
const STALE = {
  chats: sql`${under("/threads")} AND ${CHAT_GONE}`,
  // The chat is gone, or none of its messages holds a file any more.
  uploads: sql`${under("/uploads")} AND ${id} IS NOT NULL AND (${CHAT_GONE} OR NOT EXISTS (
    SELECT 1 FROM ${chatMessages} WHERE ${chatMessages.threadId} = ${id} AND ${files} <> '[]'::jsonb))`,
  results: sql`(${under("/searches")} OR ${under("/gens")}) AND ${id} IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM ${chatMessages} WHERE ${chatMessages.id} = ${id}) AND NOT EXISTS (
    SELECT 1 FROM ${studioGenerations} WHERE ${studioGenerations.id} = ${id})`,
  // Copies of built-in skills under a folder no skill has any more, and skills
  // named by an id that is gone. Search finds a skill through a row under its
  // id, so that row stays until one under the skill's name can be found.
  skills: sql`(${under("/skills/default")} OR (${under("/skills")} AND ${id} IS NOT NULL AND (
    NOT EXISTS (SELECT 1 FROM ${customSkills} WHERE ${customSkills.id} = ${id})
    OR EXISTS (SELECT 1 FROM ${customSkills}, cortex_nodes AS named
      WHERE ${customSkills.id} = ${id} AND ${customSkills.slug} NOT IN ('', ${key})
        AND named.user_id = ${cortexNodes.userId} AND cortex_source_key(named.path) = ${customSkills.slug}
        AND starts_with(named.path, '/skills/') AND named.embedding IS NOT NULL AND NOT named.is_deleted))))`,
  tasks: sql`${under("/tasks")} AND NOT EXISTS (
    SELECT 1 FROM ${cronTasks} WHERE ${cronTasks.id} = ${key})`,
  // The same chat or file has its row under today's name.
  earlierNames: sql`(${under("/threads")} OR ${under("/uploads")}) AND ${path} <> ${currentPath} AND EXISTS (
    SELECT 1 FROM cortex_nodes AS today WHERE today.user_id = ${cortexNodes.userId} AND today.path = ${currentPath} AND NOT today.is_deleted)`,
} as const;

/**
 * A chat that has rows under earlier names only: the newest one takes today's
 * name and keeps its vector, the others then count as earlier names.
 */
const TO_RENAME = sql`(${under("/threads")} OR ${under("/uploads")}) AND NOT ${cortexNodes.isDeleted}
  AND ${path} <> ${currentPath}
  AND NOT EXISTS (SELECT 1 FROM cortex_nodes AS today WHERE today.user_id = ${cortexNodes.userId} AND today.path = ${currentPath})
  AND NOT EXISTS (SELECT 1 FROM cortex_nodes AS newer
    WHERE newer.user_id = ${cortexNodes.userId} AND cortex_source_key(newer.path) = ${key}
      AND split_part(newer.path, '/', 2) = split_part(${path}, '/', 2)
      AND (${under("/threads")} OR (split_part(newer.path, '/', 3) = split_part(${path}, '/', 3)
        AND cortex_slug(${fileName(sql`newer.path`)}, 50) = ${uploadName}))
      AND (newer.embedding IS NOT NULL, newer.updated_at, newer.id) > (${cortexNodes.embedding} IS NOT NULL, ${cortexNodes.updatedAt}, ${cortexNodes.id}))`;

/** Every row under an earlier name, whether or not today's row exists yet. */
const NOT_TODAY = sql`(${under("/threads")} OR ${under("/uploads")}) AND ${path} <> ${currentPath}`;

/**
 * Stays and is only counted: an upload in a chat that still holds files, but
 * none of this name (a file can be renamed after its upload), a skill row
 * whose name no skill has now, and one under the id of a named skill.
 */
const UNSURE = sql`((${under("/uploads")} AND ${id} IS NOT NULL AND EXISTS (SELECT 1 ${chat})
  AND EXISTS (SELECT 1 FROM ${chatMessages} WHERE ${chatMessages.threadId} = ${id} AND ${files} <> '[]'::jsonb)
  AND NOT EXISTS (SELECT 1 FROM ${chatMessages}, jsonb_array_elements(${files}) AS file
    WHERE ${chatMessages.threadId} = ${id}
      AND cortex_slug(cortex_slug(COALESCE(file->>'filename', file->>'name', ''), 50), 50) = ${uploadName}))
  OR (${under("/skills")} AND NOT ${under("/skills/default")} AND NOT ${STALE.skills}
    AND NOT EXISTS (SELECT 1 FROM ${customSkills} WHERE ${customSkills.slug} = ${key} OR (${customSkills.id} = ${id} AND ${customSkills.slug} = ''))))`;

async function count(condition: SQL): Promise<number> {
  return await db.$count(cortexNodes, condition);
}

async function removeAll(condition: SQL): Promise<number> {
  let removed = 0;
  for (;;) {
    const batch = await db
      .delete(cortexNodes)
      .where(
        and(
          inArray(
            cortexNodes.id,
            db
              .select({ id: cortexNodes.id })
              .from(cortexNodes)
              .where(condition)
              .limit(BATCH),
          ),
          condition,
        ),
      )
      .returning({ id: cortexNodes.id });
    removed += batch.length;
    if (batch.length === 0) {
      return removed;
    }
    await setTimeout(PAUSE_MS);
  }
}

async function renameAll(condition: SQL): Promise<number> {
  let renamed = 0;
  for (;;) {
    const rows = await db
      .select({ id: cortexNodes.id })
      .from(cortexNodes)
      .where(condition)
      .limit(BATCH);
    const before = renamed;
    for (const row of rows) {
      // One at a time: the condition is checked again for each row.
      const changed = await db
        .update(cortexNodes)
        .set({ path: sql`${currentPath}` })
        .where(and(eq(cortexNodes.id, row.id), condition))
        .returning({ id: cortexNodes.id });
      renamed += changed.length;
    }
    if (renamed === before) {
      return renamed;
    }
    await setTimeout(PAUSE_MS);
  }
}

export class CortexCleanUpRepository {
  static async run(
    {
      dryRun,
      userId,
    }: {
      dryRun: boolean;
      /** Only this account's rows. */
      userId?: string;
    },
    logger: EndpointLogger,
  ): Promise<ResponseType<CortexCleanUpResponseOutput>> {
    const mine = (condition: SQL): SQL =>
      userId
        ? sql`${cortexNodes.userId} = ${userId} AND (${condition})`
        : condition;
    const unsure = await count(mine(UNSURE));
    // Sources first: what has none must not be renamed.
    const run = dryRun ? count : removeAll;
    const chats = await run(mine(STALE.chats));
    const uploads = await run(mine(STALE.uploads));
    const results = await run(mine(STALE.results));
    const skills = await run(mine(STALE.skills));
    const tasks = await run(mine(STALE.tasks));
    const renamed = dryRun
      ? await count(mine(TO_RENAME))
      : await renameAll(mine(TO_RENAME));
    // Once the newest row has today's name, all others go.
    const earlierNames = dryRun
      ? (await count(mine(NOT_TODAY))) - renamed
      : await removeAll(mine(STALE.earlierNames));
    const counts = {
      chats,
      uploads,
      results,
      skills,
      tasks,
      renamed,
      earlierNames,
      unsure,
    };
    logger.info(
      dryRun ? "Cortex search rows counted" : "Cortex search rows cleaned up",
      counts,
    );
    return success({ done: !dryRun, ...counts });
  }
}
