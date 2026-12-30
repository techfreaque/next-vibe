import "server-only";

import { inArray } from "drizzle-orm";
import { db } from "next-vibe/database";

import type { MailAttachment } from "@/messenger/system-mailbox/attachments";

import { contactTicketAttachments } from "./db";

export async function insertTicketAttachments(
  tx: Pick<typeof db, "insert">,
  messageId: string,
  attachments: readonly MailAttachment[] = [],
): Promise<void> {
  if (attachments.length) {
    await tx.insert(contactTicketAttachments).values(
      attachments.map(({ filename, content, contentType }) => ({
        messageId,
        filename,
        mimeType: contentType,
        length: content.length,
        contents: content,
      })),
    );
  }
}

export async function ticketMessagesWithAttachments<M extends { id: string }>(
  messages: readonly M[],
): Promise<(M & { attachments?: { id: string; filename: string }[] })[]> {
  if (!messages.length) {
    return [];
  }
  const rows = await db
    .select({
      id: contactTicketAttachments.id,
      messageId: contactTicketAttachments.messageId,
      filename: contactTicketAttachments.filename,
    })
    .from(contactTicketAttachments)
    .where(
      inArray(
        contactTicketAttachments.messageId,
        messages.map(({ id }) => id),
      ),
    )
    .orderBy(contactTicketAttachments.filename, contactTicketAttachments.id);
  const byMessage = Map.groupBy(rows, (row) => row.messageId);
  return messages.map((message) => ({
    ...message,
    attachments: byMessage
      .get(message.id)
      ?.map(({ id, filename }) => ({ id, filename })),
  }));
}
