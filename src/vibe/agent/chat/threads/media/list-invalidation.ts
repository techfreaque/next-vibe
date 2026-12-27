import "server-only";

import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { publishCollectionChange } from "next-vibe/realtime/core/account-collection-publisher";
import {
  buildUserWsChannel,
  buildWsChannel,
} from "next-vibe/realtime/core/channel";
import type { CollectionSubscription } from "next-vibe/realtime/core/collection-subscription";

import { chatThreads } from "../../db";
import { messagesUseResourceChannel } from "../[threadId]/messages/constants";
import messagesDefinition from "../[threadId]/messages/definition";

type ThreadIdentity = Pick<
  typeof chatThreads.$inferSelect,
  "id" | "rootFolderId" | "userId" | "leadId"
>;

/** Reuse the per-thread channel and its existing server access resolver. */
export function threadMediaSubscription(
  thread: ThreadIdentity,
  logger: EndpointLogger,
  viewerId?: string,
): CollectionSubscription | undefined {
  const { rootFolderId, id: threadId } = thread;
  if (rootFolderId === DefaultFolderId.INCOGNITO) {
    return undefined;
  }
  const endpoint = messagesDefinition.GET;
  const urlPathParams = { threadId };
  const requestData = { rootFolderId };
  const ownerId = thread.userId ?? thread.leadId;
  const channel = messagesUseResourceChannel(rootFolderId)
    ? buildWsChannel(endpoint, urlPathParams, requestData, logger)
    : ownerId && (viewerId === undefined || viewerId === ownerId)
      ? buildUserWsChannel(
          endpoint,
          ownerId,
          urlPathParams,
          requestData,
          logger,
        )
      : undefined;
  return channel
    ? {
        channel,
        descriptor: {
          endpointPath: endpoint.path,
          method: endpoint.method,
          urlPathParams,
          requestData,
        },
      }
    : undefined;
}

export function publishThreadMediaChange(
  thread: ThreadIdentity,
  logger: EndpointLogger,
): void {
  const subscription = threadMediaSubscription(thread, logger);
  if (subscription) {
    publishCollectionChange(subscription.channel, logger);
  }
}

export async function publishMediaChangeByThread(
  threadId: string,
  logger: EndpointLogger,
): Promise<void> {
  try {
    const [thread] = await db
      .select({
        id: chatThreads.id,
        rootFolderId: chatThreads.rootFolderId,
        userId: chatThreads.userId,
        leadId: chatThreads.leadId,
      })
      .from(chatThreads)
      .where(eq(chatThreads.id, threadId))
      .limit(1);
    if (thread) {
      publishThreadMediaChange(thread, logger);
    }
  } catch (error) {
    logger.error(
      "Failed to publish a thread media collection change",
      parseError(error),
      {
        threadId,
      },
    );
  }
}
