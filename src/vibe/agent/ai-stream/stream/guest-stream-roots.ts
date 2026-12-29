import { DefaultFolderId } from "../../../core/execution-context";

/**
 * Roots where a guest (no account) may start a model turn: incognito chats
 * and existing lead-owned Background threads. Everywhere else the stream
 * route refuses a guest (request-access.ts), so the UI must not offer the
 * turn (prod 2026-12-18 ictJh0s-P-iBNRYi: a guest edited a message in a
 * public thread and got a 403 bubble).
 */
export function guestMayStreamInRoot(
  rootFolderId: DefaultFolderId | null | undefined,
): boolean {
  return (
    rootFolderId === DefaultFolderId.INCOGNITO ||
    rootFolderId === DefaultFolderId.BACKGROUND
  );
}

/** Whether this caller may start a model turn in this root. */
export function mayStreamInRoot(
  user: { isPublic: boolean },
  rootFolderId: DefaultFolderId | null | undefined,
): boolean {
  return !user.isPublic || guestMayStreamInRoot(rootFolderId);
}
