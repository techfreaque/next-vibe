/**
 * One access rule for the files of a chat kept in the browser: whoever holds
 * the chat may open its media.
 *
 * The proof is the chat pass, an HMAC over the chat id and the guest id its
 * files are stored under. It is handed out only for files the caller may
 * already open, and the browser stores it with the chat's text. A new guest id
 * in the same browser presents it and is recorded as a viewer of that chat
 * (./db), so the file route, signed links, the AI history and every tool give
 * the same answer. A chat link, a file link or a guest id alone is no proof.
 */

import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

import { and, eq, inArray, isNotNull, isNull } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { identityEnv } from "next-vibe/identity/env";
import { userLeadLinks } from "next-vibe/identity/lead/db";

import { storedFileOwners } from "../owner-index/db";
import { MAX_CHAT_PASSES } from "./constants";
import { incognitoChatViewers } from "./db";

const PASS_PURPOSE = "incognito-chat-pass:v1:";
const VIEWER_PURPOSE = "incognito-chat-viewer:v1:";
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function keyedHash(purpose: string, ids: readonly string[]): string {
  return createHmac("sha256", identityEnv.JWT_SECRET_KEY)
    .update(`${purpose}${ids.join(":").toLowerCase()}`)
    .digest("hex");
}

/** Pass for the files `ownerLeadId` stored in this chat. */
export function chatPass(threadId: string, ownerLeadId: string): string {
  return keyedHash(PASS_PURPOSE, [threadId, ownerLeadId]);
}

/** What ./db stores of a viewer: checkable for a known one, never listable. */
function viewerKey(
  threadId: string,
  ownerLeadId: string,
  viewerLeadId: string,
): string {
  return keyedHash(VIEWER_PURPOSE, [threadId, ownerLeadId, viewerLeadId]);
}

function passOpens(
  pass: string,
  threadId: string,
  ownerLeadId: string,
): boolean {
  const given = Buffer.from(pass, "utf8");
  const expected = Buffer.from(chatPass(threadId, ownerLeadId), "utf8");
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export interface HeldIncognitoChat {
  threadId: string;
  /** Passes the browser kept with the chat. */
  passes: readonly string[];
}

export interface OpenIncognitoChatOptions {
  /**
   * A guest id the browser had before, NOT proven. It only counts as this
   * chat's pass for the files stored under that id: naming the chat's random
   * id next to it is the evidence. It never makes the caller an owner.
   */
  previousLeadId?: string;
}

interface GuestFiles {
  threadId: string;
  leadId: string;
}

/**
 * Open browser-kept chats for the caller: files whose owner one of a chat's
 * `passes` names become readable. Returns per chat the passes of every guest
 * id whose files in it the caller may open, for the browser to keep with the
 * chat. The caller's own is always included: it covers media added later, and
 * opens nothing the caller did not store.
 *
 * The number of queries does not depend on the number of chats, and storage
 * is not touched: the owner index holds a row for every guest file.
 */
export async function openIncognitoChats(
  chats: readonly HeldIncognitoChat[],
  user: JwtPayloadType,
  { previousLeadId }: OpenIncognitoChatOptions = {},
): Promise<Array<{ threadId: string; passes: string[] }>> {
  const viewerLeadId = user.leadId;
  if (!viewerLeadId || !UUID_RE.test(viewerLeadId)) {
    return [];
  }
  const held = new Map(
    chats
      .filter(({ threadId }) => UUID_RE.test(threadId))
      .map(({ threadId, passes }) => [threadId.toLowerCase(), passes]),
  );
  if (held.size === 0) {
    return [];
  }
  const files = (
    await db
      .selectDistinct({
        threadId: storedFileOwners.threadId,
        leadId: storedFileOwners.leadId,
      })
      .from(storedFileOwners)
      .where(
        and(
          inArray(storedFileOwners.threadId, [...held.keys()]),
          isNull(storedFileOwners.userId),
          isNotNull(storedFileOwners.leadId),
        ),
      )
  ).flatMap(({ threadId, leadId }) =>
    leadId && leadId !== viewerLeadId && UUID_RE.test(leadId)
      ? [{ threadId, leadId }]
      : [],
  );
  const presented = files.filter(
    ({ threadId, leadId }) =>
      leadId === previousLeadId ||
      held.get(threadId)?.some((pass) => passOpens(pass, threadId, leadId)),
  );
  if (presented.length > 0) {
    await db
      .insert(incognitoChatViewers)
      .values(
        presented.map(({ threadId, leadId }) => ({
          threadId,
          viewerKey: viewerKey(threadId, leadId, viewerLeadId),
        })),
      )
      .onConflictDoNothing();
  }
  const open = new Set([
    ...presented,
    ...(await openGuestFiles(
      files.filter((file) => !presented.includes(file)),
      user,
    )),
  ]);
  const issued = new Map<string, string[]>();
  for (const file of files) {
    if (open.has(file)) {
      const passes = issued.get(file.threadId) ?? [];
      passes.push(chatPass(file.threadId, file.leadId));
      issued.set(file.threadId, passes);
    }
  }
  return [...held.keys()].map((threadId) => ({
    threadId,
    passes: [
      ...(issued.get(threadId) ?? []),
      chatPass(threadId, viewerLeadId),
    ].slice(-MAX_CHAT_PASSES),
  }));
}

/** `openIncognitoChats` for one chat. */
export async function openIncognitoChat(
  threadId: string,
  passes: readonly string[],
  user: JwtPayloadType,
  options?: OpenIncognitoChatOptions,
): Promise<string[]> {
  const [opened] = await openIncognitoChats(
    [{ threadId, passes }],
    user,
    options,
  );
  return opened?.passes ?? [];
}

/**
 * The guest or incognito files another guest id stored that `user` may open:
 * that guest id is linked to the caller's account, or the caller (or a guest
 * id linked to the account) presented the chat's pass.
 */
async function openGuestFiles<T extends GuestFiles>(
  files: readonly T[],
  user: JwtPayloadType,
): Promise<T[]> {
  if (files.length === 0) {
    return [];
  }
  const accountId = !user.isPublic && UUID_RE.test(user.id) ? user.id : null;
  const linked = new Set(
    accountId
      ? (
          await db
            .select({ leadId: userLeadLinks.leadId })
            .from(userLeadLinks)
            .where(
              and(
                eq(userLeadLinks.userId, accountId),
                inArray(userLeadLinks.leadId, [
                  ...new Set(files.map((file) => file.leadId)),
                ]),
              ),
            )
        ).map((link) => link.leadId)
      : [],
  );
  const isLinked = (file: T): boolean => linked.has(file.leadId.toLowerCase());
  const others = files.filter(
    (file) => !isLinked(file) && UUID_RE.test(file.threadId),
  );
  const known = new Set(
    others.length > 0
      ? (
          await db
            .select({ viewerKey: incognitoChatViewers.viewerKey })
            .from(incognitoChatViewers)
            .where(
              inArray(incognitoChatViewers.threadId, [
                ...new Set(others.map((file) => file.threadId.toLowerCase())),
              ]),
            )
        ).map((row) => row.viewerKey)
      : [],
  );
  if (known.size === 0) {
    return files.filter(isLinked);
  }
  const viewers = accountId
    ? (
        await db
          .select({ leadId: userLeadLinks.leadId })
          .from(userLeadLinks)
          .where(eq(userLeadLinks.userId, accountId))
      ).map((link) => link.leadId)
    : [];
  if (user.leadId && UUID_RE.test(user.leadId)) {
    viewers.push(user.leadId);
  }
  return files.filter(
    (file) =>
      isLinked(file) ||
      viewers.some((viewer) =>
        known.has(viewerKey(file.threadId, file.leadId, viewer)),
      ),
  );
}

/** May `user` open a guest or incognito file another guest id stored? */
export async function mayOpenGuestFile(
  file: { threadId: string; leadId?: string },
  user: JwtPayloadType,
): Promise<boolean> {
  const { leadId, threadId } = file;
  if (!leadId || !UUID_RE.test(leadId)) {
    return false;
  }
  return (await openGuestFiles([{ threadId, leadId }], user)).length > 0;
}
