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

import { and, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { identityEnv } from "next-vibe/identity/env";
import { userLeadLinks } from "next-vibe/identity/lead/db";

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

/**
 * Open a browser-kept chat for the caller: files whose owner one of `passes`
 * names become readable. Returns the passes of every guest id whose files in
 * this chat the caller may open, for the browser to keep with the chat. The
 * caller's own is always included: it covers media added later, and opens
 * nothing the caller did not store.
 */
export async function openIncognitoChat(
  threadId: string,
  passes: readonly string[],
  user: JwtPayloadType,
): Promise<string[]> {
  const viewerLeadId = user.leadId;
  if (!UUID_RE.test(threadId) || !viewerLeadId || !UUID_RE.test(viewerLeadId)) {
    return [];
  }
  // Lazy import: adapters <- index <- url-utils <- this module is a cycle.
  const { getStorageAdapter } = await import("../index");
  const files = await getStorageAdapter().listFilesByThread(threadId, {
    strict: true,
  });
  const owners = new Set<string>();
  for (const { leadId, uploadedBy } of files) {
    if (
      leadId &&
      !uploadedBy &&
      leadId !== viewerLeadId &&
      UUID_RE.test(leadId)
    ) {
      owners.add(leadId);
    }
  }
  const presented = [...owners].filter((ownerLeadId) =>
    passes.some((pass) => passOpens(pass, threadId, ownerLeadId)),
  );
  if (presented.length > 0) {
    await db
      .insert(incognitoChatViewers)
      .values(
        presented.map((ownerLeadId) => ({
          threadId: threadId.toLowerCase(),
          viewerKey: viewerKey(threadId, ownerLeadId, viewerLeadId),
        })),
      )
      .onConflictDoNothing();
  }
  const issued: string[] = [];
  for (const leadId of owners) {
    if (
      presented.includes(leadId) ||
      (await mayOpenGuestFile({ threadId, leadId }, user))
    ) {
      issued.push(chatPass(threadId, leadId));
    }
  }
  return [...issued, chatPass(threadId, viewerLeadId)].slice(-MAX_CHAT_PASSES);
}

/**
 * May `user` open a guest or incognito file another guest id stored? Yes when
 * that guest id is linked to the caller's account, or when the caller (or a
 * guest id linked to the account) presented the chat's pass.
 */
export async function mayOpenGuestFile(
  file: { threadId: string; leadId?: string },
  user: JwtPayloadType,
): Promise<boolean> {
  const { leadId, threadId } = file;
  if (!leadId || !UUID_RE.test(leadId)) {
    return false;
  }
  const accountId = !user.isPublic && UUID_RE.test(user.id) ? user.id : null;
  if (accountId) {
    const [link] = await db
      .select({ leadId: userLeadLinks.leadId })
      .from(userLeadLinks)
      .where(
        and(
          eq(userLeadLinks.userId, accountId),
          eq(userLeadLinks.leadId, leadId),
        ),
      )
      .limit(1);
    if (link) {
      return true;
    }
  }
  if (!UUID_RE.test(threadId)) {
    return false;
  }
  const rows = await db
    .select({ viewerKey: incognitoChatViewers.viewerKey })
    .from(incognitoChatViewers)
    .where(eq(incognitoChatViewers.threadId, threadId.toLowerCase()));
  if (rows.length === 0) {
    return false;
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
  const known = new Set(rows.map((row) => row.viewerKey));
  return viewers.some((viewer) =>
    known.has(viewerKey(threadId, leadId, viewer)),
  );
}
