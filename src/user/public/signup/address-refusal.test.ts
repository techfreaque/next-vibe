import { expect, it, mock, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { createE2EFreeGuest } from "next-vibe/agent/ai-stream/testing/e2e-credit-user";
import { coreEnv } from "next-vibe/core/env";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { wrapErrorResponse } from "next-vibe/core/route/next-response";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { users } from "next-vibe/identity/user/db";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  hasReportedHttpRefusal,
  setHttpSecurityContext,
} from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { NextRequest } from "next-vibe/ui/lib/request";

import signupEndpoints from "./definition";
import { scopedTranslation } from "./i18n";
import { SignupRepository } from "./repository";

it("counts address refusals only for the signup form and accepts a corrected address", async () => {
  const existingId = crypto.randomUUID();
  const existingEmail = `taken-${existingId}@example.invalid`;
  try {
    await db.insert(users).values({
      id: existingId,
      email: existingEmail,
      password: "unused-test-fixture",
      privateName: "Existing Address Fixture",
      publicName: `fixture-${existingId}`,
      locale: defaultLocale,
      emailVerified: true,
    });
    const guest = await createE2EFreeGuest("signup-address-refusal");
    const logger = createEndpointLogger(false, defaultLocale);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const nonce = crypto.randomUUID();
    const deliver = mock(async () => "signup-address-fixture");
    const appOrigin = new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin;
    const register = async (email: string, fetchSite: string) => {
      const request = new NextRequest(
        `http://127.0.0.1:3100/api/${defaultLocale}/user/public/signup`,
        {
          method: "POST",
          headers: {
            accept: "application/json, */*;q=0.1",
            referer: `${appOrigin}/${defaultLocale}/user/signup`,
            "sec-fetch-site": fetchSite,
          },
        },
      );
      setHttpSecurityContext(logger, request.headers, undefined, request);
      const result = await SignupRepository.registerUser(
        {
          privateName: "Address Fixture",
          publicName: `fixture-${nonce}`,
          email,
          password: "FixturePassword123",
          confirmPassword: "FixturePassword123",
          acceptTerms: true,
          subscribeToNewsletter: false,
        },
        {
          isPublic: true,
          leadId: guest.leadId,
          roles: [UserPermissionRole.PUBLIC],
        },
        defaultLocale,
        logger,
        Platform.NEXT_API,
        t,
        request,
        deliver,
        async () => "ok",
      );
      return { result, request };
    };

    try {
      for (const { email, reason, message } of [
        {
          email: `${nonce}@mailinator.com`,
          reason: "signup-disposable-address",
          message: t("errors.disposableEmail.detail"),
        },
        {
          email: existingEmail,
          reason: "signup-address-taken",
          message: t("errors.conflict.detail"),
        },
      ]) {
        const { result: refusal, request } = await register(email, "same-origin");
        expect(refusal.success).toBe(false);
        if (refusal.success) {
          return;
        }
        expect(hasReportedHttpRefusal(refusal)).toBe(true);
        const response = wrapErrorResponse(
          refusal,
          logger,
          defaultLocale,
          signupEndpoints.POST,
          request,
        );
        expect(response.status).toBe(400);
        expect(await response.json()).toMatchObject({
          success: false,
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
          message,
        });
        expect(info).toHaveBeenCalledWith(
          OperationalOutcome.SIGNUP_ADDRESS_REFUSED,
          { reason },
        );
      }
      expect(warn).not.toHaveBeenCalled();

      const { result: outsideForm, request } = await register(
        existingEmail,
        "cross-site",
      );
      expect(outsideForm.success).toBe(false);
      if (!outsideForm.success) {
        expect(hasReportedHttpRefusal(outsideForm)).toBe(false);
        expect(
          wrapErrorResponse(
            outsideForm,
            logger,
            defaultLocale,
            signupEndpoints.POST,
            request,
          ).status,
        ).toBe(400);
      }
      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining("API Error:"),
        expect.objectContaining({
          httpFailureDetail: expect.objectContaining({
            denialCode: "signup-address-taken",
          }),
        }),
      );
      expect(deliver).not.toHaveBeenCalled();

      const { result: corrected } = await register(
        `${nonce}@example.invalid`,
        "same-origin",
      );
      expect(corrected.success).toBe(true);
      expect(deliver).toHaveBeenCalledTimes(1);
    } finally {
      mock.restore();
      await guest.remove();
    }
  } finally {
    await db.delete(users).where(eq(users.id, existingId));
  }
});

it("counts recoverable confirmation address-change and wrong-code refusals only for the signup form", async () => {
  const existingId = crypto.randomUUID();
  const existingEmail = `taken-patch-${existingId}@example.invalid`;
  try {
    await db.insert(users).values({
      id: existingId,
      email: existingEmail,
      password: "unused-test-fixture",
      privateName: "Existing Confirmation Fixture",
      publicName: `fixture-${existingId}`,
      locale: defaultLocale,
      emailVerified: true,
    });
    const guest = await createE2EFreeGuest("signup-confirm-refusal");
    const logger = createEndpointLogger(false, defaultLocale);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const nonce = crypto.randomUUID();
    let deliveredCode = "";
    const deliver = mock(
      async (
        _pending: { email: string; privateName: string },
        challenge: { code: string; token: string },
      ): Promise<string> => {
        deliveredCode = challenge.code;
        return "signup-confirm-fixture";
      },
    );
    const appOrigin = new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin;
    const publicUser = {
      isPublic: true as const,
      leadId: guest.leadId,
      roles: [UserPermissionRole.PUBLIC],
    };

    const makeRequest = (method: "POST" | "PATCH", fetchSite: string) =>
      new NextRequest(
        `http://127.0.0.1:3100/api/${defaultLocale}/user/public/signup`,
        {
          method,
          headers: {
            accept: "application/json, */*;q=0.1",
            referer: `${appOrigin}/${defaultLocale}/user/signup`,
            "sec-fetch-site": fetchSite,
          },
        },
      );

    try {
      const postReq = makeRequest("POST", "same-origin");
      setHttpSecurityContext(logger, postReq.headers, undefined, postReq);
      const created = await SignupRepository.registerUser(
        {
          privateName: "Confirm Fixture",
          publicName: `fixture-${nonce}`,
          email: `${nonce}@example.invalid`,
          password: "FixturePassword123",
          confirmPassword: "FixturePassword123",
          acceptTerms: true,
          subscribeToNewsletter: false,
        },
        publicUser,
        defaultLocale,
        logger,
        Platform.NEXT_API,
        t,
        postReq,
        deliver,
        async () => "ok",
      );
      expect(created.success).toBe(true);
      if (!created.success) {
        return;
      }
      const { pendingId } = created.data;

      // Confirmation email-change to an existing address: counted on same-origin form.
      const changeReq = makeRequest("PATCH", "same-origin");
      setHttpSecurityContext(logger, changeReq.headers, undefined, changeReq);
      const takenChange = await SignupRepository.confirmation(
        { pendingId, newEmail: existingEmail },
        publicUser,
        defaultLocale,
        logger,
        Platform.NEXT_API,
        t,
        changeReq,
        deliver,
        async () => "ok",
      );
      expect(takenChange.success).toBe(false);
      if (!takenChange.success) {
        expect(hasReportedHttpRefusal(takenChange)).toBe(true);
        expect(
          wrapErrorResponse(
            takenChange,
            logger,
            defaultLocale,
            signupEndpoints.PATCH,
            changeReq,
          ).status,
        ).toBe(400);
      }
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.SIGNUP_ADDRESS_REFUSED,
        {
          reason: "signup-address-taken",
          stage: "confirmation-change-email",
        },
      );

      // Cross-site confirmation email-change stays an HTTP warning.
      const crossReq = makeRequest("PATCH", "cross-site");
      setHttpSecurityContext(logger, crossReq.headers, undefined, crossReq);
      const crossChange = await SignupRepository.confirmation(
        { pendingId, newEmail: existingEmail },
        publicUser,
        defaultLocale,
        logger,
        Platform.NEXT_API,
        t,
        crossReq,
        deliver,
        async () => "ok",
      );
      expect(crossChange.success).toBe(false);
      if (!crossChange.success) {
        expect(hasReportedHttpRefusal(crossChange)).toBe(false);
        expect(
          wrapErrorResponse(
            crossChange,
            logger,
            defaultLocale,
            signupEndpoints.PATCH,
            crossReq,
          ).status,
        ).toBe(400);
      }
      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining("API Error:"),
        expect.objectContaining({
          httpFailureDetail: expect.objectContaining({
            denialCode: "signup-address-taken",
          }),
        }),
      );

      // Recoverable mistyped 6-digit code (guesses left) is counted on same-origin form.
      const wrongCode = deliveredCode === "000000" ? "111111" : "000000";
      const codeReq = makeRequest("PATCH", "same-origin");
      setHttpSecurityContext(logger, codeReq.headers, undefined, codeReq);
      const mismatch = await SignupRepository.confirmation(
        { pendingId, code: wrongCode },
        publicUser,
        defaultLocale,
        logger,
        Platform.NEXT_API,
        t,
        codeReq,
        deliver,
        async () => "ok",
      );
      expect(mismatch.success).toBe(false);
      if (!mismatch.success) {
        expect(hasReportedHttpRefusal(mismatch)).toBe(true);
        expect(
          wrapErrorResponse(
            mismatch,
            logger,
            defaultLocale,
            signupEndpoints.PATCH,
            codeReq,
          ).status,
        ).toBe(401);
      }
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.SIGNUP_CODE_MISMATCH,
        { attemptNumber: 1 },
      );

      // Cross-site wrong code stays an HTTP warning.
      const crossCodeReq = makeRequest("PATCH", "cross-site");
      setHttpSecurityContext(
        logger,
        crossCodeReq.headers,
        undefined,
        crossCodeReq,
      );
      const crossMismatch = await SignupRepository.confirmation(
        { pendingId, code: wrongCode },
        publicUser,
        defaultLocale,
        logger,
        Platform.NEXT_API,
        t,
        crossCodeReq,
        deliver,
        async () => "ok",
      );
      expect(crossMismatch.success).toBe(false);
      if (!crossMismatch.success) {
        expect(hasReportedHttpRefusal(crossMismatch)).toBe(false);
      }
    } finally {
      mock.restore();
      await guest.remove();
    }
  } finally {
    await db.delete(users).where(eq(users.id, existingId));
  }
});
