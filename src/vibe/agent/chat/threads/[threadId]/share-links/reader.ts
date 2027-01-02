import "server-only";

import { and, eq, or, type SQL, sql } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import type {
  JwtPayloadType,
  JwtPrivatePayloadType,
} from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { buildWsChannel } from "next-vibe/realtime/core/channel";

import {
  chatThreads,
  threadShareLinkReaders,
  threadShareLinks,
} from "../../../db";
import { ThreadModerationStatus } from "../../../enum";
import { closeReaderSubscriptions } from "../../../moderation/public-ban/revocation";
import messagesDefinitions from "../messages/definition";

/** A link that opens its chat right now. Needs a join of link and chat. */
export const shareLinkIsOpen = and(
  eq(threadShareLinks.active, true),
  eq(chatThreads.rootFolderId, DefaultFolderId.SHARED),
  eq(chatThreads.moderationStatus, ThreadModerationStatus.VISIBLE),
);

/** An account keeps what its own browser opened before the sign-in. */
function openedBy(user: JwtPayloadType): SQL | undefined {
  const asGuest = user.leadId
    ? eq(threadShareLinkReaders.leadId, user.leadId)
    : sql`false`;
  return user.isPublic
    ? and(asGuest, eq(threadShareLinks.requireAuth, false))
    : or(eq(threadShareLinkReaders.userId, user.id), asGuest);
}

/** Whether this person opened a link of exactly this chat that still works. */
export async function opensByShareLink(
  threadId: string,
  user: JwtPayloadType,
): Promise<boolean> {
  const [row] = await db
    .select({ id: threadShareLinkReaders.id })
    .from(threadShareLinkReaders)
    .innerJoin(
      threadShareLinks,
      eq(threadShareLinks.id, threadShareLinkReaders.shareLinkId),
    )
    .innerJoin(chatThreads, eq(chatThreads.id, threadShareLinks.threadId))
    .where(
      and(
        eq(threadShareLinks.threadId, threadId),
        shareLinkIsOpen,
        openedBy(user),
      ),
    )
    .limit(1);
  return row !== undefined;
}

export async function rememberShareLinkReader(
  shareLinkId: string,
  user: JwtPayloadType,
): Promise<void> {
  await db
    .insert(threadShareLinkReaders)
    .values(
      user.isPublic
        ? { shareLinkId, leadId: user.leadId }
        : { shareLinkId, userId: user.id },
    )
    .onConflictDoNothing();
}

/** A chat that leaves the shared folder comes back with a new address. */
export async function switchOffShareLinks(threadId: string): Promise<void> {
  await db
    .update(threadShareLinks)
    .set({ active: false, updatedAt: new Date() })
    .where(
      and(
        eq(threadShareLinks.threadId, threadId),
        eq(threadShareLinks.active, true),
      ),
    );
}

/** Open pages ask again whether they may listen to the chat. */
export function closeShareLinkSubscriptions(
  threadId: string,
  actor: JwtPrivatePayloadType,
  logger: EndpointLogger,
): void {
  closeReaderSubscriptions(
    buildWsChannel(
      messagesDefinitions.GET,
      { threadId },
      { rootFolderId: DefaultFolderId.SHARED },
      logger,
    ),
    actor,
    logger,
  );
}
