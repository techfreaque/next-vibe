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

import { BEARER_LEAD_ID_SEPARATOR } from "@/env/constants";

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
    const register = async (email: string, fetchSite: string, page = "signup") => {
      const request = new NextRequest(
        `http://127.0.0.1:3100/api/${defaultLocale}/user/public/signup`,
        {
          method: "POST",
          headers: {
            accept: "application/json, */*;q=0.1",
            referer: `${appOrigin}/${defaultLocale}/user/${page}`,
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
      const { result: refusal, request: formRequest } = await register(
        existingEmail,
        "same-origin",
      );
      expect(refusal.success).toBe(false);
      if (refusal.success) {
        return;
      }
      expect(hasReportedHttpRefusal(refusal)).toBe(true);
      const response = wrapErrorResponse(
        refusal, logger, defaultLocale, signupEndpoints.POST, formRequest,
      );
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
        message: t("errors.conflict.detail"),
      });
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.SIGNUP_ADDRESS_REFUSED,
        { reason: "signup-address-taken", signupForm: true },
      );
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
            evidence: expect.objectContaining({
              referrerKind: "signup",
              sameOriginFetch: false,
              signupForm: false,
            }),
          }),
        }),
      );
      const { result: fromLogin, request: loginRequest } = await register(
        existingEmail,
        "same-origin",
        "login",
      );
      expect(fromLogin.success).toBe(false);
      if (!fromLogin.success) {
        expect(wrapErrorResponse(fromLogin, logger, defaultLocale, signupEndpoints.POST, loginRequest).status).toBe(400);
      }
      expect(warn).toHaveBeenLastCalledWith(
        expect.stringContaining("API Error:"),
        expect.objectContaining({
          httpFailureDetail: expect.objectContaining({
            evidence: expect.objectContaining({
              referrerKind: "login",
              sameOriginFetch: true,
              signupForm: false,
            }),
          }),
        }),
      );
      expect(deliver).not.toHaveBeenCalled();

      const { result: corrected } = await register(
        `${nonce}@mailinator.com`,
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

      // Recoverable mistyped 6-digit code (guesses left) is counted on same-origin form
      // without emitting a duplicate challenge-rejection warning.
      warn.mockClear();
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
      expect(warn).not.toHaveBeenCalled();

      // Cross-site wrong code stays a warning at the challenge layer; that
      // warning is the record, so the HTTP layer adds no second row.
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
        expect(hasReportedHttpRefusal(crossMismatch)).toBe(true);
      }
      expect(warn).toHaveBeenCalledWith(
        "Signup confirmation challenge rejected",
        expect.objectContaining({
          reason: "mismatch",
          challengeType: "code",
          attemptNumber: 2,
          callerPlatform: Platform.NEXT_API,
          refusalDetail: {
            request: expect.objectContaining({
              fetchSite: "cross-site",
            }),
          },
        }),
      );

      warn.mockClear();
      const missingPending = await SignupRepository.confirmation(
        { pendingId: crypto.randomUUID(), code: wrongCode },
        publicUser,
        defaultLocale,
        logger,
        Platform.NEXT_API,
        t,
        crossCodeReq,
        deliver,
        async () => "ok",
      );
      expect(missingPending.success).toBe(false);
      expect(warn).toHaveBeenCalledWith(
        "Signup confirmation challenge rejected",
        expect.objectContaining({
          reason: "missing",
          challengeType: "code",
          hasMatchingPendingRow: false,
          pendingLookup: "missing-pending-row",
          callerPlatform: Platform.NEXT_API,
          refusalDetail: {
            request: expect.objectContaining({
              fetchSite: "cross-site",
            }),
          },
        }),
      );
    } finally {
      mock.restore();
      await guest.remove();
    }
  } finally {
    await db.delete(users).where(eq(users.id, existingId));
  }
});

it("counts same-origin status polls for unavailable pending signups while keeping mutations and external callers as HTTP warnings", async () => {
  const ownerGuest = await createE2EFreeGuest("signup-pending-owner");
  const otherGuest = await createE2EFreeGuest("signup-pending-other");
  const logger = createEndpointLogger(false, defaultLocale);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const nonce = crypto.randomUUID();
  const deliver = mock(async () => "signup-pending-fixture");
  const appOrigin = new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin;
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
        privateName: "Pending Owner",
        publicName: `owner-${nonce}`,
        email: `owner-${nonce}@example.invalid`,
        password: "FixturePassword123",
        confirmPassword: "FixturePassword123",
        acceptTerms: true,
        subscribeToNewsletter: false,
      },
      {
        isPublic: true,
        leadId: ownerGuest.leadId,
        roles: [UserPermissionRole.PUBLIC],
      },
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
    const otherUser = {
      isPublic: true as const,
      leadId: otherGuest.leadId,
      roles: [UserPermissionRole.PUBLIC],
    };

    // Same-origin status poll from another lead (e.g. reopened link in a new
    // browser session): ownership stays enforced, 404 stays generic, HTTP
    // refusal is counted under SIGNUP_PENDING_UNAVAILABLE.
    const differentLeadReq = makeRequest("PATCH", "same-origin");
    setHttpSecurityContext(
      logger,
      differentLeadReq.headers,
      undefined,
      differentLeadReq,
    );
    const differentLead = await SignupRepository.confirmation(
      { pendingId, includeConfirmedStatus: true },
      otherUser,
      defaultLocale,
      logger,
      Platform.NEXT_API,
      t,
      differentLeadReq,
      deliver,
      async () => "ok",
    );
    expect(differentLead.success).toBe(false);
    if (!differentLead.success) {
      expect(hasReportedHttpRefusal(differentLead)).toBe(true);
      const httpRes = wrapErrorResponse(
        differentLead,
        logger,
        defaultLocale,
        signupEndpoints.PATCH,
        differentLeadReq,
      );
      expect(httpRes.status).toBe(404);
      expect(await httpRes.json()).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.NOT_FOUND,
        message: t("confirmation.expired"),
      });
    }
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.SIGNUP_PENDING_UNAVAILABLE,
      {
        pendingLookup: "different-lead",
        lastPendingEvent: null,
        lastPendingEventAgeMs: null,
      },
    );
    expect(warn).not.toHaveBeenCalled();

    // Same-origin status poll for an expired/missing pending row is also counted.
    const missingReq = makeRequest("PATCH", "same-origin");
    setHttpSecurityContext(logger, missingReq.headers, undefined, missingReq);
    const missingRow = await SignupRepository.confirmation(
      { pendingId: crypto.randomUUID(), includeConfirmedStatus: true },
      otherUser,
      defaultLocale,
      logger,
      Platform.NEXT_API,
      t,
      missingReq,
      deliver,
      async () => "ok",
    );
    expect(missingRow.success).toBe(false);
    if (!missingRow.success) {
      expect(hasReportedHttpRefusal(missingRow)).toBe(true);
      expect(
        wrapErrorResponse(
          missingRow,
          logger,
          defaultLocale,
          signupEndpoints.PATCH,
          missingReq,
        ).status,
      ).toBe(404);
    }
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.SIGNUP_PENDING_UNAVAILABLE,
      {
        pendingLookup: "missing-pending-row",
        lastPendingEvent: null,
        lastPendingEventAgeMs: null,
      },
    );
    expect(warn).not.toHaveBeenCalled();

    // Explicit resend mutation stays an HTTP warning.
    const resendReq = makeRequest("PATCH", "same-origin");
    setHttpSecurityContext(logger, resendReq.headers, undefined, resendReq);
    const resendResult = await SignupRepository.confirmation(
      { pendingId, resend: true },
      otherUser,
      defaultLocale,
      logger,
      Platform.NEXT_API,
      t,
      resendReq,
      deliver,
      async () => "ok",
    );
    expect(resendResult.success).toBe(false);
    if (!resendResult.success) {
      expect(hasReportedHttpRefusal(resendResult)).toBe(false);
      expect(
        wrapErrorResponse(
          resendResult,
          logger,
          defaultLocale,
          signupEndpoints.PATCH,
          resendReq,
        ).status,
      ).toBe(404);
    }
    expect(warn).toHaveBeenCalledWith(
      "Signup confirmation has no pending signup for this lead",
      expect.objectContaining({
        resend: true,
        statusCheck: false,
        callerPlatform: Platform.NEXT_API,
        signupForm: true,
        pendingLookup: "different-lead",
        occurrenceEvidence: expect.objectContaining({
          fetch: "same-origin/-/-",
          scriptShape: false,
        }),
      }),
    );
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("API Error:"),
      expect.objectContaining({
        httpFailureDetail: expect.objectContaining({
          denialCode: "signup-confirmation-no-pending-row",
        }),
      }),
    );

    // Cross-site status poll stays an HTTP warning.
    warn.mockClear();
    const crossReq = makeRequest("PATCH", "cross-site");
    setHttpSecurityContext(logger, crossReq.headers, undefined, crossReq);
    const crossResult = await SignupRepository.confirmation(
      { pendingId, includeConfirmedStatus: true },
      otherUser,
      defaultLocale,
      logger,
      Platform.NEXT_API,
      t,
      crossReq,
      deliver,
      async () => "ok",
    );
    expect(crossResult.success).toBe(false);
    if (!crossResult.success) {
      expect(hasReportedHttpRefusal(crossResult)).toBe(false);
    }
    expect(warn).toHaveBeenCalledWith(
      "Signup confirmation has no pending signup for this lead",
      expect.objectContaining({
        resend: false,
        statusCheck: true,
        callerPlatform: Platform.NEXT_API,
        signupForm: false,
        refusalDetail: { request: expect.objectContaining({ fetchSite: "cross-site" }) },
        pendingLookup: "different-lead",
      }),
    );

    for (const { input, pendingLookup } of [
      { input: { pendingId, resend: true }, pendingLookup: "different-lead" },
      {
        input: { pendingId, includeConfirmedStatus: true },
        pendingLookup: "different-lead",
      },
      { input: { includeConfirmedStatus: true }, pendingLookup: undefined },
    ]) {
      info.mockClear();
      warn.mockClear();
      const scriptReq = new NextRequest(
        `${appOrigin}/api/${defaultLocale}/vibe/execute-tool`,
        {
          method: "POST",
          headers: {
            authorization: `Bearer ${BEARER_LEAD_ID_SEPARATOR}${otherGuest.leadId}`,
            origin: appOrigin,
            referer: `${appOrigin}/${defaultLocale}/chat`,
            "user-agent": "Mozilla/5.0",
          },
        },
      );
      setHttpSecurityContext(logger, scriptReq.headers, undefined, scriptReq);
      const result = await SignupRepository.confirmation(
        input,
        otherUser,
        defaultLocale,
        logger,
        Platform.NEXT_API,
        t,
        scriptReq,
        deliver,
        async () => "ok",
      );
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(hasReportedHttpRefusal(result)).toBe(true);
        const response = wrapErrorResponse(
          result,
          logger,
          defaultLocale,
          signupEndpoints.PATCH,
          scriptReq,
        );
        expect(response.status).toBe(404);
        expect(await response.json()).toMatchObject({
          message: t("confirmation.expired"),
        });
      }
      expect(info).toHaveBeenCalledTimes(1);
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.BROWSER_IMPERSONATING_SCRIPT_REJECTED,
        expect.objectContaining({
          endpoint: "user/public/signup",
          ...(pendingLookup && {
            pendingLookup,
            reason: "signup-confirmation-no-pending-row",
          }),
        }),
      );
      expect(warn).not.toHaveBeenCalled();
    }
  } finally {
    mock.restore();
    await ownerGuest.remove();
    await otherGuest.remove();
  }
});

it("counts expired signup form confirmation codes instead of warning", async () => {
  const guest = await createE2EFreeGuest("signup-expired-code");
  const logger = createEndpointLogger(false, defaultLocale);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const nonce = crypto.randomUUID();
  const deliver = mock(async () => "signup-expired-fixture");
  const appOrigin = new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin;
  const makeRequest = (
    method: "POST" | "PATCH",
    fetchSite: "same-origin" | "cross-site",
  ): NextRequest =>
    new NextRequest(`${appOrigin}/api/en-GLOBAL/user/public/signup`, {
      method,
      headers: {
        accept: "application/json",
        origin: appOrigin,
        referer: `${appOrigin}/en-GLOBAL/user/signup`,
        "sec-fetch-site": fetchSite,
        "sec-fetch-mode": "cors",
        "x-csrf-token": "fixture-csrf-token",
        cookie: `lead_id=${guest.leadId}`,
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/135.0.0.0 Safari/537.36",
      },
    });
  const publicUser = {
    isPublic: true as const,
    leadId: guest.leadId,
    roles: [UserPermissionRole.PUBLIC],
  };

  try {
    const postReq = makeRequest("POST", "same-origin");
    setHttpSecurityContext(logger, postReq.headers, undefined, postReq);
    const started = await SignupRepository.registerUser(
      {
        privateName: "Expired Code Tester",
        publicName: `exp-${nonce.slice(0, 8)}`,
        email: `expired-code-${nonce}@example.invalid`,
        password: "Password123!",
        confirmPassword: "Password123!",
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
    expect(started.success).toBe(true);
    if (!started.success || !started.data.pendingId) {
      throw new Error("expected pending confirmation");
    }
    const { pendingId } = started.data;

    // Expire the pending signup challenge in the DB.
    const { pendingSignups } = await import("./db");
    await db
      .update(pendingSignups)
      .set({ expiresAt: new Date(Date.now() - 60_000) })
      .where(eq(pendingSignups.id, pendingId));

    warn.mockClear();
    info.mockClear();
    const formReq = makeRequest("PATCH", "same-origin");
    setHttpSecurityContext(logger, formReq.headers, undefined, formReq);
    const expiredResult = await SignupRepository.confirmation(
      { pendingId, code: "123456" },
      publicUser,
      defaultLocale,
      logger,
      Platform.NEXT_API,
      t,
      formReq,
      deliver,
      async () => "ok",
    );
    expect(expiredResult.success).toBe(false);
    if (!expiredResult.success) {
      expect(hasReportedHttpRefusal(expiredResult)).toBe(true);
    }
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.SIGNUP_CODE_EXPIRED,
      expect.objectContaining({
        reason: "expired",
        challengeType: "code",
        signupForm: true,
      }),
    );
    expect(warn).not.toHaveBeenCalled();
  } finally {
    mock.restore();
    await guest.remove();
  }
});
