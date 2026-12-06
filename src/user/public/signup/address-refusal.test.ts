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
