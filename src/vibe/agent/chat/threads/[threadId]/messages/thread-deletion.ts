/**
 * Why a message request named a thread this server does not hold.
 *
 * A 404 alone cannot tell "deleted" from "not persisted yet" (a brand-new
 * thread the stream has not written). The delete transaction records a local
 * tombstone, so a thread with one is gone for good: the response carries
 * `gone: true` and the client leaves the thread instead of waiting for it.
 */

import "server-only";

import { createHash } from "node:crypto";

import { eq } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import { deletedThreadNamespaces } from "../../../storage/storage-purge/db";

export interface ThreadDeletionEvidence {
  threadDeletion:
    | "deleted-on-this-instance"
    | "no-local-tombstone"
    | "lookup-failed";
  deletionAgeMs: number | null;
  threadTargetTag?: string;
}

/** Tombstone lookup. A failed lookup is reported, never turned into `gone`. */
export async function lookupThreadDeletion(
  threadId: string,
): Promise<ThreadDeletionEvidence> {
  const checkedAt = Date.now();
  const tombstones = await db
    .select({ deletedAt: deletedThreadNamespaces.deletedAt })
    .from(deletedThreadNamespaces)
    .where(eq(deletedThreadNamespaces.threadId, threadId))
    .limit(1)
    .catch(() => null);
  const deletedAt = tombstones?.[0]?.deletedAt;
  return {
    threadDeletion:
      tombstones === null
        ? "lookup-failed"
        : deletedAt
          ? "deleted-on-this-instance"
          : "no-local-tombstone",
    // Match unexplained missing-thread reads with send receipts.
    ...(!deletedAt && {
      threadTargetTag: createHash("sha256")
        .update(threadId.toLowerCase())
        .digest("hex")
        .slice(0, 16),
    }),
    deletionAgeMs: deletedAt
      ? Math.max(0, checkedAt - deletedAt.getTime())
      : null,
  };
}

/** The wire flag for a thread this instance deleted, else undefined. */
export function threadGoneFlag(
  evidence: ThreadDeletionEvidence,
): true | undefined {
  return evidence.threadDeletion === "deleted-on-this-instance"
    ? true
    : undefined;
}

/**
 * A signed-in user asked for a private thread this instance deleted. Private
 * threads are owner-only, so the requester deleted it themselves: a stale tab
 * (resumed phone tab, second window) still showing it. That is an expected
 * outcome, not a client bug. Guests, other root folders, threads without a
 * tombstone and failed lookups stay warnings.
 */
export function isOwnDeletedPrivateThread(
  evidence: ThreadDeletionEvidence,
  user: JwtPayloadType,
  requestedRootFolder: DefaultFolderId | null | undefined,
): boolean {
  return (
    evidence.threadDeletion === "deleted-on-this-instance" &&
    !user.isPublic &&
    requestedRootFolder === DefaultFolderId.PRIVATE
  );
}

/**
 * The root folder of the same-origin chat page that sent this request, when
 * that page shows the requested thread (`/<locale>/threads/<root>/<id>`).
 * For endpoints whose input names no root folder (thread votes), so the
 * owner-only private rule above can still apply. Anything else is null.
 */
export function refererThreadRootFolder(
  referer: string | null | undefined,
  threadId: string,
): DefaultFolderId | null {
  const referrer = URL.parse(referer ?? "");
  if (
    referrer === null ||
    referrer.origin !== URL.parse(coreEnv.NEXT_PUBLIC_APP_URL)?.origin
  ) {
    return null;
  }
  const match = referrer.pathname.match(
    /^\/(?:[a-z]{2}-(?:[A-Z]{2}|GLOBAL)\/)?threads\/([^/]+)\/([0-9a-f-]{36})\/?$/i,
  );
  if (!match || match[2]?.toLowerCase() !== threadId.toLowerCase()) {
    return null;
  }
  const root = match[1];
  return root !== undefined && isDefaultFolderId(root) ? root : null;
}

const defaultFolderIds: ReadonlySet<string> = new Set<string>(
  Object.values(DefaultFolderId),
);

function isDefaultFolderId(value: string): value is DefaultFolderId {
  return defaultFolderIds.has(value);
}
