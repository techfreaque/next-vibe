/**
 * Login lockout, password reset mails and sessions under concurrency:
 * - a burst of parallel wrong passwords cannot pass the lockout more often
 *   than its limit,
 * - parallel reset requests mail at most one link per cooldown,
 * - a password change ends every other session, a reset ends all of them,
 * - a reset lifts the lock of its own account, and nothing else.
 */

import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { sessions } from "next-vibe/identity/session/db";
import { loginAttempts, users } from "next-vibe/identity/user/db";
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
    address?: string,
  ): Promise<Awaited<ReturnType<typeof LoginRepository.login>>> {
    const { t } = scopedTranslation.scopedT(defaultLocale);
    return await LoginRepository.login(
      { email, password, rememberMe: false },
      { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] },
      defaultLocale,
      address
        ? new NextRequest("http://localhost/api/en-GLOBAL/user/public/login", {
            method: "POST",
            headers: { "x-forwarded-for": address },
          })
        : undefined,
      logger,
      Platform.NEXT_API,
      t,
    );
  }

  /** The way a person resets: the mailed link, then the form. */
  async function resetTo(password: string): Promise<void> {
    const { t } = resetScopedTranslation.scopedT(defaultLocale);
    await db.delete(passwordResets).where(eq(passwordResets.userId, userId));
    const token = await PasswordRepository.createResetToken(
      email,
      defaultLocale,
      logger,
      t,
    );
    const confirmed = await PasswordRepository.confirmPasswordReset(
      (token.success && token.data) || "",
      email,
      password,
      password,
      defaultLocale,
      logger,
      t,
    );
    expect(confirmed.success, JSON.stringify(confirmed)).toBe(true);
  }

  const failedAttempts = (
    attemptEmail: string,
    ipAddress: string,
    isSecondFactor = false,
  ): (typeof loginAttempts.$inferInsert)[] =>
    Array.from({ length: 5 }, () => ({
      email: attemptEmail,
      ipAddress,
      isSecondFactor,
      createdAt: new Date(Date.now() - 5 * 60_000),
    }));

  const messageOf = (
    result: Awaited<ReturnType<typeof LoginRepository.login>>,
  ): string => (result.success ? "signed in" : result.message);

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

  it(
    "a reset lets the new password in at once, and five new wrong ones lock again",
    async () => {
      const { t } = scopedTranslation.scopedT(defaultLocale);
      const address = `2001:db8::${crypto.randomUUID().slice(0, 4)}`;
      for (let attempt = 0; attempt < 5; attempt += 1) {
        await loginWith("wrong-password-123", address);
      }
      expect(messageOf(await loginWith(TEST_USER_PASSWORD, address))).toBe(
        t("errors.account_locked", { minutes: 15 }),
      );

      await resetTo(NEW_PASSWORD);
      expect(messageOf(await loginWith(NEW_PASSWORD, address))).toBe(
        "signed in",
      );

      for (let attempt = 0; attempt < 5; attempt += 1) {
        await loginWith("wrong-password-123", address);
      }
      expect(messageOf(await loginWith(NEW_PASSWORD, address))).toBe(
        t("errors.account_locked", { minutes: 15 }),
      );
      await clearLoginAttempts(email);
    },
    TIMEOUT_MS,
  );

  it(
    "a reset keeps the limits for the network and for second factors, and the screen does not promise otherwise",
    async () => {
      const { t } = scopedTranslation.scopedT(defaultLocale);
      const address = `2001:db8::${crypto.randomUUID().slice(0, 4)}`;
      const other = `other-${email}`;
      const waitTenMinutes = t("errors.account_locked_wait", { minutes: 10 });
      try {
        await db.insert(loginAttempts).values(failedAttempts(other, address));
        await resetTo(NEW_PASSWORD);
        expect(messageOf(await loginWith(NEW_PASSWORD, address))).toBe(
          waitTenMinutes,
        );
        expect(
          messageOf(await loginWith(NEW_PASSWORD, "2001:db8::ffff:1")),
        ).toBe("signed in");

        await db
          .insert(loginAttempts)
          .values(failedAttempts(email, "2001:db8::ffff:2", true));
        await resetTo(TEST_USER_PASSWORD);
        expect(messageOf(await loginWith(TEST_USER_PASSWORD))).toBe(
          waitTenMinutes,
        );
      } finally {
        await clearLoginAttempts(other);
        await clearLoginAttempts(email);
      }
    },
    TIMEOUT_MS,
  );

  it(
    "wrong passwords from before the account existed do not lock it",
    async () => {
      await db
        .update(users)
        .set({ createdAt: new Date(), credentialsChangedAt: null })
        .where(eq(users.id, userId));
      await db
        .insert(loginAttempts)
        .values(failedAttempts(email, "2001:db8::ffff:3"));
      expect(messageOf(await loginWith(TEST_USER_PASSWORD))).toBe("signed in");
      await clearLoginAttempts(email);
    },
    TIMEOUT_MS,
  );
});
