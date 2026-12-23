import "server-only";

import { setImmediate as yieldToEventLoop } from "node:timers/promises";

import {
  type MailHeaderInfo,
  visitMailSince,
} from "@/messenger/system-mailbox/imap-ops";

import type { SupportMailbox } from "./mailboxes";

const DAY_MS = 86_400_000;
const HEADER_YIELD_BATCH = 50;

/** Inline forwards can omit Message-ID and display the Date only to the minute. */
export async function findOriginalHeader(
  mailbox: SupportMailbox,
  sender: string,
  original: { date: Date; subject: string },
  visit: typeof visitMailSince = visitMailSince,
): Promise<MailHeaderInfo | undefined> {
  const minute = Math.floor(original.date.getTime() / 60_000);
  const hits = new Map<string, MailHeaderInfo>();
  await visit(
    mailbox.imap,
    {
      folder: "inbox",
      since: new Date(original.date.getTime() - DAY_MS),
      before: new Date(original.date.getTime() + 2 * DAY_MS),
      match: "sender",
      addresses: [sender],
    },
    async (headers) => {
      for (let i = 0; i < headers.length; i++) {
        if (i > 0 && i % HEADER_YIELD_BATCH === 0) {
          await yieldToEventLoop();
        }
        const header = headers[i];
        if (!header) {
          continue;
        }
        if (
          header.messageId &&
          header.fromAddresses.length === 1 &&
          header.fromAddresses[0] === sender &&
          header.subject.normalize() === original.subject.normalize() &&
          Math.floor(header.date.getTime() / 60_000) === minute
        ) {
          hits.set(header.messageId, header);
        }
      }
      return [];
    },
    () => Promise.resolve(),
  );
  return hits.size === 1 ? hits.values().next().value : undefined;
}
