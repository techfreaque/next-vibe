/**
 * Who else still uses a stored file. Asked by the purge right before it
 * deletes single files: a queued file can have been used by a second entry
 * all along, and only the state at that moment counts.
 *
 * An entry uses a file when the file is its own content: a Studio or API
 * result, a voice sample, a saved Cortex file, a profile or skill picture, and
 * in a chat an attachment, generated media or a media tool's result. The last
 * such entry to be deleted queues the file again, so nothing is kept for good.
 * A link in a message's text or an input picture of another result does not
 * keep a file its owner deleted.
 *
 * Chat results are looked up in the file's own chat and in its owner's chats,
 * attachments in every chat. No index covers these links, so each table is read
 * once for a whole batch (prod 2026-12-27: about 2 s for 100 files of the
 * largest account; file by file it was over 3 s each).
 */

import "server-only";

import { and, eq, inArray, ne, or, type SQL, sql } from "drizzle-orm";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";
import { db } from "next-vibe/database";
import { AWAIT_TASK_ALIAS } from "next-vibe/execute-tool/await-task/constants";
import { users } from "next-vibe/identity/user/db";

import { v1MediaJobs } from "@/v1/db";

import { cortexNodes } from "../../../cortex/db";
import { studioGenerations } from "../../../media-studio/db";
import { customSkills } from "../../../skills/db";
import { customVoices } from "../../../text-to-speech/voices/db";
import { chatMessages, chatThreads, type MessageMetadata } from "../../db";
import { ChatMessageRole } from "../../enum";
import type { FileMetadata } from "../index";
import { parseStorageFileRef } from "../storage-url";
import { isThreadNamespaceCandidate } from "../thread-orphan-sweep/selection";
import { readStoredChatMediaResult } from "../tool-media-result";

type StoredFile = Pick<
  FileMetadata,
  "threadId" | "filename" | "uploadedBy" | "leadId"
>;

/** `threadId/filename`, the way jobs and storage links name a file. */
export function storedFileKey(
  file: Pick<FileMetadata, "threadId" | "filename">,
): string {
  return `${file.threadId}/${file.filename}`;
}

/** `threadId/filename` at the end of a storage link, or anywhere in a text. */
const FILE_KEY = "[A-Za-z0-9_-]+/[A-Za-z0-9_-]+[.][A-Za-z0-9]+";

function keyArray(keys: readonly string[]): SQL {
  return sql`ARRAY[${sql.join(
    keys.map((key) => sql`${key}`),
    sql`, `,
  )}]::text[]`;
}

/** The files a message has as its own content, as `threadId/filename`. */
export function messageFileKeys(metadata: MessageMetadata | null): string[] {
  const call = metadata?.toolCall;
  const urls = [
    ...(metadata?.attachments ?? []).map(({ url }) => url),
    metadata?.generatedMedia?.url,
    // await-task repeats the result of the call it waited for.
    call && call.toolName !== AWAIT_TASK_ALIAS
      ? readStoredChatMediaResult(call)?.url
      : null,
  ];
  return urls.flatMap((url) => {
    const ref = url ? parseStorageFileRef(url) : null;
    return ref ? [storedFileKey(ref)] : [];
  });
}

function present(ids: (string | null | undefined)[]): string[] {
  return [...new Set(ids.filter((id): id is string => Boolean(id)))];
}

async function findChatResults(
  files: readonly StoredFile[],
  keys: readonly string[],
): Promise<string[]> {
  const userIds = present(files.map((file) => file.uploadedBy));
  const leadIds = present(files.map((file) => file.leadId));
  const threadIds = present(
    files.map((file) =>
      isThreadNamespaceCandidate(file.threadId) ? file.threadId : null,
    ),
  );
  const chats = [
    ...(userIds.length > 0 ? [inArray(chatThreads.userId, userIds)] : []),
    ...(leadIds.length > 0 ? [inArray(chatThreads.leadId, leadIds)] : []),
    ...(threadIds.length > 0 ? [inArray(chatThreads.id, threadIds)] : []),
  ];
  if (chats.length === 0) {
    return [];
  }
  const rows = await db
    .select({ metadata: chatMessages.metadata })
    .from(chatThreads)
    .innerJoin(chatMessages, eq(chatMessages.threadId, chatThreads.id))
    .where(
      and(
        or(...chats),
        // Attachments of a person's messages have their own search below.
        ne(chatMessages.role, ChatMessageRole.USER),
        namesFile(sql`${chatMessages.metadata}::text`, keys),
      ),
    );
  return rows.flatMap(({ metadata }) => messageFileKeys(metadata));
}

/** Whether a text contains a link to one of the files. */
function namesFile(text: SQL | PgColumn, keys: readonly string[]): SQL {
  return sql`EXISTS (SELECT 1 FROM regexp_matches(${text}, ${`/(${FILE_KEY})`}, 'g') AS found WHERE found[1] = ANY(${keyArray(keys)}))`;
}

/**
 * Attachments can hold a whole file inline (880 MB in 4,000 rows on prod), so
 * only the end of each link is compared. The condition is the one of
 * chat_messages_thread_attachments_idx.
 */
async function findAttachments(keys: readonly string[]): Promise<string[]> {
  const metadata = chatMessages.metadata;
  const key = sql`substring(right(links.url, 300) from ${`(${FILE_KEY})(?:[?#].*)?$`})`;
  const result = await db.execute<{ key: string }>(sql`
    SELECT ${key} AS key
    FROM ${chatMessages},
      jsonb_array_elements_text(jsonb_path_query_array(${metadata}, '$.attachments[*].url')) AS links(url)
    WHERE ${metadata} IS NOT NULL
      AND jsonb_typeof(${metadata}->'attachments') = 'array'
      AND ${metadata}->'attachments' <> '[]'::jsonb
      AND ${key} = ANY(${keyArray(keys)})
  `);
  return result.rows.map((row) => row.key);
}

async function findInColumn(
  table: PgTable,
  column: PgColumn,
  keys: readonly string[],
  condition?: SQL,
): Promise<string[]> {
  const result = await db.execute<{ key: string }>(sql`
    SELECT DISTINCT found[1] AS key
    FROM ${table}, regexp_matches(${column}, ${`/(${FILE_KEY})`}, 'g') AS found
    WHERE found[1] = ANY(${keyArray(keys)})${condition ? sql` AND ${condition}` : sql``}
  `);
  return result.rows.map((row) => row.key);
}

/** The files something still uses, with what uses them, by storedFileKey. */
export async function findFileUses(
  files: readonly StoredFile[],
): Promise<Map<string, string>> {
  const uses = new Map<string, string>();
  const keys = [...new Set(files.map(storedFileKey))];
  if (keys.length === 0) {
    return uses;
  }
  const wanted = new Set(keys);
  const note = (use: string, found: readonly string[]): void => {
    for (const key of found) {
      if (wanted.has(key) && !uses.has(key)) {
        uses.set(key, use);
      }
    }
  };
  // One after the other: a purge must not take several pool connections.
  note("chat-attachment", await findAttachments(keys));
  note("chat-result", await findChatResults(files, keys));
  note(
    "studio-result",
    await findInColumn(studioGenerations, studioGenerations.url, keys),
  );
  note(
    "api-result",
    await findInColumn(v1MediaJobs, v1MediaJobs.resultUrl, keys),
  );
  note(
    "voice-sample",
    await findInColumn(customVoices, customVoices.sampleUrl, keys),
  );
  note(
    "cortex-file",
    await findInColumn(
      cortexNodes,
      cortexNodes.content,
      keys,
      eq(cortexNodes.isDeleted, false),
    ),
  );
  note("profile-picture", await findInColumn(users, users.avatarUrl, keys));
  note(
    "profile-picture",
    await findInColumn(users, users.creatorHeaderImageUrl, keys),
  );
  note(
    "skill-picture",
    await findInColumn(customSkills, customSkills.avatarUrl, keys),
  );
  return uses;
}
