/**
 * Login lockout, password reset mails and sessions under concurrency:
 * - a burst of parallel wrong passwords cannot pass the lockout more often
 *   than its limit,
 * - parallel reset requests mail at most one link per cooldown,
 * - a password change ends every other session, a reset ends all of them.
 */

import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { sessions } from "next-vibe/identity/session/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { clearLoginAttempts } from "next-vibe/tooling/testing/testing-suite/login-attempts";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
  TEST_USER_PASSWORD,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { NextRequest } from "next-vibe/ui/lib/request";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { scopedTranslation as passwordScopedTranslation } from "../../private/me/password/i18n";
import { PasswordUpdateRepository } from "../../private/me/password/repository";
import { passwordResets } from "../reset-password/db";
import { scopedTranslation as resetScopedTranslation } from "../reset-password/i18n";
import { PasswordRepository } from "../reset-password/repository";
import loginEndpoints from "./definition";
import { scopedTranslation } from "./i18n";
import { LoginRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const TIMEOUT_MS = 120_000;
const NEW_PASSWORD = "Changed-Pass-456";

describe("login and session hardening", () => {
  let userId = "";
  let leadId = "";
  const email = `session-hardening-${String(Date.now())}@example-test.invalid`;

  beforeAll(async () => {
    const created = await createTestUser(email);
    expect(created.success, JSON.stringify(created)).toBe(true);
    if (created.success && !created.data.user.isPublic) {
      userId = created.data.user.id;
      leadId = created.data.user.leadId;
    }
  }, TIMEOUT_MS);

  afterAll(async () => {
    await clearLoginAttempts(email);
    if (userId) {
      await db.delete(passwordResets).where(eq(passwordResets.userId, userId));
      await deleteTestUser(userId);
    }
  });

  async function loginWith(
    password: string,
  ): Promise<Awaited<ReturnType<typeof LoginRepository.login>>> {
    const { t } = scopedTranslation.scopedT(defaultLocale);
    return await LoginRepository.login(
      { email, password, rememberMe: false },
      { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] },
      defaultLocale,
      undefined,
      logger,
      Platform.NEXT_API,
      t,
    );
  }

  it(
    "a parallel burst of wrong passwords is checked at most up to the lockout limit",
    async () => {
      const results = await Promise.all(
        Array.from({ length: 12 }, () => loginWith("wrong-password-123")),
      );
      const checked = results.filter(
        (result) =>
          !result.success &&
          result.errorType.errorKey !== ErrorResponseTypes.FORBIDDEN.errorKey,
      );
      expect(results.every((result) => !result.success)).toBe(true);
      expect(checked.length).toBeLessThanOrEqual(5);
      await clearLoginAttempts(email);
    },
    TIMEOUT_MS,
  );

  it(
    "parallel reset requests create one link per cooldown",
    async () => {
      const { t } = resetScopedTranslation.scopedT(defaultLocale);
      const results = await Promise.all(
        Array.from({ length: 5 }, () =>
          PasswordRepository.createResetToken(email, defaultLocale, logger, t),
        ),
      );
      expect(results.every((result) => result.success)).toBe(true);
      const issued = results.filter(
        (result) => result.success && result.data !== null,
      );
      expect(issued).toHaveLength(1);
    },
    TIMEOUT_MS,
  );

  it(
    "a password change ends other sessions and a reset ends all",
    async () => {
      const signIn = (): ReturnType<
        typeof sendTestRequest<typeof loginEndpoints.POST>
      > =>
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: loginEndpoints.POST,
          data: { email, password: TEST_USER_PASSWORD, rememberMe: false },
          user: { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] },
        });
      expect((await signIn()).success).toBe(true);
      expect((await signIn()).success).toBe(true);
      const before = await db
        .select({ token: sessions.token })
        .from(sessions)
        .where(eq(sessions.userId, userId));
      expect(before.length).toBeGreaterThanOrEqual(2);
      const current = before[0]?.token ?? "";

      const { t } = passwordScopedTranslation.scopedT(defaultLocale);
      const changed = await PasswordUpdateRepository.updatePassword(
        {
          isPublic: false,
          id: userId,
          leadId,
          roles: [UserPermissionRole.CUSTOMER],
        },
        {
          currentCredentials: { currentPassword: TEST_USER_PASSWORD },
          newCredentials: {
            newPassword: NEW_PASSWORD,
            confirmPassword: NEW_PASSWORD,
          },
        },
        defaultLocale,
        logger,
        t,
        new NextRequest("http://localhost/api/en-GLOBAL/user/me/password", {
          headers: { authorization: `Bearer ${current}` },
        }),
      );
      expect(changed.success, JSON.stringify(changed)).toBe(true);
      const afterChange = await db
        .select({ token: sessions.token })
        .from(sessions)
        .where(eq(sessions.userId, userId));
      expect(afterChange.map((row) => row.token)).toEqual([current]);

      const reset = await PasswordUpdateRepository.setPassword(
        userId,
        TEST_USER_PASSWORD,
        logger,
        t,
      );
      expect(reset.success).toBe(true);
      expect(
        await db.select().from(sessions).where(eq(sessions.userId, userId)),
      ).toHaveLength(0);
    },
    TIMEOUT_MS,
  );
});
