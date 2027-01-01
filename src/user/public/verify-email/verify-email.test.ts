/**
 * Verify-email integration: a legacy unverified account builds a
 * verification mail. Its link verifies idempotently. SMTP is captured in-process.
 */

import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes, success } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { users } from "next-vibe/identity/user/db";
import {
  hasReportedHttpRefusal,
  httpFailureSource,
  setHttpSecurityContext,
} from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger } from "next-vibe/logger/types";
import { NextRequest } from "next-vibe/ui/lib/request";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { recipientDeliveryFailures } from "@/messenger/messages/db";
import { recordRecipientDeliveryFailure } from "@/messenger/messages/recipient-delivery";
import { SmtpSendingRepository } from "@/messenger/providers/email/smtp-client/sending/repository";

import * as verificationDeferred from "../signup/verification-deferred";
import { requestAccountChallenge } from "./account-challenge";
import definition from "./definition";
import { scopedTranslation } from "./i18n";
import { VerifyEmailRepository } from "./repository";
import { createVerificationToken } from "./token";

const logger = createEndpointLogger(false, defaultLocale);
const endpoint = definition.POST;

describe("verify-email", () => {
  let leadId = "";
  let email = "";
  let userId = "";

  const publicUser = (): JWTPublicPayloadType => ({
    isPublic: true,
    leadId,
    roles: [UserPermissionRole.PUBLIC],
  });
  const verifiedFlag = async (): Promise<boolean | undefined> =>
    (
      await db
        .select({ v: users.emailVerified })
        .from(users)
        .where(eq(users.id, userId))
    )[0]?.v;

  beforeAll(async () => {
    email = `test-verify-${crypto.randomUUID()}@example-test.invalid`;
    const result = await createTestUser(email, "Verify Test");
    if (!result.success) {
      return expect.fail(result.message);
    }
    userId = result.data.user.id;
    leadId = result.data.user.leadId;
    // This legacy account predates mandatory confirmation.
    await db
      .update(users)
      .set({ emailVerified: false })
      .where(eq(users.id, userId));
  }, 60_000);

  afterAll(async () => {
    if (userId) {
      await deleteTestUser(userId);
    }
  });

  it("sends an unverified account a valid link and reports an early resend", async () => {
    expect(await verifiedFlag()).toBe(false);
    const smtp = vi.spyOn(SmtpSendingRepository, "sendEmail").mockResolvedValue(
      success({
        messageId: `<${userId}@fixture.invalid>`,
        accountId: "fixture",
        accountName: "Fixture",
        accepted: [email],
        rejected: [],
        response: "Accepted",
      }),
    );
    try {
      const result = await requestAccountChallenge(
        { id: userId, email, leadId, privateName: "Verify Test" },
        "login",
        defaultLocale,
        logger,
      );
      expect(result.success).toBe(true);
      const mail = smtp.mock.calls[0]?.[0];
      expect(mail?.to).toBe(email);
      expect(mail?.text).toMatch(/\b[0-9]{6}\b/);
      expect(mail?.text).toMatch(
        new RegExp(`/user/verify-email/[^?]+\\?lang=${defaultLocale}`),
      );
      expect(mail?.html).toMatch(
        new RegExp(`/user/verify-email/[^?]+\\?lang=${defaultLocale}`),
      );

      const warn = vi.fn<EndpointLogger["warn"]>();
      const resend = await requestAccountChallenge(
        { id: userId, email, leadId, privateName: "Verify Test" },
        "resend",
        defaultLocale,
        { ...logger, warn },
      );
      expect(resend).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.CONFLICT,
      });
      expect(smtp).toHaveBeenCalledTimes(1);
      expect(warn).toHaveBeenCalledWith(
        "Account verification resend rejected during cooldown",
        { refusalDetail: { remainingSeconds: expect.any(Number) } },
      );
      expect(JSON.stringify(warn.mock.calls)).not.toContain(email);
    } finally {
      smtp.mockRestore();
    }
  }, 60_000);

  it("rejects bad tokens and logged-out resend", async () => {
    const bad = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint,
      data: { token: "this-is-not-a-valid-token-at-all" },
      user: publicUser(),
    });
    expect(bad.success).toBe(false);
    const wrongUser =
      createVerificationToken("00000000-0000-4000-8000-000000000000", email) ??
      "";
    expect(
      (
        await sendTestRequest({
          toolExecutionContext: undefined,
          endpoint,
          data: { token: wrongUser },
          user: publicUser(),
        })
      ).success,
    ).toBe(false);
    expect(await verifiedFlag()).toBe(false);
    const anon = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint,
      data: {},
      user: publicUser(),
    });
    expect(anon.success).toBe(false);
  }, 60_000);

  it("refuses manual resend for a deferred domain with conflict and reported info log instead of a 500 email error", async () => {
    const deferredSpy = vi
      .spyOn(verificationDeferred, "isSignupVerificationDeferred")
      .mockReturnValue(true);
    const smtp = vi.spyOn(SmtpSendingRepository, "sendEmail");
    const reqLogger = createEndpointLogger(false, defaultLocale);
    const info = vi.spyOn(reqLogger, "info").mockImplementation(() => undefined);
    const req = new NextRequest(
      "https://example.test/api/en-GLOBAL/user/public/verify-email",
      { method: "POST", headers: { "sec-fetch-site": "same-origin" } },
    );
    setHttpSecurityContext(reqLogger, req.headers, undefined, req);
    const { t } = scopedTranslation.scopedT(defaultLocale);
    try {
      const result = await VerifyEmailRepository.handle(
        {},
        {
          id: userId,
          leadId,
          isPublic: false,
          roles: [UserPermissionRole.CUSTOMER],
        },
        reqLogger,
        t,
        defaultLocale,
      );
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errorType).toEqual(ErrorResponseTypes.CONFLICT);
        expect(hasReportedHttpRefusal(result)).toBe(true);
        expect(httpFailureSource(result)?.denialCode).toBe(
          "verify-email-domain-deferred",
        );
      }
      expect(smtp).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        "Verification resend refused for an undeliverable address",
        {
          domain: "example-test.invalid",
          reason: "verify-email-domain-deferred",
        },
      );
      expect(JSON.stringify(info.mock.calls)).not.toContain(email);
    } finally {
      deferredSpy.mockRestore();
      smtp.mockRestore();
      info.mockRestore();
    }
  }, 60_000);

  it("tells a page load that the address takes no mail, and refuses a click, never with a 500 (prod mg2cMIox5wgwsapI)", async () => {
    await recordRecipientDeliveryFailure(email, new Date());
    const smtp = vi.spyOn(SmtpSendingRepository, "sendEmail");
    const ask = (notice?: boolean): ReturnType<typeof VerifyEmailRepository.handle> =>
      VerifyEmailRepository.handle(
        { notice },
        {
          id: userId,
          leadId,
          isPublic: false,
          roles: [UserPermissionRole.CUSTOMER],
        },
        logger,
        scopedTranslation.scopedT(defaultLocale).t,
        defaultLocale,
      );
    try {
      const notice = await ask(true);
      expect(notice.success && notice.data.verified).toBe(false);
      expect(notice.success && notice.data.message).toContain(email);
      const click = await ask();
      expect(click).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.CONFLICT,
      });
      expect(smtp).not.toHaveBeenCalled();
    } finally {
      smtp.mockRestore();
      await db
        .delete(recipientDeliveryFailures)
        .where(eq(recipientDeliveryFailures.email, email));
    }
  }, 60_000);

  it("verifies with a valid token, idempotently, and then skips the mail", async () => {
    const token = createVerificationToken(userId, email) ?? "";
    const first = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint,
      data: { token },
      user: publicUser(),
    });
    expect(first.success, JSON.stringify(first)).toBe(true);
    expect(await verifiedFlag()).toBe(true);
    const second = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint,
      data: { token },
      user: publicUser(),
    });
    expect(second.success && second.data.verified).toBe(true);
    expect(await verifiedFlag()).toBe(true);

    const resend = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint,
      data: {},
      user: {
        id: userId,
        leadId,
        isPublic: false,
        roles: [UserPermissionRole.CUSTOMER],
      },
    });
    expect(resend.success && resend.data.verified).toBe(true);
  }, 60_000);
});
