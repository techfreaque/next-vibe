/**
 * Password Repository - Static class pattern
 * Handles password resets and updates
 */

import "server-only";

import { and, eq, ne, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { hashPassword, verifyPassword } from "next-vibe/identity/auth/password";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { sessions } from "next-vibe/identity/session/db";
import { users } from "next-vibe/identity/user/db";
import { UserDetailLevel } from "next-vibe/identity/user/enum";
import { UserRepository } from "next-vibe/identity/user/repository";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  markHttpRefusalReported,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { NextRequest } from "next-vibe/ui/lib/request";

import {
  AUTH_TOKEN_COOKIE_NAME,
  BEARER_LEAD_ID_SEPARATOR,
} from "@/env/constants";

import type {
  PasswordPostRequestOutput,
  PasswordPostResponseOutput,
} from "./definition";
import type { MePasswordT } from "./i18n";

/**
 * Password Update Repository - Static class pattern
 */
export class PasswordUpdateRepository {
  /**
   * Update a user's password
   */
  static async updatePassword(
    user: JwtPayloadType,
    passwords: PasswordPostRequestOutput,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: MePasswordT,
    request?: Pick<NextRequest, "headers" | "cookies">,
  ): Promise<ResponseType<PasswordPostResponseOutput>> {
    const userId = user.id;

    if (!userId) {
      return fail({
        message: t("errors.unauthorized.title"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }

    try {
      logger.debug("Updating password", { userId });

      if (!passwords.currentCredentials || !passwords.newCredentials) {
        return fail({
          message: t("errors.invalid_request.title"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const { currentPassword } = passwords.currentCredentials;
      const { newPassword, confirmPassword } = passwords.newCredentials;

      if (newPassword !== confirmPassword) {
        const response = withRouteFailureSource(
          fail({
            message: t("errors.passwords_do_not_match"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          }),
          "handler-result",
          "password-update-mismatch",
        );
        logger.info(OperationalOutcome.PASSWORD_UPDATE_CREDENTIAL_REFUSED, {
          reason: "passwords_do_not_match",
        });
        markHttpRefusalReported(response);
        return response;
      }

      const userResponse = await UserRepository.getUserById(
        userId,
        UserDetailLevel.STANDARD,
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

      const userRecord = await db
        .select({
          password: users.password,
        })
        .from(users)
        .where(eq(users.id, userId))
        .then((results) => results[0]);

      if (!userRecord) {
        return fail({
          message: t("errors.user_not_found", { userId }),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const isPasswordValid = await verifyPassword(
        currentPassword,
        userRecord.password,
      );
      if (!isPasswordValid) {
        const response = withRouteFailureSource(
          fail({
            message: t("errors.incorrect_password"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          }),
          "handler-result",
          "password-update-incorrect-password",
        );
        logger.info(OperationalOutcome.PASSWORD_UPDATE_CREDENTIAL_REFUSED, {
          reason: "incorrect_password",
        });
        markHttpRefusalReported(response);
        return response;
      }

      // Two-factor auth is not implemented — no TOTP code is checked here (a
      // placeholder that accepted any 6 digits was removed: fake security).

      // Every other session ends with the old password; the one making the
      // change stays signed in.
      const setPasswordResponse = await this.setPassword(
        userId,
        newPassword,
        logger,
        t,
        PasswordUpdateRepository.currentSessionToken(request),
      );
      if (!setPasswordResponse.success) {
        return setPasswordResponse;
      }

      return success<PasswordPostResponseOutput>({
        response: {
          success: true,
          message: t("success.updated"),
          securityTip: t("success.securityTip"),
          nextSteps: [
            t("success.nextSteps.logoutOther"),
            t("success.nextSteps.enable2fa"),
          ],
        },
      });
    } catch (error) {
      logger.error("Error updating password", parseError(error));
      return fail({
        message: t("errors.update_failed"),
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      });
    }
  }

  /** The session token the caller authenticated with (bearer first, then cookie). */
  private static currentSessionToken(
    request: Pick<NextRequest, "headers" | "cookies"> | undefined,
  ): string | undefined {
    const authHeader = request?.headers.get("authorization");
    if (authHeader?.startsWith("Bearer ")) {
      return (
        authHeader.slice(7).split(BEARER_LEAD_ID_SEPARATOR)[0] || undefined
      );
    }
    return request?.cookies.get(AUTH_TOKEN_COOKIE_NAME)?.value || undefined;
  }

  /**
   * Set a user's password (for initial setup and password reset).
   * Revokes every session of the user except `keepSessionToken`, so a stolen
   * or forgotten login does not outlive the old password.
   */
  static async setPassword(
    userId: string,
    newPassword: string,
    logger: EndpointLogger,
    t: MePasswordT,
    keepSessionToken?: string,
  ): Promise<ResponseType<null>> {
    try {
      logger.debug("Setting password", { userId });

      const hashedPassword = await hashPassword(newPassword);

      await db.transaction(async (tx) => {
        await tx
          .update(users)
          .set({
            password: hashedPassword,
            credentialsChangedAt: sql`now()`,
            // An address change requested with the old password is void too.
            pendingEmail: null,
            updatedAt: new Date(),
          })
          .where(eq(users.id, userId));
        await tx
          .delete(sessions)
          .where(
            and(
              eq(sessions.userId, userId),
              keepSessionToken
                ? ne(sessions.token, keepSessionToken)
                : undefined,
            ),
          );
      });

      return success(null);
    } catch (error) {
      logger.error("Error setting password", parseError(error));
      return fail({
        message: t("errors.token_creation_failed"),
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      });
    }
  }
}
