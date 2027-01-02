import "server-only";

import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  type ChatFolder,
  chatFolders,
  type ChatThread,
  chatThreads,
} from "../../db";
import { canViewThread } from "../../permissions/permissions";
import { requirePublicFolderConsent } from "../../permissions/public-access";
import { opensByShareLink } from "./share-links/reader";

/**
 * How a person may read a chat. "member": by ownership or role, like
 * canViewThread. "link": they opened its share link, which shows this one
 * chat with its files and nothing around it. A road that does not ask here
 * stays closed for readers by link.
 */
export type ThreadReadAccess = "member" | "link" | null;

export async function threadFolder(
  thread: Pick<ChatThread, "folderId">,
): Promise<ChatFolder | null> {
  if (!thread.folderId) {
    return null;
  }
  const [folder] = await db
    .select()
    .from(chatFolders)
    .where(eq(chatFolders.id, thread.folderId))
    .limit(1);
  return folder ?? null;
}

export async function threadReadAccess(
  thread: ChatThread,
  user: JwtPayloadType,
  logger: EndpointLogger,
  locale: CountryLanguage,
  operation?: "list-messages" | "subscribe-messages",
  loadedFolder?: ChatFolder | null,
): Promise<ThreadReadAccess> {
  // Asked first: canViewThread logs its refusal.
  const byLink =
    thread.rootFolderId === DefaultFolderId.SHARED &&
    (user.isPublic || thread.userId !== user.id) &&
    (await opensByShareLink(thread.id, user)) &&
    (
      await requirePublicFolderConsent(
        thread.rootFolderId,
        user,
        logger,
        locale,
        thread.userId,
      )
    ).success;
  const member = await canViewThread(
    user,
    thread,
    loadedFolder === undefined ? await threadFolder(thread) : loadedFolder,
    logger,
    locale,
    undefined,
    byLink ? undefined : operation,
  );
  return member ? "member" : byLink ? "link" : null;
}

export async function canReadThread(
  thread: ChatThread,
  user: JwtPayloadType,
  logger: EndpointLogger,
  locale: CountryLanguage,
  operation?: "list-messages",
): Promise<boolean> {
  return (
    (await threadReadAccess(thread, user, logger, locale, operation)) !== null
  );
}

/**
 * The refusal of a shared chat says the same as a chat that does not exist, so
 * an old or guessed address gives nothing away. Only the browser that made the
 * chat keeps the refusal that leads to the sign-in.
 */
export function hidesThread(
  thread: Pick<ChatThread, "rootFolderId" | "leadId">,
  user: JwtPayloadType,
): boolean {
  return (
    thread.rootFolderId === DefaultFolderId.SHARED &&
    !(user.isPublic && thread.leadId === user.leadId)
  );
}

/** Whether a signed-in person only reads this chat, by share link. */
export async function onlyReadsByShareLink(
  threadId: string,
  user: JwtPayloadType,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<boolean> {
  if (!(await opensByShareLink(threadId, user))) {
    return false;
  }
  const [thread] = await db
    .select()
    .from(chatThreads)
    .where(eq(chatThreads.id, threadId))
    .limit(1);
  return (
    thread !== undefined &&
    (await threadReadAccess(thread, user, logger, locale)) === "link"
  );
}

/**
 * What a guest finds under the address of a shared chat: the chat they opened
 * by link, the sign-in (their own chat, signed out), or nothing.
 */
export async function guestViewOfSharedAddress(
  id: string,
  user: JwtPayloadType,
): Promise<"open" | "sign-in" | "missing"> {
  if (await opensByShareLink(id, user)) {
    return "open";
  }
  // The address can also name a folder.
  const [[thread], [folder]] = await Promise.all([
    db
      .select({ leadId: chatThreads.leadId })
      .from(chatThreads)
      .where(eq(chatThreads.id, id))
      .limit(1),
    db
      .select({ leadId: chatFolders.leadId })
      .from(chatFolders)
      .where(eq(chatFolders.id, id))
      .limit(1),
  ]);
  const madeBy = (thread ?? folder)?.leadId;
  return madeBy && madeBy === user.leadId ? "sign-in" : "missing";
}
