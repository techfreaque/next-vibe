import { and, eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import { defaultLocale } from "../../core/i18n/core/config";
import { db } from "../../database";
import { Platform } from "../../platforms/platforms";
import {
  createTestUser,
  deleteTestUser,
} from "../../tooling/testing/testing-suite/test-users";
import {
  checkSessionActivity,
  hasIdleSessionToken,
  liveSessionCondition,
} from "./activity";
import { sessions, type Session } from "./db";
import { SESSION_IDLE_MS } from "./idle";
import { loginSessionKind } from "./issuance";
import { SessionRepository } from "./repository";

describe("session inactivity", () => {
  it("only starts the clock for identified interactive sign-ins", () => {
    expect(loginSessionKind(Platform.CLI, undefined)).toBe("interactive");
    expect(
      loginSessionKind(
        Platform.NEXT_API,
        new Headers({ "sec-fetch-site": "same-origin" }),
      ),
    ).toBe("interactive");
    expect(
      loginSessionKind(
        Platform.NEXT_API,
        new Headers({ "x-vibe-client-platform": "react-native" }),
      ),
    ).toBe("interactive");
    expect(loginSessionKind(Platform.NEXT_API, new Headers(), true)).toBe(
      "peer",
    );
    expect(loginSessionKind(Platform.NEXT_API, new Headers())).toBe("legacy");
  });

  it("renews live sessions concurrently and refuses idle or revoked sessions", async () => {
    const created = await createTestUser(
      `idle-session-${crypto.randomUUID()}@example-test.invalid`,
    );
    expect(created.success).toBe(true);
    if (!created.success || created.data.user.isPublic) {
      return;
    }
    const userId = created.data.user.id;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + SESSION_IDLE_MS);
    const issue = async (
      kind: Session["kind"],
      createdAt: Date,
    ): Promise<Session | null> => {
      const session = await SessionRepository.create(
        { userId, token: crypto.randomUUID(), kind, createdAt, expiresAt },
        defaultLocale,
      );
      expect(session.success).toBe(true);
      return session.success ? session.data : null;
    };
    try {
      const nearDeadline = await issue(
        "interactive",
        new Date(now.getTime() - SESSION_IDLE_MS + 60 * 60 * 1000),
      );
      const idleSince = new Date(now.getTime() - SESSION_IDLE_MS - 1000);
      const idle = await issue("interactive", idleSince);
      if (!nearDeadline || !idle) {
        return;
      }

      expect(await checkSessionActivity({ ...nearDeadline }, false)).toBe(
        "valid",
      );
      const [observed] = await db.select().from(sessions).where(
        eq(sessions.id, nearDeadline.id),
      );
      expect(observed.lastUsedAt).toEqual(nearDeadline.lastUsedAt);

      expect(
        await Promise.all(
          Array.from({ length: 4 }, () =>
            checkSessionActivity({ ...nearDeadline }, true),
          ),
        ),
      ).toEqual(["valid", "valid", "valid", "valid"]);
      const [renewed] = await db.select().from(sessions).where(
        eq(sessions.id, nearDeadline.id),
      );
      expect(renewed.lastUsedAt?.getTime()).toBeGreaterThanOrEqual(now.getTime());
      expect(await hasIdleSessionToken(idle.token)).toBe(true);
      expect(await checkSessionActivity(idle, true)).toBe("idle");
      const [rejected] = await db.select().from(sessions).where(eq(sessions.id, idle.id));
      expect(rejected.lastUsedAt).toEqual(idleSince);

      for (const kind of ["legacy", "peer", "api"] as const) {
        const durable = await issue(kind, idleSince);
        if (durable) {
          expect(durable.lastUsedAt).toBeNull();
          expect(await checkSessionActivity(durable, true)).toBe("valid");
        }
      }
      const live = await db.select({ id: sessions.id }).from(sessions).where(
        and(eq(sessions.userId, userId), liveSessionCondition(now)),
      );
      expect(live.some(({ id }) => id === idle.id)).toBe(false);
      expect(live.some(({ id }) => id === renewed.id)).toBe(true);

      await db.delete(sessions).where(eq(sessions.id, nearDeadline.id));
      expect(await checkSessionActivity(nearDeadline, true)).toBe("invalid");
    } finally {
      await deleteTestUser(userId);
    }
  }, 120_000);
});
