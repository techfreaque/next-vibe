/**
 * Who else still uses a stored file. Asked by the purge right before it
 * deletes a single file: a queued file can have been used by a second entry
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
 * attachments in every chat.
 */

import "server-only";

import { and, eq, or, type SQL, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { AWAIT_TASK_ALIAS } from "next-vibe/execute-tool/await-task/constants";
import { users } from "next-vibe/identity/user/db";

import { customSkills } from "../../../skills/db";
import { chatMessages, chatThreads, type MessageMetadata } from "../../db";
import type { FileMetadata } from "../index";
import { parseStorageFileRef } from "../storage-url";
import { isThreadNamespaceCandidate } from "../thread-orphan-sweep/selection";
import { findStoredNamespaceReferences } from "../thread-orphan-sweep/references";
import { readStoredChatMediaResult } from "../tool-media-result";

type StoredFile = Pick<FileMetadata, "threadId" | "filename">;

function isFile(url: string | null | undefined, file: StoredFile): boolean {
  const ref = url ? parseStorageFileRef(url) : null;
  return (
    ref?.threadId.toLowerCase() === file.threadId.toLowerCase() &&
    ref.filename === file.filename
  );
}

/** Whether the file is this message's own content. */
export function messageUsesFile(
  metadata: MessageMetadata | null,
  file: StoredFile,
): boolean {
  const call = metadata?.toolCall;
  return (
    (metadata?.attachments ?? []).some(({ url }) => isFile(url, file)) ||
    isFile(metadata?.generatedMedia?.url, file) ||
    // await-task repeats the result of the call it waited for.
    (call !== undefined &&
      call.toolName !== AWAIT_TASK_ALIAS &&
      isFile(readStoredChatMediaResult(call)?.url, file))
  );
}

async function isUsedByMessage(
  file: StoredFile & Pick<FileMetadata, "uploadedBy" | "leadId">,
): Promise<boolean> {
  const key = `${file.threadId}/${file.filename}`;
  const owners: SQL[] = [];
  if (file.uploadedBy) {
    owners.push(eq(chatThreads.userId, file.uploadedBy));
  }
  if (file.leadId) {
    owners.push(eq(chatThreads.leadId, file.leadId));
  }
  if (isThreadNamespaceCandidate(file.threadId)) {
    owners.push(eq(chatThreads.id, file.threadId));
  }
  if (owners.length > 0) {
    const rows = await db
      .select({ metadata: chatMessages.metadata })
      .from(chatThreads)
      .innerJoin(chatMessages, eq(chatMessages.threadId, chatThreads.id))
      .where(
        and(
          or(...owners),
          sql`strpos(${chatMessages.metadata}::text, ${key}) > 0`,
        ),
      );
    if (rows.some(({ metadata }) => messageUsesFile(metadata, file))) {
      return true;
    }
  }
  // Same condition as chat_messages_thread_attachments_idx.
  const attached = await db
    .select({ metadata: chatMessages.metadata })
    .from(chatMessages)
    .where(
      sql`${chatMessages.metadata} IS NOT NULL AND jsonb_typeof(${chatMessages.metadata}->'attachments') = 'array' AND ${chatMessages.metadata}->'attachments' <> '[]'::jsonb AND strpos((${chatMessages.metadata}->'attachments')::text, ${key}) > 0`,
    );
  return attached.some(({ metadata }) => messageUsesFile(metadata, file));
}

/** What still uses the file, or null when nothing does. */
export async function findFileUse(
  file: StoredFile & Pick<FileMetadata, "uploadedBy" | "leadId">,
): Promise<string | null> {
  if (await isUsedByMessage(file)) {
    return "chat-message";
  }
  const stored = await findStoredNamespaceReferences(
    file.threadId,
    file.filename,
  );
  const record = stored.exactFileSources.find(
    (source) => source !== "studio-input",
  );
  if (record) {
    return record;
  }
  const key = `${file.threadId}/${file.filename}`;
  const [profile] = await db
    .select({ id: users.id })
    .from(users)
    .where(
      or(
        sql`strpos(${users.avatarUrl}, ${key}) > 0`,
        sql`strpos(${users.creatorHeaderImageUrl}, ${key}) > 0`,
      ),
    )
    .limit(1);
  if (profile) {
    return "profile-picture";
  }
  const [skill] = await db
    .select({ id: customSkills.id })
    .from(customSkills)
    .where(sql`strpos(${customSkills.avatarUrl}, ${key}) > 0`)
    .limit(1);
  return skill ? "skill-picture" : null;
}
