import { expect, it, mock, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { createE2EFreeGuest } from "next-vibe/agent/ai-stream/testing/e2e-credit-user";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes, success } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { hashPassword } from "next-vibe/identity/auth/password";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import {
  hasReportedHttpRefusal,
  httpFailureSource,
  setHttpSecurityContext,
} from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { NextRequest } from "next-vibe/ui/lib/request";

import { emails } from "@/messenger/messages/db";
import { MessageStatus, MessageType } from "@/messenger/messages/enum";

import { SignupBounceReason } from "../signup/bounce-reason";
import { pendingSignups } from "../signup/db";
import { scopedTranslation as signupTranslation } from "../signup/i18n";
import * as signupPending from "../signup/pending";
import { scopedTranslation } from "./i18n";
import { LoginRepository } from "./repository";

it("keeps a failed signup confirmation resend visible at login", async () => {
  const guest = await createE2EFreeGuest("login-pending-delivery");
  try {
    const email = `pending-${crypto.randomUUID()}@example-test.invalid`;
    const password = "FixturePassword123";
    const [pending] = await db.insert(pendingSignups).values({
      leadId: guest.leadId,
      email,
      passwordHash: await hashPassword(password),
      privateName: "Fixture",
      publicName: "Fixture",
      subscribeToNewsletter: false,
      locale: defaultLocale,
      codeHash: "fixture-code",
      tokenHash: crypto.randomUUID(),
      expiresAt: new Date(Date.now() + 60_000),
      sentAt: new Date(),
      messageId: "accepted-fixture",
    }).returning();
    expect(pending).toBeDefined();
    if (!pending) {
      return;
    }
    const logger = createEndpointLogger(false, defaultLocale);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const resend = spyOn(signupPending, "issueSignupChallenge");
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const login = async (resendPending: boolean) => {
      const request = new NextRequest("https://example.test/api/en-US/user/public/login", {
        method: "POST",
        headers: { "sec-fetch-site": "same-origin" },
      });
      setHttpSecurityContext(logger, request.headers, undefined, request);
      return LoginRepository.login(
        { email, password, rememberMe: false, resendPending },
        { isPublic: true, leadId: guest.leadId, roles: [UserPermissionRole.PUBLIC] },
        defaultLocale,
        request,
        logger,
        Platform.NEXT_API,
        t,
      );
    };

    const awaiting = await login(false);
    expect(awaiting.success).toBe(false);
    if (!awaiting.success) {
      expect(awaiting.errorType).toEqual(ErrorResponseTypes.CONFLICT);
      expect(httpFailureSource(awaiting)?.denialCode).toBe("login-signup-pending");
      expect(hasReportedHttpRefusal(awaiting)).toBe(true);
    }

    resend.mockResolvedValueOnce(success({ ...pending, messageId: null, deliveryFailed: true }));
    const failed = await login(true);
    expect(failed.success).toBe(false);
    if (!failed.success) {
      expect(failed.errorType).toEqual(ErrorResponseTypes.CONFLICT);
      expect(httpFailureSource(failed)?.denialCode).toBe("login-signup-pending-link-delivery-failed");
      expect(httpFailureSource(failed)?.evidence).toMatchObject({
        challengeRotated: true,
        hasMailMessageId: false,
        bounced: false,
        bounceReason: null,
        deliveryFailed: true,
      });
      expect(hasReportedHttpRefusal(failed)).toBe(false);
    }
    expect(info).not.toHaveBeenCalledWith(
      "Login signup confirmation link resent",
      expect.anything(),
    );

    resend.mockResolvedValueOnce(success({ ...pending, messageId: "resent-fixture" }));
    const accepted = await login(true);
    expect(accepted.success).toBe(false);
    if (!accepted.success) {
      expect(accepted.errorType).toEqual(ErrorResponseTypes.CONFLICT);
      expect(httpFailureSource(accepted)?.denialCode).toBe("login-signup-pending-link-resent");
      expect(hasReportedHttpRefusal(accepted)).toBe(true);
    }
    expect(info).toHaveBeenCalledWith("Login signup confirmation link resent", {
      mailAccepted: true,
    });
  } finally {
    mock.restore();
    await guest.remove();
  }
});

it("names the bounced confirmation address at login and counts only mailbox bounces", async () => {
  const guest = await createE2EFreeGuest("login-pending-bounced");
  const messageId = `${crypto.randomUUID()}@fixture.invalid`;
  try {
    const password = "FixturePassword123";
    const insertPending = async (
      bounceReason: (typeof SignupBounceReason)[keyof typeof SignupBounceReason],
    ): Promise<string> => {
      const email = `bounced-${crypto.randomUUID()}@example-test.invalid`;
      await db.insert(pendingSignups).values({
        leadId: guest.leadId,
        email,
        passwordHash: await hashPassword(password),
        privateName: "Fixture",
        publicName: "Fixture",
        subscribeToNewsletter: false,
        locale: defaultLocale,
        codeHash: "fixture-code",
        tokenHash: crypto.randomUUID(),
        // Prod ziNLKxzWuIyAuJzL: expired and bounced.
        expiresAt: new Date(Date.now() - 60_000),
        sentAt: new Date(Date.now() - 3_600_000),
        messageId,
        bounced: true,
        bounceReason,
      });
      return email;
    };
    const logger = createEndpointLogger(false, defaultLocale);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const signupT = signupTranslation.scopedT(defaultLocale).t;
    const login = async (email: string) => {
      const request = new NextRequest("https://example.test/api/en-US/user/public/login", {
        method: "POST",
        headers: { "sec-fetch-site": "same-origin" },
      });
      setHttpSecurityContext(logger, request.headers, undefined, request);
      return LoginRepository.login(
        { email, password, rememberMe: false, resendPending: false },
        { isPublic: true, leadId: guest.leadId, roles: [UserPermissionRole.PUBLIC] },
        defaultLocale,
        request,
        logger,
        Platform.NEXT_API,
        t,
      );
    };

    const missing = await insertPending(SignupBounceReason.MAILBOX_MISSING);
    const missingResult = await login(missing);
    expect(missingResult.success).toBe(false);
    if (!missingResult.success) {
      expect(missingResult.errorType).toEqual(ErrorResponseTypes.CONFLICT);
      expect(missingResult.message).toBe(
        signupT(SignupBounceReason.MAILBOX_MISSING, { email: missing }),
      );
      expect(httpFailureSource(missingResult)?.denialCode).toBe("login-signup-pending");
      expect(hasReportedHttpRefusal(missingResult)).toBe(true);
    }
    expect(info).toHaveBeenCalledWith(
      "Login refused: signup confirmation mailbox bounced",
      expect.objectContaining({ bounceReason: SignupBounceReason.MAILBOX_MISSING }),
    );

    const policy = await insertPending(SignupBounceReason.POLICY);
    const policyResult = await login(policy);
    expect(policyResult.success).toBe(false);
    if (!policyResult.success) {
      expect(policyResult.message).toBe(
        signupT(SignupBounceReason.POLICY, { email: policy }),
      );
      expect(httpFailureSource(policyResult)?.evidence).toEqual({
        expired: true,
        mailAccepted: false,
        hasMailMessageId: true,
        bounced: true,
        bounceReason: SignupBounceReason.POLICY,
        deliveryFailed: false,
      });
      expect(hasReportedHttpRefusal(policyResult)).toBe(false);
    }

    await db.insert(emails).values({
      messageId: `<${messageId}>`,
      subject: "Fixture confirmation",
      recipientEmail: policy,
      senderEmail: "sender@example.test",
      type: MessageType.TRANSACTIONAL,
      status: MessageStatus.BOUNCED,
      error:
        "SMTP policy rejection (example-test.invalid): 5.7.1 sender-blocklisted",
    });
    const withReceipt = await login(policy);
    expect(withReceipt.success).toBe(false);
    if (!withReceipt.success) {
      expect(httpFailureSource(withReceipt)?.evidence).toMatchObject({
        policyReceipt: {
          provider: "example-test.invalid",
          smtpStatus: "5.7.1",
          block: "sender-blocklisted",
        },
      });
      const receiptLog = JSON.stringify(httpFailureSource(withReceipt));
      expect(receiptLog).not.toContain(policy);
      expect(receiptLog).not.toContain(messageId);
      expect(hasReportedHttpRefusal(withReceipt)).toBe(false);
    }
  } finally {
    mock.restore();
    await db.delete(emails).where(eq(emails.messageId, `<${messageId}>`));
    await guest.remove();
  }
});

it("auto-resends a fresh confirmation link when a browser user logs into an expired accepted signup", async () => {
  const guest = await createE2EFreeGuest("login-pending-expired-auto-resend");
  try {
    const email = `expired-accepted-${crypto.randomUUID()}@example-test.invalid`;
    const password = "FixturePassword123";
    const [pending] = await db
      .insert(pendingSignups)
      .values({
        leadId: guest.leadId,
        email,
        passwordHash: await hashPassword(password),
        privateName: "Fixture",
        publicName: "Fixture",
        subscribeToNewsletter: false,
        locale: defaultLocale,
        codeHash: "fixture-code",
        tokenHash: crypto.randomUUID(),
        expiresAt: new Date(Date.now() - 60_000),
        sentAt: new Date(Date.now() - 3_600_000),
        messageId: "accepted-fixture",
      })
      .returning();
    expect(pending).toBeDefined();
    if (!pending) {
      return;
    }
    const logger = createEndpointLogger(false, defaultLocale);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const resend = spyOn(signupPending, "issueSignupChallenge");
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const signupT = signupTranslation.scopedT(defaultLocale).t;
    const login = async () => {
      const request = new NextRequest(
        "https://example.test/api/en-US/user/public/login",
        {
          method: "POST",
          headers: { "sec-fetch-site": "same-origin" },
        },
      );
      setHttpSecurityContext(logger, request.headers, undefined, request);
      return LoginRepository.login(
        { email, password, rememberMe: false, resendPending: false },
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

    const refreshed = {
      ...pending,
      expiresAt: new Date(Date.now() + 900_000),
      messageId: "fresh-link-fixture",
    };
    resend.mockResolvedValueOnce(success(refreshed));
    const accepted = await login();
    expect(accepted.success).toBe(false);
    if (!accepted.success) {
      expect(accepted.errorType).toEqual(ErrorResponseTypes.CONFLICT);
      expect(accepted.message).toBe(
        signupPending.pendingStatus(refreshed, signupT, "link").message,
      );
      expect(httpFailureSource(accepted)?.denialCode).toBe(
        "login-signup-pending-link-resent",
      );
      expect(hasReportedHttpRefusal(accepted)).toBe(true);
    }
    expect(info).toHaveBeenCalledWith("Login signup confirmation link resent", {
      mailAccepted: true,
      autoResentExpired: true,
    });

    // If the auto-resend mail fails to deliver, keep it visible.
    resend.mockResolvedValueOnce(
      success({ ...pending, messageId: null, deliveryFailed: true }),
    );
    const deliveryFailed = await login();
    expect(deliveryFailed.success).toBe(false);
    if (!deliveryFailed.success) {
      expect(httpFailureSource(deliveryFailed)?.denialCode).toBe(
        "login-signup-pending-link-delivery-failed",
      );
      expect(hasReportedHttpRefusal(deliveryFailed)).toBe(false);
    }
  } finally {
    mock.restore();
    await guest.remove();
  }
});
