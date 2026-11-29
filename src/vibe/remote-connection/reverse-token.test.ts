/**
 * The reverse token a peer uses to call this instance back must pass the web
 * session check: it is minted in-process with a sessions row (no HTTP
 * self-login, which fails whenever NEXT_PUBLIC_APP_URL points elsewhere or
 * the peer's password differs from the local one).
 */

import "server-only";

import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";

import { resolveDevUser } from "../agent/ai-stream/testing/remote-setup";
import { defaultLocale } from "../core/i18n/core/config";
import { db } from "../database";
import { AuthRepository } from "../identity/auth/repository";
import { identityEnv } from "../identity/env";
import { sessions } from "../identity/session/db";
import { createEndpointLogger } from "../logger/server";
import { mintReverseSessionToken } from "./reverse-token";

const logger = createEndpointLogger(false, defaultLocale);
const minted: string[] = [];

afterAll(async () => {
  for (const token of minted) {
    await db.delete(sessions).where(eq(sessions.token, token));
  }
});

describe("mintReverseSessionToken", () => {
  it("returns a token that passes the session check for the local user", async () => {
    const user = await resolveDevUser(identityEnv.VIBE_ADMIN_USER_EMAIL);
    expect(user, "admin user missing: run vibe dev once").toBeTruthy();
    if (!user) {
      return;
    }
    const reverse = await mintReverseSessionToken(user, logger, defaultLocale);
    expect(reverse).not.toBeNull();
    if (!reverse) {
      return;
    }
    minted.push(reverse.token);
    expect(reverse.leadId).toBe(user.leadId);

    const [row] = await db
      .select({ userId: sessions.userId })
      .from(sessions)
      .where(eq(sessions.token, reverse.token));
    expect(row?.userId).toBe(user.id);

    const verified = await AuthRepository.verifyJwt(
      reverse.token,
      logger,
      defaultLocale,
    );
    expect(verified.success).toBe(true);
    const validated = await AuthRepository.validateSession(
      reverse.token,
      user.id,
      defaultLocale,
      logger,
    );
    expect(validated?.id).toBe(user.id);
  });
});
