import "server-only";

import { createHmac } from "node:crypto";

import { eq, or, type SQL } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { identityEnv } from "next-vibe/identity/env";

export const deletedAccountReferencePattern = /^[0-9a-f]{64}$/i;

export function deletedAccountReference(userId: string): string {
  return createHmac("sha256", identityEnv.JWT_SECRET_KEY)
    .update(`next-vibe:deleted-account:v1:${userId.toLowerCase()}`)
    .digest("hex");
}

/** Rows of an account, also after its deletion moved them from its id to the reference. */
export function ownedByAccount(
  table: { userId: AnyPgColumn; deletedUserRef: AnyPgColumn },
  userId: string,
): SQL | undefined {
  return or(
    eq(table.userId, userId),
    eq(table.deletedUserRef, deletedAccountReference(userId)),
  );
}
