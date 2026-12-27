import "server-only";

import { and, eq, gt, ne, or } from "drizzle-orm";

import { db } from "../../database";
import type { Session } from "./db";
import { sessions } from "./db";
import { SESSION_IDLE_MS, SESSION_TOUCH_INTERVAL_MS } from "./idle";

export function liveSessionCondition(now: Date): ReturnType<typeof and> {
  return and(
    gt(sessions.expiresAt, now),
    or(
      ne(sessions.kind, "interactive"),
      gt(sessions.lastUsedAt, new Date(now.getTime() - SESSION_IDLE_MS)),
    ),
  );
}

export type SessionActivityState = "valid" | "invalid" | "idle";

function interactiveState(
  session: Pick<Session, "kind" | "lastUsedAt">,
  now: Date,
): SessionActivityState {
  if (session.kind !== "interactive") {
    return "valid";
  }
  if (!session.lastUsedAt) {
    return "invalid";
  }
  return now.getTime() - session.lastUsedAt.getTime() >= SESSION_IDLE_MS
    ? "idle"
    : "valid";
}

/**
 * Read hot sessions without locking. For a touch or an idle decision, lock
 * and recheck the same row so a concurrent use or revocation is respected.
 */
export async function checkSessionActivity(
  session: Pick<Session, "id" | "kind" | "lastUsedAt">,
  touch: boolean,
): Promise<SessionActivityState> {
  if (session.kind !== "interactive") {
    return "valid";
  }

  const now = new Date();
  const state = interactiveState(session, now);
  if (!session.lastUsedAt) {
    return state;
  }
  if (
    state === "valid" &&
    (!touch ||
      now.getTime() - session.lastUsedAt.getTime() < SESSION_TOUCH_INTERVAL_MS)
  ) {
    return state;
  }

  const checked = await db.transaction<{
    state: SessionActivityState;
    lastUsedAt: Date | null;
  }>(async (tx) => {
    const [locked] = await tx
      .select({
        kind: sessions.kind,
        lastUsedAt: sessions.lastUsedAt,
        expiresAt: sessions.expiresAt,
      })
      .from(sessions)
      .where(eq(sessions.id, session.id))
      .for("update");
    const checkedAt = new Date();
    if (!locked || locked.expiresAt <= checkedAt) {
      return { state: "invalid", lastUsedAt: null };
    }
    const lockedState = interactiveState(locked, checkedAt);
    if (
      lockedState === "valid" &&
      touch &&
      locked.lastUsedAt &&
      checkedAt.getTime() - locked.lastUsedAt.getTime() >=
        SESSION_TOUCH_INTERVAL_MS
    ) {
      await tx
        .update(sessions)
        .set({ lastUsedAt: checkedAt })
        .where(eq(sessions.id, session.id));
      return { state: lockedState, lastUsedAt: checkedAt };
    }
    return { state: lockedState, lastUsedAt: locked.lastUsedAt };
  });
  // WebSocket subscribers keep this snapshot between operations.
  session.lastUsedAt = checked.lastUsedAt;
  return checked.state;
}

/** Read-only credential check for a document redirect, before rendering. */
export async function hasIdleSessionToken(token: string): Promise<boolean> {
  const [session] = await db
    .select({
      id: sessions.id,
      kind: sessions.kind,
      lastUsedAt: sessions.lastUsedAt,
    })
    .from(sessions)
    .where(and(eq(sessions.token, token), eq(sessions.kind, "interactive")));
  return session
    ? (await checkSessionActivity(session, false)) === "idle"
    : false;
}
