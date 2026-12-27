/**
 * Whose incognito chats this page may show.
 *
 * An incognito chat made while signed in belongs to that account: after
 * sign-out it is hidden in this browser until the account signs in again.
 * The signup flow assigns the guest's existing chats to the account it just
 * created. The storage layer (./storage) uses this identity for every read.
 */

import type { JwtPayloadType } from "next-vibe/identity/auth/types";

/** Undefined until a caller said who is using the page. */
let accountId: string | null | undefined;

function accountOf(user: JwtPayloadType): string | null {
  return user.isPublic ? null : user.id;
}

/** The chat page's identity. Set on every render, so a sign-out applies. */
export function setIncognitoAccount(user: JwtPayloadType): void {
  if (typeof window !== "undefined") {
    accountId = accountOf(user);
  }
}

/**
 * The caller of a browser-side route, for screens outside the chat page. It
 * never replaces a known identity: a late request of a signed-out widget
 * still names the old account.
 */
export function initIncognitoAccount(user: JwtPayloadType): void {
  if (accountId === undefined) {
    setIncognitoAccount(user);
  }
}

/** The signed-in account, or null for a guest and while unknown. */
export function incognitoAccount(): string | null {
  return accountId ?? null;
}
