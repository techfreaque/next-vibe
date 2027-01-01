/**
 * A small write whose page closed before the server answered, finished by the
 * page that closed it. Without this the action is silently undone: the next
 * page still shows the person signed in who just logged out (prod
 * alnFnL96Uy0GKg56), or a setting jumps back (prod eW8QIy93gxBz_2ga: the line
 * was dead for 18 s and the page left while the resend waited).
 *
 * Only for writes that set a state, so a repeat changes nothing. The native
 * app has no pages and sends the write as usual.
 */

import { platform } from "next-vibe/core/env-client";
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

import type { WidgetData } from "../../core/utils/json";
import type { UnsentWriteRetry } from "./unsent-write-retry";

const storageKey = (write: string): string => `unfinished-${write}`;

const leftWriteSchema = z.object({
  owner: z.string(),
  leftAt: z.number(),
  changes: z.record(z.string(), z.json()),
});

function readLeftWrite(
  write: string,
  logger: EndpointLogger,
): z.infer<typeof leftWriteSchema> | null {
  const stored = getSessionItem(storageKey(write), logger);
  if (stored === null) {
    return null;
  }
  try {
    return leftWriteSchema.safeParse(JSON.parse(stored)).data ?? null;
  } catch {
    return null;
  }
}

/**
 * Send a write under a name of its own; if the page closes before it succeeded, the next page finds
 * it (takeWriteOfLastPage). A failure the closing page caused comes up to
 * TEARDOWN_LEAD_MS before its pagehide; after a later one the person saw the
 * write fail, and it is theirs to repeat.
 */
export function sendOrLeaveToNextPage<TResult extends { success: boolean }>(
  write: string,
  owner: string,
  changes: Record<string, WidgetData>,
  logger: EndpointLogger,
  send: (retry: UnsentWriteRetry) => Promise<TResult>,
): Promise<TResult> {
  if (platform.isReactNative) {
    return send({ idempotent: true });
  }
  let left = false;
  // Listens before the request starts, so the request's own pagehide report
  // already knows that the write was left.
  const stop = pageLifecycle().onPageLifecycle("pagehide", (event) => {
    if (event.persisted === true) {
      return;
    }
    const earlier = readLeftWrite(write, logger);
    // Several writes of one page are left together, the later one wins.
    const sameLeave = earlier?.owner === owner && earlier.leftAt === event.at;
    setSessionItem(
      storageKey(write),
      JSON.stringify({
        owner,
        leftAt: event.at,
        changes: { ...(sameLeave && earlier.changes), ...changes },
      }),
      logger,
    );
    left = true;
  });
  const sent = send({ idempotent: true, leftToNextPage: () => left });
  void sent.then(
    ({ success }) => (success ? stop() : setTimeout(stop, TEARDOWN_LEAD_MS)),
    () => setTimeout(stop, TEARDOWN_LEAD_MS),
  );
  return sent;
}

/**
 * The write this page has to finish for the page before it, once. Only the
 * page whose own navigation closed that one: it started before the other had
 * left, so nothing newer can be overwritten. A new sign-in, in this page or
 * on a later one, is never undone.
 */
export function takeWriteOfLastPage(
  write: string,
  user: JwtPayloadType,
  logger: EndpointLogger,
  pageStartedAt: number = performance.timeOrigin,
): z.infer<typeof leftWriteSchema>["changes"] | null {
  if (platform.isReactNative) {
    return null;
  }
  const leftWrite = readLeftWrite(write, logger);
  removeSessionItem(storageKey(write), logger);
  return leftWrite !== null &&
    !user.isPublic &&
    !identityChangedInThisPage() &&
    leftWrite.owner === user.id &&
    pageStartedAt <= leftWrite.leftAt + TEARDOWN_LEAD_MS
    ? leftWrite.changes
    : null;
}
