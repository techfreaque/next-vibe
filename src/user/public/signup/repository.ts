/**
 * Signup Repository
 * Handles user registration and email checking with EndpointLogger pattern
 */

import "server-only";

import { createHash } from "node:crypto";

import { and, desc, eq } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { isModuleOn } from "next-vibe/core/installation-modules/store.server";
import { describeRequestForLog } from "next-vibe/core/route/next-response";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import { hashPassword, verifyPassword } from "next-vibe/identity/auth/password";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import type {
  JwtPayloadType,
  JwtPrivatePayloadType,
} from "next-vibe/identity/auth/types";
import { userLeadLinks } from "next-vibe/identity/lead/db";
import { scopedTranslation as leadsScopedTranslation } from "next-vibe/identity/lead/i18n";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { UserRolesRepository } from "next-vibe/identity/roles/repository";
import { SessionRepository } from "next-vibe/identity/session/repository";
import { users } from "next-vibe/identity/user/db";
import {
  foreignScriptRejectionOutcome,
  refusalOccurrenceEvidence,
} from "next-vibe/logger/http-refusal";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  PAGE_BUILD_HEADER_NAME,
  readPageBuildId,
} from "next-vibe/logger/page-build-header";
import {
  hasReportedHttpRefusal,
  httpCallerForLogger,
  httpFailureSource,
  markHttpRefusalReported,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import type { NextRequest } from "next-vibe/ui/lib/request";

import { recordAntiFarmingEvent } from "@/credits/anti-farming/events";
import { ipSubnetKey } from "@/credits/anti-farming/ip";
import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { AUTH_TOKEN_COOKIE_MAX_AGE_SECONDS } from "@/env/constants";
import { hasRecipientDeliveryFailure } from "@/messenger/messages/recipient-delivery";

import { safeCallbackPath } from "../login/callback-url";
import { sendSignupChallenge } from "./confirmation-mail";
import { type PendingSignup, pendingSignups, signupEvents } from "./db";
import type {
  SignupPatchRequestOutput,
  SignupPatchResponseOutput,
  SignupPostRequestOutput,
  SignupPostResponseOutput,
} from "./definition";
import {
  signupDomainStatus,
  type UndeliverableDomainReason,
} from "./disposable-mx";
import { caseFoldedEmailSql, findUserByEmail } from "./email-guard";
import { emailDomain, isDisposableEmail } from "./email-identity";
import { SignupEventType } from "./event-type";
import type { SignupT } from "./i18n";
import { scopedTranslation as signupScopedTranslation } from "./i18n";
import {
  consumeSignupChallenge,
  issueSignupChallenge,
  pendingStatus,
  resumeSignupChallenge,
} from "./pending";
import { isSignupVerificationDeferred } from "./verification-deferred";

/**
 * Signup repository
 */
export class SignupRepository {
  static parseSignupFormRequest(
    platform: Platform,
    request: NextRequest | undefined,
    method: "POST" | "PATCH",
  ): {
    sameOrigin: boolean;
    signupPage: boolean;
    signupForm: boolean;
    referrer: URL | null;
    formEvidence: {
      referrerKind:
        | "signup"
        | "login"
        | "origin-only"
        | "other"
        | "foreign"
        | "missing";
      hasPageBuild: boolean;
      methodMatches: boolean;
      sameOriginFetch: boolean;
      acceptsJson: boolean;
    };
  } {
    const referrer = URL.parse(request?.headers.get("referer") ?? "");
    const requestUrl = URL.parse(request?.url ?? "");
    const appOrigin = URL.parse(coreEnv.NEXT_PUBLIC_APP_URL)?.origin;
    const sameOrigin =
      referrer !== null &&
      (referrer.origin === requestUrl?.origin || referrer.origin === appOrigin);
    const signupPage =
      sameOrigin &&
      /^\/[a-z]{2}(?:-[a-zA-Z]+)?\/user\/signup\/?$/.test(referrer.pathname);
    // Skill and favorite pages open the signup form over themselves, and Safari
    // trims the Referer to the origin. Only our client sends the build header,
    // so with it every page of ours holds the form.
    const hasPageBuild =
      readPageBuildId(request?.headers.get(PAGE_BUILD_HEADER_NAME) ?? null) !==
      null;
    const ownPage = sameOrigin && hasPageBuild;
    const methodMatches = request?.method === method;
    const sameOriginFetch =
      request?.headers.get("sec-fetch-site") === "same-origin";
    const acceptsJson =
      request?.headers.get("accept")?.includes("application/json") === true;
    const signupForm =
      platform === Platform.NEXT_API &&
      (signupPage || ownPage) &&
      methodMatches &&
      sameOriginFetch &&
      acceptsJson;
    let referrerKind: ReturnType<
      typeof SignupRepository.parseSignupFormRequest
    >["formEvidence"]["referrerKind"] = "missing";
    if (referrer) {
      if (!sameOrigin) {
        referrerKind = "foreign";
      } else if (signupPage) {
        referrerKind = "signup";
      } else if (referrer.pathname === "/") {
        referrerKind = "origin-only";
      } else if (
        /^\/[a-z]{2}(?:-[a-zA-Z]+)?\/user\/login\/?$/.test(referrer.pathname)
      ) {
        referrerKind = "login";
      } else {
        referrerKind = "other";
      }
    }
    return {
      sameOrigin,
      signupPage,
      signupForm,
      referrer,
      formEvidence: {
        referrerKind,
        hasPageBuild,
        methodMatches,
        sameOriginFetch,
        acceptsJson,
      },
    };
  }

  /**
   * Register a new user
   * @param data - User registration data
   * @param user - User from JWT (public user for signup)
   * @param locale - User locale
   * @param logger - Logger instance for debugging and monitoring
   * @returns Success or error result
   */
  static async registerUser(
    data: SignupPostRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    platform: Platform,
    t: SignupT,
    request: NextRequest | undefined,
    deliver = sendSignupChallenge,
    checkDomain = signupDomainStatus,
  ): Promise<ResponseType<SignupPostResponseOutput>> {
    const startedAt = performance.now();
    let stage = "validateAddress";
    try {
      // Extract fields from flat structure
      const email = data.email;
      const password = data.password;
      const confirmPassword = data.confirmPassword;
      const privateName = data.privateName;
      const publicName = data.publicName;
      const subscribeToNewsletter =
        (data.subscribeToNewsletter ?? false) &&
        (await isModuleOn("newsletter"));
      const referralCode = data.referralCode;

      logger.debug("Starting signup", { email, platform });

      // Validate password match
      if (password !== confirmPassword) {
        logger.warn("Signup password confirmation rejected", {
          field: "confirmPassword",
          confirmationIsPrefix: password.startsWith(confirmPassword),
        });
        return withRouteFailureSource(
          fail({
            message: t("fields.confirmPassword.validation.mismatch"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          }),
          "handler-result",
          "signup-password-mismatch",
        );
      }

      const { sameOrigin, signupPage, signupForm, referrer, formEvidence } =
        SignupRepository.parseSignupFormRequest(platform, request, "POST");

      const checked = await SignupRepository.validateAddress(
        email,
        locale,
        logger,
        t,
        request,
        { platform, signupForm, ...formEvidence },
        checkDomain,
      );
      if (!checked.success) {
        const source = httpFailureSource(checked);
        const reason = source?.denialCode;
        if (reason === "signup-address-taken") {
          const recovered = await SignupRepository.recoverLostSignupResponse({
            email,
            password,
            leadId: user.leadId,
            callbackUrl: data.callbackUrl,
            locale,
            platform,
            logger,
            t,
            keepBrowserChats: request !== undefined && user.isPublic,
          });
          if (recovered) {
            return recovered;
          }
        }
        if (signupForm && reason === "signup-address-taken") {
          // The signup form shows the refusal and lets the visitor edit the
          // address or sign in.
          logger.info(OperationalOutcome.SIGNUP_ADDRESS_REFUSED, {
            reason,
            signupForm,
          });
          markHttpRefusalReported(checked);
        }
        return checked;
      }

      // Reject a bad referral code BEFORE the account exists — the user can fix
      // or clear it. Silently dropping it would cost their referrer the credit.
      const trimmedReferralCode = referralCode?.trim();
      if (trimmedReferralCode) {
        stage = "validateReferral";
        const { ReferralRepository } =
          await import("../../../referral/repository");
        const codeCheck = await ReferralRepository.validateReferralCode(
          trimmedReferralCode,
          logger,
          locale,
        );
        if (
          !codeCheck.success &&
          codeCheck.errorType.errorCode !==
            ErrorResponseTypes.INTERNAL_ERROR.errorCode
        ) {
          const urlCode = sameOrigin
            ? referrer?.searchParams.get("ref")?.trim()
            : undefined;
          const signupReferralContext = {
            ...formEvidence,
            lookupErrorKey: codeCheck.errorType.errorKey,
            requestPresent: request !== undefined,
            referrerPresent: referrer !== null,
            referrerRelationship:
              referrer === null
                ? "missing"
                : sameOrigin
                  ? "same-origin"
                  : "cross-origin",
            signupPage,
            submittedLength: trimmedReferralCode.length,
            trimmedInput: trimmedReferralCode !== referralCode,
            urlCodePresent: Boolean(urlCode),
            urlCodeMatchesSubmission: urlCode
              ? urlCode === trimmedReferralCode
              : null,
          };
          const response = withRouteFailureSource(
            fail({
              message: t("fields.referralCode.validation.invalid"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            }),
            "handler-result",
            "signup-referral-code-invalid",
            signupReferralContext,
          );
          // A person who entered a code can correct the optional field and
          // resubmit. An invalid prefilled code may point to a broken link.
          if (signupForm && !urlCode) {
            logger.info(OperationalOutcome.SIGNUP_REFERRAL_REFUSED, {
              signupReferralContext,
            });
            markHttpRefusalReported(response);
            return response;
          }
          logger.warn("Signup referral code rejected", {
            lookupErrorKey: codeCheck.errorType.errorKey,
            signupReferralContext,
          });
          return response;
        }
      }

      // Growth funnel: which page / flow this signup started from
      stage = "recordSignupPage";
      const { GrowthJourneyRepository } =
        await import("@/leads/growth/repository");
      await GrowthJourneyRepository.recordSignupAttempt(
        user.leadId,
        {
          formPath: GrowthJourneyRepository.pageOfRequest(request),
          callbackPath: safeCallbackPath(data.callbackUrl),
        },
        logger,
        GrowthJourneyRepository.deviceTypeOfRequest(request),
      );

      stage = "hashPassword";
      const passwordHash = await hashPassword(password);
      const pendingInput = {
        email,
        privateName,
        publicName,
        passwordHash,
        subscribeToNewsletter,
        referralCode: trimmedReferralCode,
        leadId: user.leadId,
        supportedSkillId: data.supportedSkillId,
        localFavorites: data.localFavorites,
        signupIp: SignupRepository.requestIp(request),
        locale,
        callbackUrl: safeCallbackPath(data.callbackUrl),
      };
      // The confirmation page has an explicit resend action. A repeated
      // registration can reopen it using the code already sent to this lead.
      stage = "resumeSignupChallenge";
      const resumed = await resumeSignupChallenge(pendingInput);
      const deferVerification = isSignupVerificationDeferred(email);
      if (resumed && deferVerification) {
        const completed = await SignupRepository.finishDeferredSignup(
          resumed,
          user,
          request,
          logger,
          platform,
          t,
        );
        return completed.success
          ? success({ ...completed.data, pendingId: resumed.id })
          : completed;
      }
      if (resumed) {
        logger.info(OperationalOutcome.SIGNUP_CHALLENGE_RESUMED, {
          codeAgeMs: Date.now() - resumed.sentAt.getTime(),
        });
        return success({
          pendingId: resumed.id,
          message: pendingStatus(
            resumed,
            t,
            "code",
            await hasRecipientDeliveryFailure(resumed.email),
          ).message,
        });
      }
      stage = "issueChallenge";
      const issued = await issueSignupChallenge(
        pendingInput,
        null,
        SignupRepository.requestIp(request),
        logger,
        t,
        deliver,
        undefined,
        undefined,
        deferVerification,
      );
      if (!issued.success) {
        return issued;
      }
      if (deferVerification) {
        const completed = await SignupRepository.finishDeferredSignup(
          issued.data,
          user,
          request,
          logger,
          platform,
          t,
        );
        return completed.success
          ? success({ ...completed.data, pendingId: issued.data.id })
          : completed;
      }
      return success({
        pendingId: issued.data.id,
        message: pendingStatus(issued.data, t).message,
      });
    } catch (error) {
      logger.error("Pending signup failed", {
        ...databaseFailureDiagnostics(
          error instanceof Error ? error : parseError(error),
        ),
        stage,
        elapsedMs: Math.round(performance.now() - startedAt),
      });
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static async validateAddress(
    email: string,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: SignupT,
    request: NextRequest | undefined,
    form: ReturnType<
      typeof SignupRepository.parseSignupFormRequest
    >["formEvidence"] & {
      platform: Platform;
      signupForm: boolean;
    },
    checkDomain = signupDomainStatus,
  ): Promise<ResponseType<void>> {
    const disposableByDomain = isDisposableEmail(email);
    const domain = emailDomain(email);
    let deliveryReason: UndeliverableDomainReason | undefined;
    const status = domain
      ? await checkDomain(domain, undefined, (reason) => {
          deliveryReason = reason;
        })
      : "undeliverable";
    if (disposableByDomain || status === "disposable") {
      await recordAntiFarmingEvent(
        {
          kind: "shadow_disposable_email",
          emailDomain: domain,
          subnet: SignupRepository.requestSubnet(request),
        },
        logger,
      );
    }

    // One address, one account. An alias of an existing inbox (gmail dots,
    // +tags) may sign up: it shares that account's free-credit pool
    // (credits/anti-farming/related-pool.ts) instead of being refused.
    const emailCheckResponse =
      await SignupRepository.checkEmailAvailabilityInternal(
        email,
        locale,
        logger,
      );
    if (!emailCheckResponse.success) {
      return emailCheckResponse;
    }
    if (emailCheckResponse.data) {
      return withRouteFailureSource(
        fail({
          message: t("errors.conflict.detail"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        "handler-result",
        "signup-address-taken",
        form,
      );
    }

    if (status === "undeliverable") {
      return withRouteFailureSource(
        fail({
          message: t("confirmation.domain"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
          // The visitor typed an address whose domain cannot receive mail: a
          // normal validation answer shown in the form, not an operational fault.
          expected: true,
        }),
        "handler-result",
        "signup-address-undeliverable",
        {
          deliveryReason:
            deliveryReason ?? (domain ? "unreported" : "invalid-domain"),
        },
      );
    }
    return success();
  }

  static async confirmation(
    data: SignupPatchRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    platform: Platform,
    t: SignupT,
    request: NextRequest | undefined,
    deliver = sendSignupChallenge,
    checkDomain = signupDomainStatus,
  ): Promise<ResponseType<SignupPatchResponseOutput>> {
    try {
      const { signupForm, formEvidence } =
        SignupRepository.parseSignupFormRequest(platform, request, "PATCH");
      if (data.token || data.code) {
        const claim = await consumeSignupChallenge(
          data,
          user.leadId,
          t,
          logger,
          {
            signupForm,
            callerPlatform: platform,
            requestDetail: request ? describeRequestForLog(request) : null,
          },
        );
        if (!claim.success) {
          // Invalid proofs are logged with their reason at the decision
          // point; this covers the rest (subnet limit, taken email).
          if (
            !hasReportedHttpRefusal(claim) &&
            claim.errorType.errorKey !==
              ErrorResponseTypes.INVALID_TOKEN_ERROR.errorKey
          ) {
            logger.warn("Signup confirmation refused", {
              challengeType: data.token ? "link" : "code",
              hasPendingId: Boolean(data.pendingId),
              errorKey: claim.errorType.errorKey,
              status: claim.errorType.errorCode,
            });
          }
          const failure = httpFailureSource(claim);
          const evidence =
            failure?.evidence &&
            typeof failure.evidence === "object" &&
            !Array.isArray(failure.evidence)
              ? failure.evidence
              : null;
          const codeDeliveryFailed =
            evidence !== null &&
            "codeDeliveryFailed" in evidence &&
            evidence.codeDeliveryFailed === true;
          if (
            signupForm &&
            data.code &&
            !data.token &&
            failure?.denialCode === "signup-challenge-mismatch" &&
            claim.message === t("confirmation.wrongCode") &&
            !codeDeliveryFailed
          ) {
            // The confirmation UI clears the mistyped code, displays the
            // localized retry message, and keeps code entry and resend ready.
            // Exhausted guesses, expired proofs, magic-link failures, failed
            // deliveries and external callers remain HTTP warnings.
            logger.info(OperationalOutcome.SIGNUP_CODE_MISMATCH, {
              attemptNumber:
                evidence !== null &&
                "attemptNumber" in evidence &&
                typeof evidence.attemptNumber === "number"
                  ? evidence.attemptNumber
                  : null,
            });
            markHttpRefusalReported(claim);
          }
          return claim;
        }
        return await SignupRepository.finishSignup(
          claim.data.pending,
          claim.data.userId,
          claim.data.visitorLeadId,
          user.isPublic ? user.leadId : null,
          request,
          logger,
          platform,
          t,
        );
      }
      if (!data.pendingId) {
        const scriptedOutcome = foreignScriptRejectionOutcome(
          httpCallerForLogger(logger),
        );
        const evidence = {
          resend: Boolean(data.resend),
          changeEmail: Boolean(data.newEmail),
          statusCheck: Boolean(data.includeConfirmedStatus),
          callerPlatform: platform,
          isPublic: user.isPublic,
          // Which fields the body carried: an empty-string token (magic
          // link opened without its #fragment) reads differently from a
          // body with no field at all.
          bodyFields: {
            token: data.token === undefined ? "absent" : "empty",
            code: data.code === undefined ? "absent" : "empty",
            newEmail: data.newEmail === undefined ? "absent" : "present",
            includeConfirmedStatus: data.includeConfirmedStatus,
          },
          refusalDetail: {
            leadFingerprint: createHash("sha256")
              .update(user.leadId)
              .digest("hex")
              .slice(0, 16),
            request: request ? describeRequestForLog(request) : null,
          },
        };
        if (scriptedOutcome === null) {
          logger.warn(
            "Signup confirmation requested without a pending signup id",
            evidence,
          );
        } else {
          logger.info(scriptedOutcome, {
            endpoint: "user/public/signup",
            ...evidence,
          });
        }
        const response = withRouteFailureSource(
          fail({
            message: t("confirmation.expired"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          }),
          "handler-result",
          "signup-confirmation-no-pending-id",
        );
        if (scriptedOutcome !== null) {
          markHttpRefusalReported(response);
        }
        return response;
      }
      const [row] = await db
        .select()
        .from(pendingSignups)
        .where(
          and(
            eq(pendingSignups.id, data.pendingId),
            eq(pendingSignups.leadId, user.leadId),
          ),
        );
      if (!row) {
        // Check only existence so diagnostics distinguish a stale signup from
        // a browser whose lead changed. Preserve the same public response.
        const existing = await db
          .select({ id: pendingSignups.id })
          .from(pendingSignups)
          .where(eq(pendingSignups.id, data.pendingId))
          .limit(1)
          .catch((error: Error) => {
            logger.warn(
              "Signup confirmation could not check pending row existence",
              {
                pendingId: data.pendingId,
                ...databaseFailureDiagnostics(error),
              },
            );
            return null;
          });
        let lastPendingEvent:
          | (typeof signupEvents.$inferSelect)["type"]
          | null = null;
        let pendingEventLookupFailed = false;
        let lastPendingEventAgeMs: number | null = null;
        if (existing?.length === 0) {
          // Confirmation consumes the pending row. The funnel event remains
          // when the original tab checks status after another tab confirms.
          const events = await db
            .select({
              type: signupEvents.type,
              occurredAt: signupEvents.occurredAt,
            })
            .from(signupEvents)
            .where(
              and(
                eq(signupEvents.leadId, user.leadId),
                eq(signupEvents.pendingId, data.pendingId),
              ),
            )
            .orderBy(desc(signupEvents.occurredAt))
            .limit(1)
            .catch((error: Error) => {
              logger.warn(
                "Signup confirmation could not read the latest signup event",
                {
                  pendingId: data.pendingId,
                  ...databaseFailureDiagnostics(error),
                },
              );
              return null;
            });
          lastPendingEvent = events?.[0]?.type ?? null;
          lastPendingEventAgeMs = events?.[0]
            ? Date.now() - events[0].occurredAt.getTime()
            : null;
          pendingEventLookupFailed = events === null;
        }
        const alreadyConfirmed = lastPendingEvent === SignupEventType.CONFIRMED;
        // Only status readers that can handle completion opt into this result.
        const reportsConfirmedStatus =
          alreadyConfirmed &&
          data.includeConfirmedStatus === true &&
          !data.resend &&
          !data.newEmail;
        // Another tab or device finished this signup. The status reader
        // can go directly to sign-in from this successful response.
        if (reportsConfirmedStatus) {
          logger.info(
            "Signup status reports confirmation completed elsewhere",
            {
              lastPendingEvent,
              lastPendingEventAgeMs,
            },
          );
          return success({
            address: "",
            message: t("confirmation.alreadyConfirmed"),
            alreadyConfirmed: true,
          });
        }
        const pendingLookup =
          existing === null
            ? "diagnostic-unavailable"
            : existing.length > 0
              ? "different-lead"
              : "missing-pending-row";
        const isHandledStatusPoll =
          !alreadyConfirmed &&
          signupForm &&
          data.includeConfirmedStatus === true &&
          !data.resend &&
          !data.newEmail &&
          !pendingEventLookupFailed &&
          (pendingLookup === "different-lead" ||
            pendingLookup === "missing-pending-row");
        const caller = httpCallerForLogger(logger);
        const scriptedOutcome =
          !alreadyConfirmed &&
          !pendingEventLookupFailed &&
          pendingLookup !== "diagnostic-unavailable"
            ? foreignScriptRejectionOutcome(caller)
            : null;
        if (!isHandledStatusPoll) {
          const evidence = {
            resend: Boolean(data.resend),
            changeEmail: Boolean(data.newEmail),
            statusCheck: Boolean(data.includeConfirmedStatus),
            callerPlatform: platform,
            signupForm,
            lastPendingEvent,
            lastPendingEventAgeMs,
            pendingEventLookupFailed,
            pendingLookup,
            ...(caller !== undefined && {
              occurrenceEvidence: refusalOccurrenceEvidence(caller),
            }),
            refusalDetail: {
              request: request ? describeRequestForLog(request) : null,
            },
          };
          if (scriptedOutcome === null) {
            logger.warn(
              "Signup confirmation has no pending signup for this lead",
              evidence,
            );
          } else {
            logger.info(scriptedOutcome, {
              endpoint: "user/public/signup",
              reason: "signup-confirmation-no-pending-row",
              ...evidence,
            });
          }
        }
        if (alreadyConfirmed) {
          return withRouteFailureSource(
            fail({
              message: t("confirmation.alreadyConfirmed"),
              errorType: ErrorResponseTypes.CONFLICT,
            }),
            "handler-result",
            "signup-confirmation-already-confirmed",
          );
        }
        const response = withRouteFailureSource(
          fail({
            message: t("confirmation.expired"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          }),
          "handler-result",
          "signup-confirmation-no-pending-row",
        );
        if (isHandledStatusPoll) {
          // A same-origin confirmation page status poll hit a stale or
          // other-lead pending id (e.g. reopened link in a fresh/incognito
          // browser). Ownership stays enforced, the generic 404 is unchanged,
          // and the UI stops polling and offers "Start again".
          logger.info(OperationalOutcome.SIGNUP_PENDING_UNAVAILABLE, {
            pendingLookup,
            lastPendingEvent,
            lastPendingEventAgeMs,
          });
        }
        if (isHandledStatusPoll || scriptedOutcome !== null) {
          markHttpRefusalReported(response);
        }
        return response;
      }
      if (!data.newEmail && isSignupVerificationDeferred(row.email)) {
        return await SignupRepository.finishDeferredSignup(
          row,
          user,
          request,
          logger,
          platform,
          t,
        );
      }
      if (!data.newEmail || data.newEmail === row.email) {
        const suppressed = await hasRecipientDeliveryFailure(row.email);
        if (suppressed || !data.resend) {
          return success(pendingStatus(row, t, "code", suppressed));
        }
      }
      if (data.newEmail && data.newEmail !== row.email) {
        const checked = await SignupRepository.validateAddress(
          data.newEmail,
          locale,
          logger,
          t,
          request,
          { platform, signupForm, ...formEvidence },
          checkDomain,
        );
        if (!checked.success) {
          const reason = httpFailureSource(checked)?.denialCode;
          if (signupForm && reason === "signup-address-taken") {
            // The confirmation form shows the refusal with edit and sign-in
            // recovery paths. External callers remain HTTP warnings.
            logger.info(OperationalOutcome.SIGNUP_ADDRESS_REFUSED, {
              reason,
              stage: "confirmation-change-email",
            });
            markHttpRefusalReported(checked);
          }
          return checked;
        }
      }
      const address = data.newEmail ?? row.email;
      const deferVerification = isSignupVerificationDeferred(address);
      const issued = await issueSignupChallenge(
        { ...row, email: address },
        row,
        SignupRepository.requestIp(request),
        logger,
        t,
        deliver,
        undefined,
        undefined,
        deferVerification,
      );
      if (!issued.success) {
        return issued;
      }
      return deferVerification
        ? await SignupRepository.finishDeferredSignup(
            issued.data,
            user,
            request,
            logger,
            platform,
            t,
          )
        : success(pendingStatus(issued.data, t));
    } catch (error) {
      logger.error("Signup confirmation failed", {
        errorType: parseError(error).name,
      });
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static async finishDeferredSignup(
    row: PendingSignup,
    user: JwtPayloadType,
    request: NextRequest | undefined,
    logger: EndpointLogger,
    platform: Platform,
    t: SignupT,
  ): Promise<ResponseType<SignupPatchResponseOutput>> {
    const claim = await consumeSignupChallenge(
      { pendingId: row.id },
      user.leadId,
      t,
      logger,
      {
        deferredTokenHash: row.tokenHash,
      },
    );
    return claim.success
      ? await SignupRepository.finishSignup(
          claim.data.pending,
          claim.data.userId,
          claim.data.visitorLeadId,
          user.isPublic ? user.leadId : null,
          request,
          logger,
          platform,
          t,
          true,
        )
      : claim;
  }

  private static async finishSignup(
    data: PendingSignup,
    userId: string,
    visitorLeadId: string,
    browserLeadId: string | null,
    request: NextRequest | undefined,
    logger: EndpointLogger,
    platform: Platform,
    t: SignupT,
    deferVerification = false,
  ): Promise<ResponseType<SignupPatchResponseOutput>> {
    const {
      email,
      leadId,
      locale,
      subscribeToNewsletter,
      referralCode: trimmedReferralCode,
    } = data;
    await SignupRepository.handleLeadConversion(
      email,
      leadId,
      userId,
      locale,
      logger,
    );
    const { LeadAuthRepository } =
      await import("next-vibe/identity/lead/device-auth");

    const { GuestHandoverRepository } =
      await import("next-vibe/agent/chat/guest-handover/repository");
    await GuestHandoverRepository.claim(leadId, userId, request, logger);

    // A guest who already confirmed the uncensored-model consent keeps it.
    const { UncensoredConsentRepository } =
      await import("next-vibe/agent/models/uncensored-consent/repository");
    await UncensoredConsentRepository.carryLeadConsentToUser(
      leadId,
      userId,
      logger,
    );

    // Growth funnel: the user inherits the lead's first/last-touch attribution
    const { GrowthJourneyRepository } =
      await import("@/leads/growth/repository");
    // A separate lead (the browser's lead already belongs to another account)
    // inherits the browser lead's attribution; the country comes from the
    // signup IP when the visit never recorded one.
    const { geoCountryForIp } = await import("@/leads/geo/lookup");
    await GrowthJourneyRepository.attachUser(leadId, userId, logger, {
      inheritFromLeadId: visitorLeadId,
      geoCountry: await geoCountryForIp(data.signupIp, logger).catch(
        () => null,
      ),
    });

    // Log-only farming signals (random plus-tag, name + browser cluster)
    const { recordSignupSignals } =
      await import("@/credits/anti-farming/signup-signals");
    await recordSignupSignals({ userId, email }, logger);
    if (data.signupIp) {
      void import("@/credits/anti-farming/related-pool")
        .then(({ resolveRelatedFreePool }) =>
          resolveRelatedFreePool(`user:${userId}`, logger),
        )
        .catch((error: Error) => {
          logger.warn(
            "Could not resolve free-credit sharing at signup",
            parseError(error),
          );
        });
    }

    // Link referral code if provided manually in form
    const { ReferralRepository } = await import("../../../referral/repository");
    if (trimmedReferralCode) {
      logger.debug("Linking manual referral code to lead", {
        referralCode: trimmedReferralCode,
        leadId: leadId,
      });
      const referralLink = await ReferralRepository.linkReferralToLead(
        leadId,
        trimmedReferralCode,
        logger,
        locale,
      );
      if (!referralLink.success) {
        // Code was valid moments ago — this is an infrastructure failure.
        logger.error("Failed to link referral code during signup", {
          userId: userId,
          leadId: leadId,
          referralCode: trimmedReferralCode,
          error: referralLink.message,
        });
      }
    }

    // Resolve skillCreatorUserId from lead.skillId (if it's a UUID → look up customSkills owner)
    let skillCreatorUserId: string | null = null;
    try {
      const { db: dbInstance } = await import("next-vibe/database");
      const { leads: leadsTable } = await import("next-vibe/identity/lead/db");
      const { eq: eqFn } = await import("drizzle-orm");
      const [leadRow] = await dbInstance
        .select({ skillId: leadsTable.skillId })
        .from(leadsTable)
        .where(eqFn(leadsTable.id, leadId))
        .limit(1);
      const skillId = leadRow?.skillId;
      if (skillId && /^[0-9a-f-]{36}$/i.test(skillId)) {
        // UUID skillId - look up the skill owner in customSkills
        const { customSkills } = await import("next-vibe/agent/skills/db");
        const [skill] = await dbInstance
          .select({ userId: customSkills.userId })
          .from(customSkills)
          .where(eqFn(customSkills.id, skillId))
          .limit(1);
        skillCreatorUserId = skill?.userId ?? null;
      }
      // If skillId is not a UUID (built-in skill), skillCreatorUserId stays null
    } catch (skillErr) {
      logger.warn("Failed to resolve skillCreatorUserId from lead.skillId", {
        error: String(skillErr),
      });
    }

    // Convert lead referral to user referral (Phase 2: make referral permanent)
    await ReferralRepository.convertLeadReferralToUser(
      userId,
      leadId,
      logger,
      locale,
      skillCreatorUserId,
    );

    // Initialize the account wallets from the lead link saved at signup.
    // The account pool resolver derives its lead wallets from those links on
    // every balance read (credits/pool-members.ts), so no lead list is passed.
    const { t: creditsT } = creditsScopedTranslation.scopedT(locale);
    const { CreditRepository } = await import("@/credits/repository");
    // The account and its lead link have committed together. The pool derives
    // from those links on every balance read if this eager merge fails.
    let mergeResult = await CreditRepository.mergePendingLeadWallets(
      userId,
      logger,
      creditsT,
      locale,
    );
    if (!mergeResult.success) {
      mergeResult = await CreditRepository.mergePendingLeadWallets(
        userId,
        logger,
        creditsT,
        locale,
      );
    }
    if (!mergeResult.success) {
      logger.error("Failed to merge lead wallets during signup", {
        userId,
        leadId,
        error: mergeResult.message,
      });
    }

    // Get primary leadId for user
    const leadIdResult = await LeadAuthRepository.getAuthenticatedUserLeadId(
      userId,
      leadId,
      locale,
      logger,
    );

    // Fetch user roles from DB to include in JWT
    const rolesResult = await UserRolesRepository.getUserRoles(
      userId,
      logger,
      locale,
    );
    // Default to CUSTOMER role if roles fetch fails
    const roles = rolesResult.success
      ? rolesResult.data
      : [UserPermissionRole.CUSTOMER];

    if (!rolesResult.success) {
      logger.warn(
        "Failed to fetch user roles for JWT after signup, using default CUSTOMER role",
        {
          userId: userId,
        },
      );
    }

    if (subscribeToNewsletter) {
      await SignupRepository.subscribeToNewsletterAtSignup(
        email,
        { id: userId, leadId: leadIdResult.leadId, roles },
        locale,
        logger,
        deferVerification,
      );
    }

    // Migrate local favorites from localStorage to DB (fire-and-forget, best-effort)
    if (data.localFavorites && data.localFavorites.length > 0) {
      try {
        const { FavoritesCreateRepository } =
          await import("next-vibe/agent/skills/favorites/create/repository");
        const { scopedTranslation: favoritesCreateScopedTranslation } =
          await import("next-vibe/agent/skills/favorites/create/i18n");
        const { t: favT } = favoritesCreateScopedTranslation.scopedT(locale);
        const userJwt: JwtPayloadType = {
          id: userId,
          isPublic: false as const,
          roles,
          leadId: leadIdResult.leadId,
        };
        // Same batch create as the onboarding seeder (companions first).
        const migrated = await FavoritesCreateRepository.createFavorites(
          data.localFavorites.map((fav) => ({
            skillId: fav.skillId,
            customVariantName: fav.customVariantName ?? null,
            modelSelection: fav.modelSelection ?? null,
            voiceModelSelection: fav.voiceModelSelection ?? null,
          })),
          userJwt,
          logger,
          favT,
          locale,
        );
        logger.debug("Local favorites migrated", {
          userId: userId,
          count: data.localFavorites.length,
          created: migrated.created.length,
          failed: migrated.failed.length,
        });
      } catch (favErr) {
        // Never block signup due to favorites migration failure
        logger.warn("Failed to migrate local favorites during signup", {
          userId: userId,
          error: String(favErr),
        });
      }
    }

    // Apply chosen skill attribution with overwrite (last wins before signup)
    if (
      data.supportedSkillId &&
      /^[0-9a-f-]{36}$/i.test(data.supportedSkillId)
    ) {
      try {
        const { LeadsRepository } =
          await import("next-vibe/identity/lead/repository");
        await LeadsRepository.updateLeadSkillId(
          leadIdResult.leadId,
          data.supportedSkillId,
          true, // overwrite - user explicitly chose this creator
          logger,
        );
      } catch (skillErr) {
        logger.warn("Failed to apply supportedSkillId during signup", {
          userId: userId,
          error: String(skillErr),
        });
      }
    }

    const sessionResponse = await SignupRepository.issueSignupSession({
      userId,
      leadId: leadIdResult.leadId,
      roles,
      platform,
      logger,
      locale,
      t,
    });
    if (!sessionResponse.success) {
      return sessionResponse;
    }

    return success({
      message: t(
        deferVerification ? "confirmation.doneDeferred" : "confirmation.done",
      ),
      address: email,
      redirectTo: safeCallbackPath(data.callbackUrl) ?? `/${locale}`,
      ...(request &&
        browserLeadId === visitorLeadId && {
          incognitoAccountId: userId,
        }),
    });
  }

  /**
   * Window during which a resent POST /user/public/signup from the same lead
   * and matching password can recover a lost session cookie from a deferred
   * signup whose first response dropped in transit (prod p8jkhGbpP2IoS0Ok).
   */
  private static readonly LOST_SIGNUP_RECOVERY_WINDOW_MS = 5 * 60 * 1000;

  private static async issueSignupSession({
    userId,
    leadId,
    roles,
    platform,
    logger,
    locale,
    t,
  }: {
    userId: string;
    leadId: string;
    roles: JwtPrivatePayloadType["roles"];
    platform: Platform;
    logger: EndpointLogger;
    locale: CountryLanguage;
    t: SignupT;
  }): Promise<ResponseType<void>> {
    const tokenPayload: JwtPrivatePayloadType = {
      id: userId,
      leadId,
      isPublic: false as const,
      roles,
    };

    const tokenResponse = await AuthRepository.signJwt(
      tokenPayload,
      logger,
      locale,
    );
    if (!tokenResponse.success) {
      // The account exists but the user is NOT signed in. Reporting success
      // would leave the client believing it is logged in — say so instead.
      logger.error("Failed to sign JWT token after signup", {
        userId,
        error: tokenResponse.message,
      });
      return fail({
        message: t("errors.autoLoginFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
        cause: tokenResponse,
      });
    }

    const expiresAt = new Date(
      Date.now() + AUTH_TOKEN_COOKIE_MAX_AGE_SECONDS * 1000,
    );
    const sessionResult = await SessionRepository.create(
      {
        userId,
        token: tokenResponse.data,
        kind: "interactive",
        expiresAt,
      },
      locale,
    );
    if (!sessionResult.success) {
      logger.error("Failed to create session after signup", {
        userId,
        error: sessionResult.message,
      });
      return fail({
        message: t("errors.autoLoginFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
        cause: sessionResult,
      });
    }

    const storeResult = await AuthRepository.storeAuthTokenForPlatform(
      tokenResponse.data,
      userId,
      leadId,
      platform,
      logger,
      locale,
    );
    if (!storeResult.success) {
      logger.error("Error storing auth token after signup", {
        userId,
        error: storeResult.message,
      });
      return fail({
        message: t("errors.autoLoginFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
        cause: storeResult,
      });
    }
    logger.debug("Auth token stored successfully after signup", {
      userId,
    });
    return success();
  }

  /**
   * When a resent POST /user/public/signup arrives after an earlier attempt
   * already created the account (deferred verification) and its Set-Cookie
   * response was lost on the network, re-issue the session only when the
   * caller proves all three: the account was created within the recovery
   * window, linked to this exact lead as its signup lead, and the password
   * matches.
   */
  private static async recoverLostSignupResponse({
    email,
    password,
    leadId,
    callbackUrl,
    locale,
    platform,
    logger,
    t,
    keepBrowserChats,
  }: {
    email: string;
    password: string;
    leadId: string;
    callbackUrl: string | undefined;
    locale: CountryLanguage;
    platform: Platform;
    logger: EndpointLogger;
    t: SignupT;
    keepBrowserChats: boolean;
  }): Promise<ResponseType<SignupPostResponseOutput> | null> {
    const [existing] = await db
      .select({
        id: users.id,
        email: users.email,
        passwordHash: users.password,
        emailVerified: users.emailVerified,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(caseFoldedEmailSql(), email.trim().toLowerCase()))
      .limit(1);
    if (
      !existing ||
      Date.now() - existing.createdAt.getTime() >
        SignupRepository.LOST_SIGNUP_RECOVERY_WINDOW_MS
    ) {
      return null;
    }
    const [signupLink] = await db
      .select({ leadId: userLeadLinks.leadId })
      .from(userLeadLinks)
      .where(
        and(
          eq(userLeadLinks.userId, existing.id),
          eq(userLeadLinks.leadId, leadId),
          eq(userLeadLinks.linkReason, "signup"),
        ),
      )
      .limit(1);
    if (!signupLink || !existing.passwordHash) {
      return null;
    }
    const passwordMatches = await verifyPassword(
      password,
      existing.passwordHash,
    );
    if (!passwordMatches) {
      return null;
    }

    const { LeadAuthRepository } =
      await import("next-vibe/identity/lead/device-auth");
    const leadIdResult = await LeadAuthRepository.getAuthenticatedUserLeadId(
      existing.id,
      leadId,
      locale,
      logger,
    );
    const rolesResult = await UserRolesRepository.getUserRoles(
      existing.id,
      logger,
      locale,
    );
    const roles = rolesResult.success
      ? rolesResult.data
      : [UserPermissionRole.CUSTOMER];
    const sessionResponse = await SignupRepository.issueSignupSession({
      userId: existing.id,
      leadId: leadIdResult.leadId,
      roles,
      platform,
      logger,
      locale,
      t,
    });
    if (!sessionResponse.success) {
      return sessionResponse;
    }
    return success({
      pendingId: existing.id,
      message: t(
        existing.emailVerified
          ? "confirmation.done"
          : "confirmation.doneDeferred",
      ),
      address: existing.email,
      redirectTo: safeCallbackPath(callbackUrl) ?? `/${locale}`,
      ...(keepBrowserChats && { incognitoAccountId: existing.id }),
    });
  }

  /**
   * Apply the saved newsletter opt-in to the address just confirmed. The mail
   * with the code said that it confirms the newsletter too, so nobody has to
   * click a second one. An account in a shared free pool still has to, and one
   * of a signup wave gets neither the bonus nor a mail. An address that was
   * not confirmed (deferred delivery) keeps an unconfirmed subscription.
   */
  static async subscribeToNewsletterAtSignup(
    email: string,
    account: { id: string; leadId: string; roles: JwtPayloadType["roles"] },
    locale: CountryLanguage,
    logger: EndpointLogger,
    deferVerification = false,
  ): Promise<void> {
    try {
      const { NewsletterSubscribeRepository } =
        await import("@/newsletter/subscribe/repository");
      const { scopedTranslation: subscribeScopedTranslation } =
        await import("@/newsletter/subscribe/i18n");
      const { t: subscribeT } = subscribeScopedTranslation.scopedT(locale);
      const subscribed = await NewsletterSubscribeRepository.subscribe(
        { email },
        {
          id: account.id,
          leadId: account.leadId,
          isPublic: false as const,
          roles: account.roles,
        },
        locale,
        logger,
        subscribeT,
      );
      if (!subscribed.success) {
        logger.error("Signup: newsletter opt-in could not be subscribed", {
          userId: account.id,
          error: subscribed.message,
        });
        return;
      }
      if (
        !deferVerification &&
        (await SignupRepository.confirmNewsletterWithSignup(
          email,
          account.id,
          logger,
        ))
      ) {
        return;
      }
      if (deferVerification || isSignupVerificationDeferred(email)) {
        logger.info("Signup: newsletter welcome email deferred for domain", {
          userId: account.id,
          subscriptionId: subscribed.data.subscriptionId,
        });
        return;
      }
      const { sendNewsletterWelcomeMail } =
        await import("@/newsletter/subscribe/welcome-mail");
      await sendNewsletterWelcomeMail(
        {
          email,
          subscriptionId: subscribed.data.subscriptionId,
          leadId: account.leadId,
          userId: account.id,
        },
        locale,
        logger,
      );
      logger.debug("Signup: newsletter opt-in subscribed", {
        userId: account.id,
        subscriptionId: subscribed.data.subscriptionId,
        creditBonus: subscribed.data.creditBonus,
      });
    } catch (error) {
      logger.error("Signup: newsletter opt-in failed", {
        userId: account.id,
        error: parseError(error).message,
      });
    }
  }

  /** False leaves the subscription waiting for the click in its own mail. */
  private static async confirmNewsletterWithSignup(
    email: string,
    userId: string,
    logger: EndpointLogger,
  ): Promise<boolean> {
    const { signedUpInWave } =
      await import("@/credits/anti-farming/signup-waves/members");
    const { resolveRelatedFreePool } =
      await import("@/credits/anti-farming/related-pool");
    const member = `user:${userId}`;
    const pool = await resolveRelatedFreePool(member, logger);
    // An account that shares with nobody is its own pool.
    if (
      (pool && pool.anchor !== member) ||
      (await signedUpInWave(userId, logger))
    ) {
      return false;
    }
    const { NewsletterConfirmRepository } =
      await import("@/newsletter/confirm/repository");
    return await NewsletterConfirmRepository.confirmForVerifiedAccount(
      { userId, email },
      logger,
    );
  }

  /** Client subnet key (IPv4 /24, IPv6 /64) from proxy headers, or null */
  private static requestIp(request: NextRequest | undefined): string | null {
    return (
      request?.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request?.headers.get("x-real-ip")?.trim() ||
      null
    );
  }

  private static requestSubnet(
    request: NextRequest | undefined,
  ): string | null {
    return ipSubnetKey(SignupRepository.requestIp(request));
  }

  /**
   * Internal helper: Check if this exact address (case-folded) is registered
   * @param email - Email to check
   * @param logger - Logger instance
   * @returns The existing account's email when taken, else null
   */
  private static async checkEmailAvailabilityInternal(
    email: string,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<ResponseType<string | null>> {
    try {
      const existing = await findUserByEmail(email, null);
      if (existing) {
        logger.debug("Email taken", { emailDomain: emailDomain(email) });
      }
      return success(existing ? existing.email : null);
    } catch (error) {
      logger.error("Error checking email registration", parseError(error));
      const { t: checkErrT } = signupScopedTranslation.scopedT(locale);
      return fail({
        message: checkErrT("emailCheck.errors.internal.title", {
          error: parseError(error).message,
          email,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Handle lead conversion when user signs up
   * @param email - User email
   * @param leadId - Lead ID from tracking if available
   * @param userId - Created user ID
   * @param logger - Logger instance
   */
  private static async handleLeadConversion(
    email: string,
    leadId: string,
    userId: string,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<void> {
    try {
      logger.debug("Converting lead during user signup", {
        leadId,
        email,
        userId,
      });

      // Convert lead with both email (for anonymous leads) and userId (for user relationship)
      const { t: leadsT } = leadsScopedTranslation.scopedT(locale);
      const { LeadsRepository } =
        await import("next-vibe/identity/lead/repository");
      const convertResult = await LeadsRepository.convertLead(
        leadId,
        { email, userId, completeSignup: true },
        logger,
        leadsT,
      );

      if (convertResult.success) {
        logger.debug("Lead conversion completed successfully", {
          leadId,
          email,
          userId,
          convertedLead: convertResult.data,
        });
      } else {
        logger.error("Lead conversion failed", {
          leadId,
          email,
          userId,
          error: convertResult.message,
          errorType: convertResult.errorType,
        });
      }
    } catch (error) {
      // Don't fail user registration if lead conversion fails
      logger.error("Lead conversion failed", {
        email,
        userId,
        leadId,
        error: parseError(error).message,
      });
    }
  }
}
