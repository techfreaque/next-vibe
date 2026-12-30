/** Who may listen to a thread, and on which channel. */

import "server-only";

import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ChannelDecision,
  PUBLIC_RULES_CONSENT_REQUIRED_CHANNEL,
  SIGN_IN_REQUIRED_CHANNEL,
} from "next-vibe/core/route/handler-realtime";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatFolders, chatThreads } from "../../../../db";
import { ThreadModerationStatus } from "../../../../enum";
import {
  canViewThread,
  isForeignOwnerOnlyResource,
} from "../../../../permissions/permissions";
import { requirePublicFolderConsent } from "../../../../permissions/public-access";

/**
 * resolveChannel for the message stream (`threads/[threadId]/messages`). Loads
 * the thread and applies real per-thread visibility (canViewThread, with folder
 * inheritance), then maps to a channel kind: owner → their own user channel;
 * viewable PUBLIC/SHARED → the shared resource channel; else deny. Same
 * folder-trust the messages emitter uses to pick delivery, so subscribe and
 * emit land on the same channel.
 */
export async function resolveSubscriptionChannel(ctx: {
  user: JwtPayloadType;
  urlPathParams: { readonly threadId?: string };
  logger: EndpointLogger;
  locale: CountryLanguage;
}): Promise<ChannelDecision> {
  const rawThreadId = ctx.urlPathParams.threadId;
  if (!rawThreadId) {
    return { kind: "deny" };
  }

  // Clients may send a slug-prefixed ID (e.g. "title-words-{uuid}"). Extract
  // the trailing UUID so the DB lookup works regardless of the slug prefix.
  const UUID_SUFFIX =
    /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const threadId = rawThreadId.match(UUID_SUFFIX)?.[0];
  if (!threadId) {
    return { kind: "deny" };
  }

  const [thread] = await db
    .select()
    .from(chatThreads)
    .where(eq(chatThreads.id, threadId))
    .limit(1);
  if (!thread) {
    // Fresh/optimistic thread not yet persisted (client-minted id mid-stream),
    // or an incognito thread (never persisted): owner-private, events ride
    // the creator's own user channel. Guests have one too
    // (`user/{leadId}/…`, the emitter's identity for public users), so they
    // are admitted like a logged-in creator.
    const ownerId = ctx.user.isPublic ? ctx.user.leadId : ctx.user.id;
    return { kind: ownerId ? "user" : "deny" };
  }

  const publicAccess = await requirePublicFolderConsent(
    thread.rootFolderId,
    ctx.user,
    ctx.logger,
    ctx.locale,
    thread.userId,
  );
  if (!publicAccess.success) {
    return publicAccess.errorType.errorKey ===
      ErrorResponseTypes.PUBLIC_RULES_CONSENT_REQUIRED.errorKey
      ? PUBLIC_RULES_CONSENT_REQUIRED_CHANNEL
      : { kind: "deny" };
  }

  // Owner → their own channel.
  if (!ctx.user.isPublic && ctx.user.id && thread.userId === ctx.user.id) {
    return {
      kind: "user",
      ...(thread.rootFolderId === DefaultFolderId.PUBLIC && {
        publicFolderRestricted: true,
      }),
    };
  }

  const folder = thread.folderId
    ? await db
        .select()
        .from(chatFolders)
        .where(eq(chatFolders.id, thread.folderId))
        .limit(1)
        .then(([f]) => f ?? null)
    : null;

  // Non-owner: viewable shared/public thread → shared channel; else deny.
  const canView = await canViewThread(
    ctx.user,
    thread,
    folder,
    ctx.logger,
    ctx.locale,
    undefined,
    "subscribe-messages",
  );
  if (canView) {
    return {
      kind: "resource",
      ...((thread.rootFolderId === DefaultFolderId.PUBLIC ||
        thread.rootFolderId === DefaultFolderId.SHARED) && {
        publicFolderRestricted: true,
      }),
    };
  }
  // Let a stale signed-in tab refresh its identity. For automation threads,
  // only the creating browser's lead receives the recovery hint.
  if (
    ctx.user.isPublic &&
    thread.userId !== null &&
    (thread.rootFolderId === DefaultFolderId.PRIVATE ||
      (thread.leadId === ctx.user.leadId &&
        thread.moderationStatus === ThreadModerationStatus.VISIBLE &&
        isForeignOwnerOnlyResource(ctx.user, thread)))
  ) {
    return SIGN_IN_REQUIRED_CHANNEL;
  }
  return thread.rootFolderId === DefaultFolderId.PRIVATE &&
    thread.userId !== null
    ? { kind: "deny", denialPolicy: "private-thread-owner" }
    : { kind: "deny" };
}
