/**
 * A Stop that came before the run could hear it.
 *
 * A send takes its thread first and listens for a Stop a moment later. A Stop
 * in between marks the thread as aborting and finds no listener, and a Stop
 * sent before the thread exists finds nothing at all. The page used to send it
 * again once the send was answered, so a page that was closed in that second
 * left an answer running that the person had stopped, and paid for it
 * (2026-12-27: 1,943 and 12,813 tokens after a Stop).
 *
 * Both sides write first and read second. The Stop notes the message it stops
 * and then looks for a run; the run starts listening and then looks here. So
 * whichever comes second sees the other one, with or without the page.
 *
 * Only a Stop counts (owner rule, 2026-12-27): a person who leaves or closes
 * the page keeps the answer running. Incognito is the exception: the server
 * sends that Stop itself (realtime/server/incognito-departure). ABORTING is written by the cancel request
 * alone, for the run it read. IDLE and WAITING are not a Stop: a task that
 * parks, detaches or revives the thread writes them too.
 */

import "server-only";

import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import {
  messageStoppedAt,
  noteStoppedMessage,
} from "next-vibe/realtime/server/request-receipts";

import { chatThreads } from "../../../chat/db";
import { ThreadStreamingState } from "../../../chat/enum";
import type { StreamControlSource } from "../run-state/stream-control";

const ownerKey = (user: JwtPayloadType): string =>
  user.isPublic ? user.leadId : user.id;

/**
 * The person stopped the answer to this message, whether it runs yet or not.
 * Takes the run's id too, for a Stop that names only the thread.
 */
export function stopMessage(
  user: JwtPayloadType,
  messageOrRunId: string,
): Promise<void> {
  return noteStoppedMessage(ownerKey(user), messageOrRunId);
}

/** When the person stopped this turn, named by its message or its run. */
export async function turnStoppedAt(
  user: JwtPayloadType,
  messageOrRunIds: readonly (string | null | undefined)[],
): Promise<Date | null> {
  const times = await Promise.all(
    messageOrRunIds
      .filter((id) => id !== null && id !== undefined)
      .map((id) => messageStoppedAt(ownerKey(user), id)),
  );
  return times.reduce(
    (first, at) => (at && (!first || at < first) ? at : first),
    null,
  );
}

/** Call once the run listens. Answers what ended it before that, or null. */
export async function stoppedBeforeListening(params: {
  user: JwtPayloadType;
  messageId: string | null | undefined;
  /** The thread this run holds. Unset: its thread is stored nowhere here. */
  claim: { threadId: string; runId: string } | undefined;
}): Promise<StreamControlSource | null> {
  const { user, messageId, claim } = params;
  const [stoppedAt, [thread]] = await Promise.all([
    turnStoppedAt(user, [messageId, claim?.runId]),
    claim
      ? db
          .select({
            state: chatThreads.streamingState,
            runId: chatThreads.streamingRunId,
          })
          .from(chatThreads)
          .where(eq(chatThreads.id, claim.threadId))
      : [],
  ]);
  if (claim && thread?.runId !== claim.runId) {
    return "replacement";
  }
  return stoppedAt || thread?.state === ThreadStreamingState.ABORTING
    ? "cancel-request"
    : null;
}
