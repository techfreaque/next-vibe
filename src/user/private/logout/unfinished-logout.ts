/**
 * A web logout whose page closed before the server answered. The session
 * cookie lives until the server clears it, so without this the next page still
 * shows the person signed in who just logged out (prod alnFnL96Uy0GKg56: the
 * page left 0.3 s after the tap). The native app keeps its own revoke
 * (pending-revoke.ts).
 */

import { identityChangedInThisPage } from "next-vibe/identity/auth/tab-sync";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import {
  pageLifecycle,
  TEARDOWN_LEAD_MS,
} from "next-vibe/logger/page-lifecycle";
import type { EndpointLogger } from "next-vibe/logger/types";
import {
  getSessionItem,
  removeSessionItem,
  setSessionItem,
} from "next-vibe/ui/lib/storage";
import { z } from "zod";

const UNFINISHED_LOGOUT_KEY = "unfinished-logout";

const unfinishedLogoutSchema = z.object({
  userId: z.uuid(),
  leftAt: z.number(),
});

/**
 * If the page closes before `sent` succeeded, the next page finishes this
 * logout. A failure the closing page caused comes up to TEARDOWN_LEAD_MS
 * before its pagehide; a later one is the user's to retry (retry toast).
 */
export async function handLogoutToNextPage(
  userId: string,
  sent: Promise<{ success: boolean }>,
  logger: EndpointLogger,
): Promise<void> {
  const stop = pageLifecycle().onPageLifecycle("pagehide", (event) => {
    if (event.persisted !== true) {
      setSessionItem(
        UNFINISHED_LOGOUT_KEY,
        JSON.stringify({ userId, leftAt: event.at }),
        logger,
      );
    }
  });
  const { success } = await sent;
  if (success) {
    stop();
  } else {
    setTimeout(stop, TEARDOWN_LEAD_MS);
  }
}

/**
 * Whether this page has to finish the logout of the page before it. Only the
 * page whose own navigation closed that one: it started before the other had
 * left. A new sign-in, in this page or on a later one, is never undone.
 */
export function takeUnfinishedLogout(
  user: JwtPayloadType,
  logger: EndpointLogger,
  pageStartedAt: number = performance.timeOrigin,
): boolean {
  const stored = getSessionItem(UNFINISHED_LOGOUT_KEY, logger);
  if (stored === null) {
    return false;
  }
  removeSessionItem(UNFINISHED_LOGOUT_KEY, logger);
  try {
    const unfinished = unfinishedLogoutSchema.safeParse(JSON.parse(stored));
    return (
      unfinished.success &&
      !user.isPublic &&
      !identityChangedInThisPage() &&
      unfinished.data.userId === user.id &&
      pageStartedAt <= unfinished.data.leftAt + TEARDOWN_LEAD_MS
    );
  } catch {
    return false;
  }
}
