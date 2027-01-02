import { expect, it, mock, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { createE2EFreeGuest } from "next-vibe/agent/ai-stream/testing/e2e-credit-user";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { hashPassword } from "next-vibe/identity/auth/password";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { loginAttempts, users } from "next-vibe/identity/user/db";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  hasReportedHttpRefusal,
  httpFailureSource,
  setHttpSecurityContext,
} from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { clearLoginAttempts } from "next-vibe/tooling/testing/testing-suite/login-attempts";
import { NextRequest } from "next-vibe/ui/lib/request";

import { pendingSignups } from "../signup/db";
import { scopedTranslation } from "./i18n";
import { LoginRepository } from "./repository";

it("counts audited credential-form refusals while preserving the response and resend warning", async () => {
  const guest = await createE2EFreeGuest("login-credential-refusal");
  const nonce = crypto.randomUUID();
  const accountEmail = `account-${nonce}@example.invalid`;
  const pendingEmail = `pending-${nonce}@example.invalid`;
  const missingEmail = `missing-${nonce}@example.invalid`;
  const logger = createEndpointLogger(false, defaultLocale);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const request = new NextRequest("https://example.test/api/en-US/user/public/login", {
    method: "POST",
    headers: { accept: "application/json", "sec-fetch-site": "same-origin" },
  });
  setHttpSecurityContext(logger, request.headers, undefined, request);

  const login = async (email: string, resendPending = false) =>
    LoginRepository.login(
      { email, password: "WrongFixturePassword123", rememberMe: false, resendPending },
      { isPublic: true, leadId: guest.leadId, roles: [UserPermissionRole.PUBLIC] },
      defaultLocale,
      request,
      logger,
      Platform.NEXT_API,
      t,
    );

  try {
    const storedHash = await hashPassword("CorrectFixturePassword123");
    await db.insert(users).values({
      email: accountEmail,
      password: storedHash,
      privateName: "Fixture",
      publicName: `fixture-${nonce}`,
      locale: defaultLocale,
      emailVerified: true,
    });
    await db.insert(pendingSignups).values({
      leadId: guest.leadId,
      email: pendingEmail,
      passwordHash: storedHash,
      privateName: "Fixture",
      publicName: "Fixture",
      subscribeToNewsletter: false,
      locale: defaultLocale,
      codeHash: "fixture-code",
      tokenHash: crypto.randomUUID(),
      expiresAt: new Date(Date.now() + 60_000),
      sentAt: new Date(),
      messageId: "accepted-fixture",
    });

    for (const { email, reason } of [
      { email: accountEmail, reason: "wrong_password" },
      { email: pendingEmail, reason: "pending_signup_password_mismatch" },
      { email: missingEmail, reason: "no_account" },
    ]) {
      const response = await login(email);
      expect(response.success).toBe(false);
      if (!response.success) {
        expect(response.errorType).toEqual(ErrorResponseTypes.UNAUTHORIZED);
        expect(response.message).toBe(t("errors.invalid_credentials"));
        expect(hasReportedHttpRefusal(response)).toBe(true);
      }
      expect(info).toHaveBeenCalledWith(OperationalOutcome.LOGIN_CREDENTIALS_REFUSED, { reason });
      const attempts = await db.select().from(loginAttempts).where(eq(loginAttempts.email, email));
      expect(attempts).toMatchObject([{ success: false, isBlocked: false }]);
    }
    expect(warn).not.toHaveBeenCalled();

    const resend = await login(pendingEmail, true);
    expect(resend.success).toBe(false);
    if (!resend.success) {
      expect(hasReportedHttpRefusal(resend)).toBe(true);
    }
    expect(warn).toHaveBeenCalledWith(
      "Login failed: invalid credentials",
      expect.objectContaining({ reason: "pending_signup_password_mismatch" }),
    );
    expect(info).toHaveBeenCalledTimes(3);
  } finally {
    mock.restore();
    await clearLoginAttempts(accountEmail);
    await clearLoginAttempts(pendingEmail);
    await clearLoginAttempts(missingEmail);
    await db.delete(pendingSignups).where(eq(pendingSignups.email, pendingEmail));
    await db.delete(users).where(eq(users.email, accountEmail));
    await guest.remove();
  }
});

it("counts audited browser login refusals for suspended accounts while warning on non-browser callers", async () => {
  const guest = await createE2EFreeGuest("login-suspended-refusal");
  const nonce = crypto.randomUUID();
  const bannedEmail = `banned-${nonce}@example.invalid`;
  const logger = createEndpointLogger(false, defaultLocale);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT(defaultLocale);

  const loginWithRequest = async (request: NextRequest) => {
    setHttpSecurityContext(logger, request.headers, undefined, request);
    return LoginRepository.login(
      {
        email: bannedEmail,
        password: "CorrectFixturePassword123",
        rememberMe: false,
      },
      {
        isPublic: true,
        leadId: guest.leadId,
        roles: [UserPermissionRole.PUBLIC],
      },
      defaultLocale,
      request,
      logger,
      Platform.NEXT_API,
      t,
    );
  };

  try {
    const storedHash = await hashPassword("CorrectFixturePassword123");
    await db.insert(users).values({
      email: bannedEmail,
      password: storedHash,
      privateName: "Fixture",
      publicName: `banned-${nonce}`,
      locale: defaultLocale,
      emailVerified: true,
      isBanned: true,
      isActive: true,
    });

    const browserRequest = new NextRequest(
      "https://example.test/api/en-US/user/public/login",
      {
        method: "POST",
        headers: { accept: "application/json", "sec-fetch-site": "same-origin" },
      },
    );
    const browserResponse = await loginWithRequest(browserRequest);
    expect(browserResponse.success).toBe(false);
    if (!browserResponse.success) {
      expect(browserResponse.errorType).toEqual(ErrorResponseTypes.FORBIDDEN);
      expect(browserResponse.message).toBe(t("errors.account_suspended"));
      expect(hasReportedHttpRefusal(browserResponse)).toBe(true);
    }
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.LOGIN_ACCOUNT_SUSPENDED_REFUSED,
      { isBanned: true, isActive: true },
    );
    expect(warn).not.toHaveBeenCalled();

    const scriptRequest = new NextRequest(
      "https://example.test/api/en-US/user/public/login",
      {
        method: "POST",
        headers: { accept: "*/*" },
      },
    );
    const scriptResponse = await loginWithRequest(scriptRequest);
    expect(scriptResponse.success).toBe(false);
    if (!scriptResponse.success) {
      expect(scriptResponse.errorType).toEqual(ErrorResponseTypes.FORBIDDEN);
      expect(hasReportedHttpRefusal(scriptResponse)).toBe(true);
    }
    expect(warn).toHaveBeenCalledWith(
      "Login refused: account suspended",
      expect.objectContaining({
        isBanned: true,
        isActive: true,
        platform: Platform.NEXT_API,
      }),
    );
    const attempts = await db
      .select()
      .from(loginAttempts)
      .where(eq(loginAttempts.email, bannedEmail));
    expect(attempts).toHaveLength(2);
  } finally {
    mock.restore();
    await clearLoginAttempts(bannedEmail);
    await db.delete(users).where(eq(users.email, bannedEmail));
    await guest.remove();
  }
});

it("counts a script posing as Chrome guessing credentials and keeps other callers' warning", async () => {
  const guest = await createE2EFreeGuest("login-scripted-refusal");
  const missingEmail = `scripted-${crypto.randomUUID()}@example.invalid`;
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const attempt = async (headers: Record<string, string>) => {
    const logger = createEndpointLogger(false, defaultLocale);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const request = new NextRequest("https://example.test/api/en-US/user/public/login", {
      method: "POST",
      headers,
    });
    setHttpSecurityContext(logger, request.headers, undefined, request);
    const response = await LoginRepository.login(
      { email: missingEmail, password: "WrongFixturePassword123", rememberMe: false },
      { isPublic: true, leadId: guest.leadId, roles: [UserPermissionRole.PUBLIC] },
      defaultLocale,
      request,
      logger,
      Platform.NEXT_API,
      t,
    );
    return { response, info, warn };
  };
  try {
    // Prod YEteEoiMTgsDB4BY / Jg50Z2CJQYIZoaQU: Chrome user agent, no fetch
    // metadata, origin, referer or page build header.
    const scripted = await attempt({
      "user-agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36",
    });
    expect(scripted.response.success).toBe(false);
    if (!scripted.response.success) {
      expect(scripted.response.message).toBe(t("errors.invalid_credentials"));
      expect(hasReportedHttpRefusal(scripted.response)).toBe(true);
    }
    expect(scripted.info).toHaveBeenCalledWith(
      OperationalOutcome.BROWSER_IMPERSONATING_SCRIPT_REJECTED,
      expect.objectContaining({ reason: "no_account" }),
    );
    expect(scripted.warn).not.toHaveBeenCalled();

    // The native app or an unknown client: no browser user agent claim. Its
    // user typed an unknown address; the audited refusal is counted with the
    // client evidence (prod g5SU1mWhalyytkN-).
    const other = await attempt({ "user-agent": "okhttp/4.12.0" });
    expect(other.response.success).toBe(false);
    if (!other.response.success) {
      expect(hasReportedHttpRefusal(other.response)).toBe(true);
    }
    expect(other.info).toHaveBeenCalledWith(
      OperationalOutcome.LOGIN_CREDENTIALS_REFUSED,
      expect.objectContaining({
        reason: "no_account",
        platform: Platform.NEXT_API,
        refusalDetail: expect.objectContaining({ auditRecorded: true }),
      }),
    );
    expect(other.warn).not.toHaveBeenCalled();
  } finally {
    mock.restore();
    await clearLoginAttempts(missingEmail);
    await guest.remove();
  }
});

it("counts a browser sign-in during the failed-attempt lockout and keeps other callers' warning", async () => {
  // Prod 2026-12-08 asGDx9: four wrong passwords from a phone, then three
  // tries while locked. The form shows errors.account_locked.
  const guest = await createE2EFreeGuest("login-locked-refusal");
  const nonce = crypto.randomUUID();
  const lockedEmail = `locked-${nonce}@example.invalid`;
  const lockAddress = `2001:db8:${nonce.slice(0,4)}:${nonce.slice(4,8)}::1`;
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const attempt = async (headers: Record<string, string>) => {
    const logger = createEndpointLogger(false, defaultLocale);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const request = new NextRequest("https://example.test/api/en-US/user/public/login", {
      method: "POST",
      headers,
    });
    setHttpSecurityContext(logger, request.headers, undefined, request);
    const response = await LoginRepository.login(
      { email: lockedEmail, password: "WrongFixturePassword123", rememberMe: false },
      { isPublic: true, leadId: guest.leadId, roles: [UserPermissionRole.PUBLIC] },
      defaultLocale,
      request,
      logger,
      Platform.NEXT_API,
      t,
    );
    return { response, info };
  };
  try {
    await db.insert(loginAttempts).values(
      Array.from({ length: 5 }, () => ({
        email: lockedEmail,
        ipAddress: lockAddress,
        success: false,
        isBlocked: false,
        failureCount: 1,
      })),
    );
    const browser = await attempt({
      accept: "application/json",
      "sec-fetch-site": "same-origin",
    });
    expect(browser.response.success).toBe(false);
    if (!browser.response.success) {
      expect(browser.response.errorType).toEqual(ErrorResponseTypes.FORBIDDEN);
      expect(browser.response.message).toBe(t("errors.account_locked", { minutes: 15 }));
      expect(hasReportedHttpRefusal(browser.response)).toBe(true);
    }
    expect(browser.info).toHaveBeenCalledWith(
      OperationalOutcome.LOGIN_ACCOUNT_LOCKED_REFUSED,
      {
        failedAttempts: 5,
        emailMatches: 5,
        addressMatches: 0,
        hasAddress: false,
        auditRecorded: true,
      },
    );

    const script = await attempt({
      accept: "*/*",
      "x-forwarded-for": lockAddress,
    });
    expect(script.response.success).toBe(false);
    if (!script.response.success) {
      expect(script.response.message).toBe(t("errors.account_locked", { minutes: 15 }));
      expect(hasReportedHttpRefusal(script.response)).toBe(false);
      expect(httpFailureSource(script.response)).toMatchObject({
        denialCode: "login-account-locked",
        evidence: {
          failedAttempts: 5,
          emailMatches: 5,
          addressMatches: 5,
          hasAddress: true,
          auditRecorded: true,
        },
      });
    }
    expect(script.info.mock.calls.some(
      ([message]) => message === OperationalOutcome.LOGIN_ACCOUNT_LOCKED_REFUSED,
    )).toBe(false);
    const blocked = await db
      .select()
      .from(loginAttempts)
      .where(eq(loginAttempts.email, lockedEmail));
    expect(blocked.filter((row) => row.isBlocked)).toHaveLength(2);
  } finally {
    mock.restore();
    await clearLoginAttempts(lockedEmail);
    await guest.remove();
  }
});
