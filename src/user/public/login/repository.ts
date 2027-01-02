/**
 * Login repository implementation
 * Handles user authentication
 */
import "server-only";

import { and, desc, eq, gt, isNull, or, sql } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import { type CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { verifyPassword } from "next-vibe/identity/auth/password";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import type {
  JwtPrivatePayloadType,
  JWTPublicPayloadType,
} from "next-vibe/identity/auth/types";
import { isDefaultAdminPassword } from "next-vibe/identity/default-admin-password";
import { identityEnv } from "next-vibe/identity/env";
import { FirstAdminRepository } from "next-vibe/identity/first-admin";
import type { LeadsT } from "next-vibe/identity/lead/i18n";
import { scopedTranslation as leadsScopedTranslation } from "next-vibe/identity/lead/i18n";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { UserRolesRepository } from "next-vibe/identity/roles/repository";
import { loginSessionKind } from "next-vibe/identity/session/issuance";
import { SessionRepository } from "next-vibe/identity/session/repository";
import { isInstallerManagedLocalCopy } from "next-vibe/identity/setup-state";
import { loginAttempts, users } from "next-vibe/identity/user/db";
import { canUseAccountWithEmail } from "next-vibe/identity/user/email-access";
import { UserDetailLevel } from "next-vibe/identity/user/enum";
import { UserRepository } from "next-vibe/identity/user/repository";
import { foreignScriptRejectionOutcome } from "next-vibe/logger/http-refusal";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  hasReportedHttpRefusal,
  httpCallerForLogger,
  httpFailureSource,
  markHttpRefusalReported,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import { isInstallerLoginOrigin } from "next-vibe/platforms/electron/installer/protocol";
import { claimInstallerGrant } from "next-vibe/platforms/electron/installer/sign-in-grant";
import { Platform } from "next-vibe/platforms/platforms";
import type { NextRequest } from "next-vibe/ui/lib/request";

import { AUTH_TOKEN_COOKIE_MAX_AGE_SECONDS } from "@/env/constants";
import { hasRecipientDeliveryFailure } from "@/messenger/messages/recipient-delivery";

import { scopedTranslation as creditsScopedTranslation } from "../../../credits/i18n";
import { SignupBounceReason } from "../signup/bounce-reason";
import { readDeliveryPolicyReceipt } from "../signup/bounces/provider-block";
import { pendingSignups } from "../signup/db";
import { scopedTranslation as signupTranslation } from "../signup/i18n";
import { isHeld, issueSignupChallenge, pendingStatus } from "../signup/pending";
import {
  claimAccountCode,
  requestAccountChallenge,
} from "../verify-email/account-challenge";
import { scopedTranslation as verifyTranslation } from "../verify-email/i18n";
import { VerifyEmailRepository } from "../verify-email/repository";
import type {
  LoginPostRequestOutput,
  LoginPostResponseOutput,
} from "./definition";
import type { LoginT, LoginTranslationKey } from "./i18n";
import { scopedTranslation } from "./i18n";
import type {
  LoginOptionsGetRequestOutput,
  LoginOptionsGetResponseOutput,
} from "./options/definition";

export interface LoginOptions {
  allowPasswordAuth: boolean;
  allowSocialAuth: boolean;
  maxAttempts: number;
  requireTwoFactor: boolean;
  socialProviders: Array<{
    enabled: boolean;
    name: LoginTranslationKey;
    providers: string[];
  }>;
}

/**
 * Login repository implementation
 */
export class LoginRepository {
  /**
   * DB-backed rate limiting constants.
   * An account is locked when MAX_FAILED_ATTEMPTS failures exist within WINDOW_MS
   * (wrong passwords only since the account has its present password and address).
   */
  private static readonly MAX_FAILED_ATTEMPTS = 5;
  private static readonly WINDOW_MS = 15 * 60 * 1000; // 15 minutes

  /**
   * A pre-computed Argon2id hash of a random placeholder used to normalise
   * timing for non-existent email lookups (prevents user-enumeration via timing).
   * Generated once; value is never compared to real user data.
   */
  private static dummyHash: string | null = null;
  private static async getDummyHash(): Promise<string> {
    if (!LoginRepository.dummyHash) {
      const { hashPassword } = await import("next-vibe/identity/auth/password");
      LoginRepository.dummyHash = await hashPassword(
        "__dummy_constant_time_placeholder__",
      );
    }
    return LoginRepository.dummyHash;
  }
  /**
   * Login a user with email and password
   * @param email - User email
   * @param password - User password
   * @param rememberMe - Whether to extend session duration
   * @param leadId - Lead ID for tracking conversion
   * @param logger - Logger instance for debugging and monitoring
   * @returns Login response with user session
   */
  static async login(
    data: LoginPostRequestOutput,
    user: JWTPublicPayloadType,
    locale: CountryLanguage,
    request: NextRequest | undefined,
    logger: EndpointLogger,
    platform: Platform,
    t: LoginT,
    deliver?: Parameters<typeof requestAccountChallenge>[4],
  ): Promise<ResponseType<LoginPostResponseOutput>> {
    // The lockout reads the failure count before the password check and
    // records the result after it. Attempts for one email or one address run
    // one at a time on this node, so a burst of parallel guesses cannot all
    // pass the check before the first failure is recorded.
    const ipAddress = request
      ? request.headers.get("x-forwarded-for") ||
        request.headers.get("x-real-ip") ||
        "unknown"
      : "cli";
    return LoginRepository.serialized(`email:${data.email.toLowerCase()}`, () =>
      LoginRepository.serialized(`ip:${ipAddress}`, () =>
        LoginRepository.attemptLogin(
          data,
          user,
          locale,
          request,
          logger,
          platform,
          t,
          deliver,
        ),
      ),
    );
  }

  /** Tail of the queue of in-flight login attempts per email / address. */
  private static readonly attemptQueues = new Map<string, Promise<void>>();

  /** Run `work` after every earlier attempt queued under `key` has settled. */
  static async serialized<T>(key: string, work: () => Promise<T>): Promise<T> {
    const previous =
      LoginRepository.attemptQueues.get(key) ?? Promise.resolve();
    const done = Promise.withResolvers<void>();
    const tail = previous.then(() => done.promise);
    LoginRepository.attemptQueues.set(key, tail);
    await previous;
    try {
      return await work();
    } finally {
      done.resolve();
      if (LoginRepository.attemptQueues.get(key) === tail) {
        LoginRepository.attemptQueues.delete(key);
      }
    }
  }

  private static async attemptLogin(
    data: LoginPostRequestOutput,
    user: JWTPublicPayloadType,
    locale: CountryLanguage,
    request: NextRequest | undefined,
    logger: EndpointLogger,
    platform: Platform,
    t: LoginT,
    deliver?: Parameters<typeof requestAccountChallenge>[4],
  ): Promise<ResponseType<LoginPostResponseOutput>> {
    // Extract data from request
    const { email, installerGrant } = data;
    const rememberMe = installerGrant ? false : data.rememberMe;
    const leadsT = leadsScopedTranslation.scopedT(locale).t;

    // Get leadId from user prop (JWT payload) - must be present
    const leadId = user.leadId;
    if (!leadId) {
      return withRouteFailureSource(
        fail({
          message: t("errors.invalid_credentials"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        }),
        "handler-result",
        "login-missing-lead",
      );
    }

    // Get client IP for security monitoring from request headers
    // In CLI context, request may be undefined
    const ipAddress = request
      ? request.headers.get("x-forwarded-for") ||
        request.headers.get("x-real-ip") ||
        "unknown"
      : "cli";
    try {
      logger.debug("Login attempt", { email });

      // DB-backed rate limiting - safe across restarts and load-balanced instances
      const lockout = await this.readAccountLockout(email, ipAddress);
      if (lockout) {
        logger.debug("Login failed: Account locked", { email });
        const auditRecorded = await this.recordAttemptDb(
          email,
          ipAddress,
          false,
          true,
        );
        const response = withRouteFailureSource(
          fail({
            message: t(
              lockout.resetHelps
                ? "errors.account_locked"
                : "errors.account_locked_wait",
              { minutes: lockout.minutesLeft },
            ),
            errorType: ErrorResponseTypes.FORBIDDEN,
          }),
          "handler-result",
          "login-account-locked",
          { ...lockout.evidence, auditRecorded },
        );
        // The lockout is the designed answer to repeated wrong passwords for
        // this email or from this address (prod 2026-12-08 asGDx9: four wrong
        // passwords on a phone, then three tries while locked). The form shows
        // how long it lasts and the attempt is audited. Scripts and failed audit writes keep the warning.
        if (
          auditRecorded &&
          platform === Platform.NEXT_API &&
          request?.headers.get("sec-fetch-site") === "same-origin" &&
          (request.headers.get("accept")?.includes("application/json") ?? false)
        ) {
          logger.info(OperationalOutcome.LOGIN_ACCOUNT_LOCKED_REFUSED, {
            ...lockout.evidence,
            auditRecorded,
          });
          markHttpRefusalReported(response);
        }
        return response;
      }

      // A local installer grant substitutes only for typing the configured
      // password. The usual password check still rejects stale credentials.
      let password = data.password;
      if (installerGrant) {
        const origin = request?.headers.get("origin");
        if (
          platform !== Platform.NEXT_API ||
          !origin ||
          !isInstallerLoginOrigin(origin) ||
          !request ||
          request.headers.get("sec-fetch-site") !== "same-origin" ||
          request.headers.has("authorization") ||
          request.nextUrl.origin !== origin ||
          data.peerCredential ||
          data.resendPending ||
          !isInstallerManagedLocalCopy({
            nodeEnv: coreEnv.NODE_ENV,
            vibeMode: coreEnv.NEXT_PUBLIC_VIBE_MODE,
            setupState: identityEnv.VIBE_SETUP_STATE,
            devQuickLogin: identityEnv.VIBE_DEV_QUICK_LOGIN,
          }) ||
          email !== identityEnv.VIBE_ADMIN_USER_EMAIL.trim().toLowerCase() ||
          isDefaultAdminPassword(identityEnv.VIBE_ADMIN_USER_PASSWORD) ||
          !(await claimInstallerGrant(
            coreEnv.PROJECT_ROOT ?? process.cwd(),
            origin,
            email,
            password,
          ))
        ) {
          return fail({
            message: t("errors.invalid_credentials"),
            errorType: ErrorResponseTypes.UNAUTHORIZED,
          });
        }
        password = identityEnv.VIBE_ADMIN_USER_PASSWORD;
      }

      // Fetch user + password hash in one query.
      // We intentionally do this BEFORE checking user existence so that
      // the Argon2 verification below always runs - preventing timing-based
      // user enumeration (non-existent users get a dummy hash and take the
      // same ~500ms as real users with a wrong password).
      const userRow = await db
        .select({
          password: users.password,
          id: users.id,
          emailVerified: users.emailVerified,
          emailAccess: canUseAccountWithEmail(),
          privateName: users.privateName,
          isBanned: users.isBanned,
          isActive: users.isActive,
          createdAt: users.createdAt,
        })
        .from(users)
        .where(eq(users.email, email))
        .then((rows) => rows[0]);

      const [pending] =
        userRow || installerGrant
          ? []
          : await db
              .select()
              .from(pendingSignups)
              .where(eq(pendingSignups.email, email))
              .orderBy(
                desc(eq(pendingSignups.leadId, leadId)),
                desc(pendingSignups.sentAt),
              )
              .limit(1);
      const storedHash =
        userRow?.password ??
        pending?.passwordHash ??
        (await LoginRepository.getDummyHash());

      // Always run Argon2 - constant-time regardless of whether user exists
      const isPasswordValid = await verifyPassword(password, storedHash);

      // Everybody knows the passwords the app ships with. An administrator who
      // still has one sets an own password first, with the code of the server.
      if (userRow && isPasswordValid && isDefaultAdminPassword(password)) {
        const roles = await UserRolesRepository.getUserRoles(
          userRow.id,
          logger,
          locale,
        );
        if (!roles.success || roles.data.includes(UserPermissionRole.ADMIN)) {
          logger.info(
            "Login refused: the administrator has a shipped password",
          );
          const response = withRouteFailureSource(
            (await FirstAdminRepository.isOpen())
              ? fail({
                  message: t("errors.shippedPassword"),
                  errorType: ErrorResponseTypes.PERMISSION_DENIED,
                })
              : fail({
                  message: t("errors.shippedPasswordReset"),
                  errorType: ErrorResponseTypes.FORBIDDEN,
                }),
            "handler-result",
            "login-shipped-password",
          );
          markHttpRefusalReported(response);
          return response;
        }
      }

      if (!userRow && pending && isPasswordValid) {
        const browser =
          request?.headers.get("sec-fetch-site") === "same-origin";
        const signupT = signupTranslation.scopedT(locale).t;
        const expired = pending.expiresAt.getTime() <= Date.now();
        const suppressed = await hasRecipientDeliveryFailure(pending.email);
        const originalMailAccepted =
          !!pending.messageId &&
          !pending.bounced &&
          !pending.deliveryFailed &&
          !suppressed;
        // When a browser user returns with the right password after their
        // original accepted confirmation link expired, issue a fresh link
        // immediately instead of pointing them at a dead email.
        const autoResendExpired =
          !data.resendPending && browser && expired && originalMailAccepted;
        if (suppressed || (!data.resendPending && !autoResendExpired)) {
          // The confirmation mail never arrived: the recipient's provider
          // bounced it or our send failed. "Confirm your email" points at a
          // mail that does not exist (prod ziNLKxzWuIyAuJzL 2026-12-07: an
          // expired, bounced signup kept getting it). Name the undeliverable
          // address so the user can fix it or sign up with another one.
          const undeliverable =
            pending.bounced || pending.deliveryFailed || suppressed;
          const policyReceipt =
            pending.bounced &&
            pending.bounceReason === SignupBounceReason.POLICY &&
            pending.messageId
              ? await readDeliveryPolicyReceipt(
                  pending.email,
                  pending.messageId,
                  pending.id,
                  logger,
                )
              : null;
          const response = withRouteFailureSource(
            fail({
              message: undeliverable
                ? pendingStatus(pending, signupT, "code", suppressed).message
                : t("errors.pendingEmail"),
              errorType: ErrorResponseTypes.CONFLICT,
            }),
            "handler-result",
            "login-signup-pending",
            {
              expired,
              mailAccepted: originalMailAccepted,
              hasMailMessageId: Boolean(pending.messageId),
              bounced: pending.bounced,
              bounceReason: pending.bounceReason,
              deliveryFailed: pending.deliveryFailed,
              ...(policyReceipt ? { policyReceipt } : {}),
            },
          );
          if (suppressed) {
            markHttpRefusalReported(response);
          } else if (browser && !expired && originalMailAccepted) {
            logger.info("Login awaiting signup confirmation", {
              expired,
              mailAccepted: originalMailAccepted,
            });
            markHttpRefusalReported(response);
          } else if (
            browser &&
            pending.bounced &&
            !pending.deliveryFailed &&
            (pending.bounceReason === SignupBounceReason.MAILBOX_MISSING ||
              pending.bounceReason === SignupBounceReason.MAILBOX_FULL)
          ) {
            // The recipient's provider reported the mailbox missing or full:
            // the address, not our sending, keeps this signup unconfirmed.
            // Policy and unclassified bounces and our own send failures stay
            // visible: those can mean our mail is being blocked.
            logger.info("Login refused: signup confirmation mailbox bounced", {
              expired,
              bounced: pending.bounced,
              bounceReason: pending.bounceReason,
              deliveryFailed: pending.deliveryFailed,
            });
            markHttpRefusalReported(response);
          }
          return response;
        }
        const issued = await issueSignupChallenge(
          pending,
          pending,
          request?.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
            request?.headers.get("x-real-ip") ||
            null,
          logger,
          signupT,
        );
        // A rotated challenge can be saved even if the mail send failed.
        const mailAccepted =
          issued.success &&
          !!issued.data.messageId &&
          !issued.data.bounced &&
          !issued.data.deliveryFailed;
        const held = issued.success && isHeld(issued.data);
        const response = withRouteFailureSource(
          fail({
            message: issued.success
              ? pendingStatus(issued.data, signupT, "link").message
              : issued.message,
            errorType: ErrorResponseTypes.CONFLICT,
          }),
          "handler-result",
          mailAccepted
            ? "login-signup-pending-link-resent"
            : held
              ? "login-signup-pending-held"
              : issued.success
                ? "login-signup-pending-link-delivery-failed"
                : "login-signup-pending-resend-refused",
          {
            mailAccepted,
            challengeRotated: issued.success,
            ...(issued.success
              ? {
                  hasMailMessageId: Boolean(issued.data.messageId),
                  bounced: issued.data.bounced,
                  bounceReason: issued.data.bounceReason,
                  deliveryFailed: issued.data.deliveryFailed,
                }
              : {}),
            ...(autoResendExpired ? { autoResentExpired: true } : {}),
          },
        );
        if (browser && mailAccepted) {
          logger.info("Login signup confirmation link resent", {
            mailAccepted,
            ...(autoResendExpired ? { autoResentExpired: true } : {}),
          });
          markHttpRefusalReported(response);
        } else if (
          held ||
          (browser && !issued.success && hasReportedHttpRefusal(issued))
        ) {
          // The resend cooldown after an accepted mail: issueSignupChallenge
          // recorded it with its retry evidence (same request).
          markHttpRefusalReported(response);
        }
        return response;
      }
      if (!userRow || !isPasswordValid) {
        logger.debug("Login failed: Invalid credentials", { email });
        const reason = userRow
          ? "wrong_password"
          : pending
            ? "pending_signup_password_mismatch"
            : "no_account";
        // The reply stays generic to prevent account enumeration.
        const credentialEvidence = {
          browserPageRequest:
            request?.headers.get("sec-fetch-site") === "same-origin",
          requestedJson:
            request?.headers.get("accept")?.includes("application/json") ??
            false,
          hasPendingSignup: Boolean(pending),
          pendingLeadMatches: pending ? pending.leadId === leadId : null,
          attemptedResendWithoutPending:
            Boolean(data.resendPending) && !pending,
          pendingSignupExpired: pending
            ? pending.expiresAt.getTime() <= Date.now()
            : null,
          pendingSignupBounced: pending?.bounced ?? null,
          pendingSignupDeliveryFailed: pending?.deliveryFailed ?? null,
          requestedPendingResend: data.resendPending ?? false,
          emailVerified: userRow?.emailVerified ?? null,
          isBanned: userRow?.isBanned ?? null,
          isActive: userRow?.isActive ?? null,
          accountAgeDays: userRow
            ? Math.floor(
                (Date.now() - userRow.createdAt.getTime()) / 86_400_000,
              )
            : null,
          locale,
        };
        const auditRecorded = await this.recordAttemptDb(
          email,
          ipAddress,
          false,
          false,
        );
        const response = withRouteFailureSource(
          fail({
            message: t("errors.invalid_credentials"),
            errorType: ErrorResponseTypes.UNAUTHORIZED,
          }),
          "handler-result",
          `login-${reason}`,
          credentialEvidence,
        );
        // The credentials form shows this generic refusal and allows immediate
        // correction, password reset or signup. Keep challenge
        // failures, unverified clients and failed audit writes visible.
        if (
          auditRecorded &&
          platform === Platform.NEXT_API &&
          credentialEvidence.browserPageRequest &&
          credentialEvidence.requestedJson &&
          !data.resendPending &&
          !data.emailCode &&
          !data.twoFactorCode
        ) {
          logger.info(OperationalOutcome.LOGIN_CREDENTIALS_REFUSED, { reason });
          markHttpRefusalReported(response);
          return response;
        }
        // A script posing as Chrome (no fetch metadata, origin, referer or
        // page build header) or curl and similar HTTP tools guessing
        // credentials got the same audited refusal; the edge refusal guard
        // rate limits it (prod YEteEoiMTgsDB4BY / Jg50Z2CJQYIZoaQU). Real
        // browsers, the native app and the CLI keep the warning.
        const caller =
          platform === Platform.NEXT_API
            ? httpCallerForLogger(logger)
            : undefined;
        const scriptedOutcome = foreignScriptRejectionOutcome(caller);
        if (
          auditRecorded &&
          caller !== undefined &&
          scriptedOutcome !== null &&
          !data.resendPending &&
          !data.emailCode &&
          !data.twoFactorCode
        ) {
          logger.info(scriptedOutcome, {
            endpoint: "user/public/login/POST",
            reason,
            loginStage: "password-check",
            httpCaller: caller,
          });
          markHttpRefusalReported(response);
          return response;
        }
        // Any other client of ours (the native app, an old Safari without
        // fetch metadata, the CLI) whose user typed a wrong password or an
        // unknown address got the same generic refusal; the attempt is in
        // the login audit and the lockout counts it (prod g5SU1mWhalyytkN- /
        // YEteEoiMTgsDB4BY: next-api calls without fetch metadata). Counted
        // with its client evidence. Resend and code flows
        // and a failed audit write stay warnings.
        const handledRefusal =
          auditRecorded &&
          !data.resendPending &&
          !data.emailCode &&
          !data.twoFactorCode;
        const logRefusal = handledRefusal
          ? logger.info.bind(logger)
          : logger.warn.bind(logger);
        logRefusal(
          handledRefusal
            ? OperationalOutcome.LOGIN_CREDENTIALS_REFUSED
            : "Login failed: invalid credentials",
          {
            reason,
            loginStage: "password-check",
            platform,
            refusalDetail: { ...credentialEvidence, auditRecorded },
            ...(caller !== undefined ? { httpCaller: caller } : {}),
          },
        );
        // This warning is the record of the refusal; without the mark the
        // HTTP layer logged the same request a second time as "API Error:
        // request refused [errorTypes.unauthorized / 403]" (prod 782820d0 +
        // 25205ca0, 2ab35f3b + 416b3a27: identical counts and timestamps).
        markHttpRefusalReported(response);
        return response;
      }

      // Suspended (banned) or deactivated accounts never get a session.
      // Checked after the password so it reveals nothing to a guesser.
      if (userRow.isBanned || !userRow.isActive) {
        const suspendedEvidence = {
          browserPageRequest:
            request?.headers.get("sec-fetch-site") === "same-origin",
          requestedJson:
            request?.headers.get("accept")?.includes("application/json") ??
            false,
          isBanned: userRow.isBanned,
          isActive: userRow.isActive,
        };
        const auditRecorded = await this.recordAttemptDb(
          email,
          ipAddress,
          false,
          false,
        );
        const response = withRouteFailureSource(
          fail({
            message: t("errors.account_suspended"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          }),
          "handler-result",
          "login-account-suspended",
          suspendedEvidence,
        );
        // Same-origin browser form login attempts for a suspended account are
        // audited in login_attempts and shown localized errors.account_suspended.
        // Keep non-browser/script callers and failed audit writes at warn.
        if (
          auditRecorded &&
          platform === Platform.NEXT_API &&
          suspendedEvidence.browserPageRequest &&
          suspendedEvidence.requestedJson
        ) {
          logger.info(OperationalOutcome.LOGIN_ACCOUNT_SUSPENDED_REFUSED, {
            isBanned: userRow.isBanned,
            isActive: userRow.isActive,
          });
          markHttpRefusalReported(response);
          return response;
        }
        logger.warn("Login refused: account suspended", {
          userId: userRow.id,
          isBanned: userRow.isBanned,
          isActive: userRow.isActive,
          platform,
          refusalDetail: { ...suspendedEvidence, auditRecorded },
        });
        markHttpRefusalReported(response);
        return response;
      }

      if (!userRow.emailAccess) {
        if (installerGrant) {
          return fail({
            message: t("errors.invalid_credentials"),
            errorType: ErrorResponseTypes.UNAUTHORIZED,
          });
        }
        if (!data.emailCode) {
          const issued = await requestAccountChallenge(
            { id: userRow.id, privateName: userRow.privateName, email, leadId },
            data.resendPending ? "resend" : "login",
            locale,
            logger,
            deliver,
          );
          // Keep the email step open on a delivery error or cooldown so that
          // the person can retry explicitly without submitting another password.
          return withRouteFailureSource(
            fail({
              message: issued.success
                ? verifyTranslation
                    .scopedT(locale)
                    .t("accountChallenge.prompt", { email })
                : issued.message,
              errorType: ErrorResponseTypes.EMAIL_CONFIRMATION_REQUIRED,
              cause: issued.success ? undefined : issued,
              // A sent code is the designed second step of signing in to an
              // unconfirmed account (202), not a refusal: the route logs it
              // at debug (prod sh-8Exfsyj6FqNcw: one warn row per such
              // login). A delivery error or cooldown keeps the warn row.
              ...(issued.success
                ? { expected: true }
                : { emailConfirmationFailed: true }),
            }),
            "handler-result",
            "login-email-confirmation-required",
            {
              mode: data.resendPending ? "resend" : "login",
              challenge: issued.success
                ? issued.data
                : (httpFailureSource(issued)?.denialCode ??
                  issued.errorType.errorKey),
            },
          );
        }
        const claim = await claimAccountCode(
          userRow.id,
          email,
          data.emailCode,
          locale,
        );
        if (!claim.success) {
          return claim;
        }
        const confirmed = await VerifyEmailRepository.verify(
          claim.data,
          logger,
          verifyTranslation.scopedT(locale).t,
        );
        if (!confirmed.success) {
          return withRouteFailureSource(
            confirmed,
            "handler-result",
            "login-email-confirmation-failed",
          );
        }
      }

      // Re-fetch full user object (needed downstream)
      const userResponse = await UserRepository.getUserByEmail(
        email,
        UserDetailLevel.STANDARD,
        locale,
        logger,
      );
      if (
        !userResponse.success ||
        userResponse.data.id !== userRow.id ||
        (!userResponse.data.emailVerified && !userRow.emailAccess)
      ) {
        const reason = !userResponse.success
          ? "account-lookup-failed"
          : userResponse.data.id !== userRow.id
            ? "account-id-changed"
            : "email-unverified";
        logger.warn(
          "Login failed: account could not be verified after password check",
          {
            loginStage: "account-reload",
            reason,
            lookupErrorKey: userResponse.success
              ? null
              : userResponse.errorType.errorKey,
            locale,
            platform,
          },
        );
        return withRouteFailureSource(
          fail({
            message: t("errors.invalid_credentials"),
            errorType: ErrorResponseTypes.UNAUTHORIZED,
            cause: userResponse.success ? undefined : userResponse,
          }),
          "handler-result",
          `login-${reason}`,
        );
      }

      // Two-factor gate: only users who completed TOTP setup are affected.
      // Everyone else logs in exactly as before. Wrong codes count as failed
      // attempts (same DB-backed lockout as bad passwords).
      const { TwoFactorRepository } =
        await import("../../private/me/two-factor/repository");
      const twoFactor = await TwoFactorRepository.verifyLoginCode(
        userRow.id,
        data.twoFactorCode,
      );
      if (twoFactor.required && !twoFactor.ok) {
        if (twoFactor.decryptFailed) {
          logger.error("2FA secret decryption failed during login", {
            userId: userRow.id,
          });
          return fail({
            message: t("errors.auth_error", {
              email,
              error: "2FA secret decryption failed",
            }),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
        const missing = !data.twoFactorCode || data.twoFactorCode.trim() === "";
        const auditRecorded = missing
          ? true
          : await this.recordAttemptDb(email, ipAddress, false, false, true);
        logger.debug("Login blocked: two-factor code required/invalid", {
          userId: userRow.id,
          missing,
        });
        const response = withRouteFailureSource(
          fail({
            message: missing
              ? t("errors.two_factor_required")
              : t("errors.invalid_two_factor_code"),
            // The UI keys on errorType. A wrong code stays on step 2 and
            // counts toward lockout. Asking for the code on step 1 is the
            // designed second step of 2FA sign-in, not a refusal.
            errorType: missing
              ? ErrorResponseTypes.TWO_FACTOR_REQUIRED
              : ErrorResponseTypes.UNAUTHORIZED,
            ...(missing ? { expected: true } : {}),
          }),
          "handler-result",
          missing ? "login-two-factor-required" : "login-two-factor-invalid",
        );
        if (!missing && auditRecorded) {
          logger.info(OperationalOutcome.TWO_FACTOR_CREDENTIAL_REFUSED, {
            action: "login",
            credentialKind: "totp_or_recovery",
          });
          markHttpRefusalReported(response);
        }
        return response;
      }

      // For the sign-in statistics; earlier failures keep counting.
      await this.recordAttemptDb(email, ipAddress, true, false);

      // Create session and return user data
      logger.debug("Login successful", {
        userId: userResponse.data.id,
        email,
        rememberMe,
      });
      const sessionResponse = await this.createSessionAndGetUser(
        userResponse.data.id,
        rememberMe,
        locale,
        platform,
        logger,
        user,
        request,
        t,
        data.peerCredential,
      );
      if (!sessionResponse.success) {
        return sessionResponse;
      }

      // Link leadId to user (always happens during login)
      await this.handleLeadConversion(
        leadId,
        email,
        userResponse.data.id,
        logger,
        leadsT,
      );

      return sessionResponse;
    } catch (error) {
      return fail({
        message: t("errors.auth_error", {
          email,
          error: parseError(error).message,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static async createSessionAndGetUser(
    userId: string,
    rememberMe: boolean,
    locale: CountryLanguage,
    platform: Platform,
    logger: EndpointLogger,
    handlerUser: JWTPublicPayloadType,
    request: NextRequest | undefined,
    t: LoginT,
    peerCredential: boolean | undefined,
  ): Promise<ResponseType<LoginPostResponseOutput>> {
    try {
      // Get full user data
      const userResponse = await UserRepository.getUserById(
        userId,
        UserDetailLevel.COMPLETE,
        locale,
        logger,
      );
      if (!userResponse.success) {
        return fail({
          message: t("errors.user_not_found", { userId }),
          errorType: ErrorResponseTypes.NOT_FOUND,
          cause: userResponse,
        });
      }

      // Use leadId directly from handler user object
      const leadId = handlerUser.leadId;
      logger.debug("Using leadId from route handler", { leadId });

      // Link the leadId to the user
      // This ensures the userLeads table has the relationship for credit lookups
      const { LeadAuthRepository } =
        await import("next-vibe/identity/lead/device-auth");
      await LeadAuthRepository.linkLeadToUser(leadId, userId, logger);

      const { GuestHandoverRepository } =
        await import("next-vibe/agent/chat/guest-handover/repository");
      await GuestHandoverRepository.claim(leadId, userId, request, logger);

      // A guest who confirmed the uncensored-model consent before logging in
      // keeps it on the account.
      const { UncensoredConsentRepository } =
        await import("next-vibe/agent/models/uncensored-consent/repository");
      await UncensoredConsentRepository.carryLeadConsentToUser(
        leadId,
        userId,
        logger,
      );

      // Initialize the account wallets from the saved lead link.
      const { CreditRepository } = await import("../../../credits/repository");
      const { t: creditsT } = creditsScopedTranslation.scopedT(locale);
      const mergeResult = await CreditRepository.mergePendingLeadWallets(
        userId,
        logger,
        creditsT,
        locale,
      );
      if (!mergeResult.success) {
        logger.error("Failed to merge lead wallet during login", {
          userId,
          leadId,
          error: mergeResult.message,
        });
      }

      const sessionDurationSeconds = AUTH_TOKEN_COOKIE_MAX_AGE_SECONDS;

      // Fetch user roles from DB to include in JWT
      const rolesResult = await UserRolesRepository.getUserRoles(
        userResponse.data.id,
        logger,
        locale,
      );
      // Default to CUSTOMER role if roles fetch fails
      const roles = rolesResult.success
        ? rolesResult.data
        : [UserPermissionRole.CUSTOMER];

      if (!rolesResult.success) {
        logger.warn(
          "Failed to fetch user roles for JWT, using default CUSTOMER role",
          {
            userId: userResponse.data.id,
          },
        );
      }

      // Create JWT payload with proper structure including leadId and roles
      const tokenPayload: JwtPrivatePayloadType = {
        id: userResponse.data.id,
        leadId: leadId,
        isPublic: false as const,
        roles,
      };

      // Sign JWT token
      const tokenResponse = await AuthRepository.signJwt(
        tokenPayload,
        logger,
        locale,
      );
      if (!tokenResponse.success) {
        return tokenResponse;
      }

      const expiresAt = new Date(Date.now() + sessionDurationSeconds * 1000);

      // Create a session in the database
      const sessionData = {
        userId,
        token: tokenResponse.data,
        expiresAt,
        kind: loginSessionKind(platform, request?.headers, peerCredential),
      };
      const session = await SessionRepository.create(sessionData, locale);
      if (!session.success) {
        return session;
      }

      // Create the response data - LoginPostResponseOutput
      // Always include the token in the response body so cross-origin clients
      // (e.g. local instance connecting to cloud via the remote-connect widget)
      // can extract it without needing to read httpOnly Set-Cookie headers,
      // which browsers block for cross-origin responses.
      const responseData: LoginPostResponseOutput = {
        message: "Welcome back! You have successfully logged in.",
        token: tokenResponse.data,
        leadId: leadId,
      };

      // Store auth token using platform-specific handler
      // Pass rememberMe flag to control cookie expiration
      const storeResult = await AuthRepository.storeAuthTokenForPlatform(
        tokenResponse.data,
        userId,
        leadId,
        platform,
        logger,
        locale,
        rememberMe, // Pass rememberMe to control session duration
      );
      if (storeResult.success) {
        logger.debug("Auth token stored successfully", {
          userId,
          rememberMe,
          sessionType: rememberMe ? "persistent (30 days)" : "session-only",
        });
      } else {
        logger.error("Error storing auth token", parseError(storeResult));
        // Continue even if token storage fails
      }

      // Return session data
      logger.debug("Login response data", { responseData });
      const finalResponse = success(responseData);
      logger.debug("Login final response");
      return finalResponse;
    } catch (error) {
      logger.error("Session creation failed", {
        userId,
        error: parseError(error).message,
      });
      return fail({
        message: t("errors.session_creation_failed", {
          userId,
          error: parseError(error).message,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Get formatted login options matching definition response type
   * @param data - Request data with optional email
   * @param locale - Locale for translations
   * @param logger - Logger instance
   * @returns Login options formatted per definition
   */
  static async getLoginOptionsFormatted(
    data: LoginOptionsGetRequestOutput,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<ResponseType<LoginOptionsGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const email = data.email;
    const optionsResult = await this.getLoginOptions(logger, t, email);

    if (!optionsResult.success) {
      return optionsResult;
    }

    const options = optionsResult.data;

    return success({
      response: {
        success: true,
        message: t("options.messages.successMessage"),
        forUser: email,
        loginMethods: {
          password: {
            enabled: options.allowPasswordAuth,
            passwordDescription: t("options.messages.passwordAuthDescription"),
          },
          social: {
            enabled: options.allowSocialAuth,
            socialDescription: t("options.messages.socialAuthDescription"),
            providers:
              options.socialProviders?.map((provider) => ({
                name: t(provider.name),
                id: provider.providers[0] || "unknown",
                // A provider is only usable when social login itself is on
                enabled: options.allowSocialAuth && provider.enabled,
                description: t("options.messages.continueWithProvider", {
                  provider: t(provider.name),
                }),
              })) || [],
          },
        },
        security: {
          maxAttempts: options.maxAttempts,
          requireTwoFactor: options.requireTwoFactor,
          securityDescription: options.requireTwoFactor
            ? t("options.messages.twoFactorRequired")
            : t("options.messages.standardSecurity"),
        },
      },
    });
  }

  /**
   * Get login options based on configuration and user state
   * @param logger - Logger instance for debugging and monitoring
   * @param email - Optional email to check user-specific options
   * @returns Login options
   */
  static async getLoginOptions(
    logger: EndpointLogger,
    t: LoginT,
    email?: string,
  ): Promise<ResponseType<LoginOptions>> {
    try {
      logger.debug("Getting login options", { email });

      // Default options
      const options: LoginOptions = {
        allowPasswordAuth: true,
        allowSocialAuth: false,
        maxAttempts: 5,
        requireTwoFactor: false,
        // No user OAuth flow exists yet — advertise no providers. The
        // SocialProviders enum + response shape stay for when one ships.
        socialProviders: [],
      };

      // If email provided, check user-specific settings
      if (email) {
        // Check if account is locked (DB-backed, cross-instance)
        const lockout = await this.readAccountLockout(email, "unknown");
        if (lockout) {
          options.allowPasswordAuth = false;
          options.maxAttempts = 0; // Show that maximum attempts reached
        }
      }

      return success(options);
    } catch (error) {
      return fail({
        message: t("errors.auth_error", {
          email: email || "unknown",
          error: parseError(error).message,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static async recordAttemptDb(
    email: string,
    ipAddress: string,
    succeeded: boolean,
    isBlocked: boolean,
    isSecondFactor = false,
  ): Promise<boolean> {
    try {
      await db.insert(loginAttempts).values({
        email: email.toLowerCase(),
        ipAddress,
        success: succeeded,
        isBlocked,
        isSecondFactor,
        failureCount: succeeded ? 0 : 1,
      });
      return true;
    } catch {
      // Non-critical - don't fail login if attempt recording fails
      return false;
    }
  }

  /**
   * Check if an account is locked due to too many recent failed attempts.
   * Uses the database so the count survives restarts and spans all instances.
   */
  private static async readAccountLockout(
    email: string,
    ipAddress: string,
  ): Promise<{
    evidence: {
      failedAttempts: number;
      emailMatches: number;
      addressMatches: number;
      hasAddress: boolean;
    };
    minutesLeft: number;
    resetHelps: boolean;
  } | null> {
    try {
      const normalizedEmail = email.toLowerCase();
      const windowStart = new Date(Date.now() - LoginRepository.WINDOW_MS);
      const emailMatch = eq(loginAttempts.email, normalizedEmail);
      const hasAddress = ipAddress !== "unknown" && ipAddress !== "cli";
      const addressMatch = hasAddress
        ? eq(loginAttempts.ipAddress, ipAddress)
        : isNull(loginAttempts.ipAddress);
      // Wrong passwords from before the account got its present password or
      // address guessed at something that is gone. Counting them refused the
      // right new password after "reset your password". Failures at other
      // emails from this network and wrong second factors keep counting.
      const credentialsSetAt = db
        .select({
          at: sql`coalesce(${users.credentialsChangedAt}, ${users.createdAt})`,
        })
        .from(users)
        .where(eq(users.email, normalizedEmail));
      const failures = await db
        .select({
          createdAt: loginAttempts.createdAt,
          ownEmail: sql<boolean>`coalesce(${emailMatch}, false)`,
          ownAddress: sql<boolean>`coalesce(${addressMatch}, false)`,
          isSecondFactor: loginAttempts.isSecondFactor,
        })
        .from(loginAttempts)
        .where(
          and(
            or(emailMatch, addressMatch),
            eq(loginAttempts.success, false),
            eq(loginAttempts.isBlocked, false),
            gt(loginAttempts.createdAt, windowStart),
            or(
              sql`${loginAttempts.email} is distinct from ${normalizedEmail}`,
              eq(loginAttempts.isSecondFactor, true),
              sql`${loginAttempts.createdAt} >= coalesce((${credentialsSetAt}), '-infinity')`,
            ),
          ),
        )
        .orderBy(desc(loginAttempts.createdAt));
      const limit = LoginRepository.MAX_FAILED_ATTEMPTS;
      // The lock ends when the failure that fills the limit leaves the window.
      const deciding = failures[limit - 1];
      if (!deciding) {
        return null;
      }
      const endsAt = deciding.createdAt.getTime() + LoginRepository.WINDOW_MS;
      return {
        evidence: {
          failedAttempts: failures.length,
          emailMatches: failures.filter((row) => row.ownEmail).length,
          addressMatches: failures.filter((row) => row.ownAddress).length,
          hasAddress,
        },
        minutesLeft: Math.max(1, Math.ceil((endsAt - Date.now()) / 60_000)),
        resetHelps:
          failures.filter((row) => !row.ownEmail || row.isSecondFactor).length <
          limit,
      };
    } catch {
      // If DB is unreachable, fail open to avoid locking out every user.
      return null;
    }
  }

  /**
   * Handle lead conversion when user logs in
   * @param leadId - Lead ID from tracking if available
   * @param email - User email
   * @param userId - User ID
   * @param logger - Logger instance
   * @param user - JWT payload for authorization
   */
  private static async handleLeadConversion(
    leadId: string,
    email: string,
    userId: string,
    logger: EndpointLogger,
    leadsT: LeadsT,
  ): Promise<void> {
    try {
      logger.debug("Converting lead during user login", {
        leadId,
        email,
        userId,
      });

      // Convert lead with both email (for anonymous leads) and userId (for user relationship)
      const { LeadsRepository } =
        await import("next-vibe/identity/lead/repository");
      const convertResult = await LeadsRepository.convertLead(
        leadId,
        {
          email,
          userId,
        },
        logger,
        leadsT,
      );

      if (convertResult.success) {
        logger.debug("Lead conversion completed successfully during login", {
          leadId,
          email,
          userId,
          convertedLead: convertResult.data,
        });
      } else {
        // Check if it's a duplicate error (409) - this is expected if the lead is already linked
        if (convertResult.errorType.errorCode === 409) {
          logger.debug("Lead already linked to user during login", {
            leadId,
            email,
            userId,
          });
        } else {
          logger.error("Lead conversion failed during login", {
            leadId,
            email,
            userId,
            error: convertResult.message,
            errorType: convertResult.errorType,
          });
        }
      }
    } catch (error) {
      // Don't fail user login if lead conversion fails
      logger.error("Lead conversion failed during login", {
        email,
        userId,
        leadId,
        error: parseError(error).message,
      });
    }
  }
}
