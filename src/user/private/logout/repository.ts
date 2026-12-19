/**
 * Logout repository implementation
 * Handles user logout operations
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { scopedTranslation as sessionScopedTranslation } from "next-vibe/identity/session/i18n";
import { SessionRepository } from "next-vibe/identity/session/repository";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";
import type { NextRequest } from "next-vibe/ui/lib/request";

import type { LogoutPostResponseOutput } from "./definition";
import type { LogoutT } from "./i18n";

/**
 * Logout Repository - Static class pattern
 */
export class LogoutRepository {
  /**
   * Logout a user
   * @param user - User from JWT
   * @param logger - Logger instance for debugging and monitoring
   * @param platform - Platform context (web, cli, ai-tool, etc.)
   * @returns Success message
   */
  static async logout(
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    platform: Platform,
    locale: CountryLanguage,
    t: LogoutT,
    request: NextRequest | undefined,
  ): Promise<ResponseType<LogoutPostResponseOutput>> {
    const { t: sessionT } = sessionScopedTranslation.scopedT(locale);
    try {
      if (!user.id) {
        return fail({
          message: t("errors.invalid_user.title"),
          errorType: ErrorResponseTypes.UNAUTHORIZED,
        });
      }
      const userId = user.id;
      logger.debug("Logging out user", {
        userId,
      });

      // Remove only the current session from database. Read the session
      // token BEFORE clearing it: Next.js cookies() reflects a delete made
      // earlier in the same request, so clearing first left the session row
      // valid on Next while TanStack (request headers) still revoked it.
      // The token comes from wherever this request authenticated (Bearer for
      // the native app, the cookie on web): reading only the cookie left
      // every native logout's server session alive.
      const sessionToken = await AuthRepository.getRequestAuthToken(
        { platform, locale, request },
        logger,
      );
      if (sessionToken) {
        const sessionFindResult = await SessionRepository.findByToken(
          sessionToken,
          sessionT,
        );
        if (sessionFindResult.success) {
          await SessionRepository.deleteById(
            sessionFindResult.data.id,
            sessionT,
          );
          logger.debug("Deleted current session", {
            userId,
            sessionId: sessionFindResult.data.id,
          });
        }
      } else {
        logger.debug("No session token on the request, skipping deletion", {
          userId,
        });
      }

      // Clear auth token using platform-specific handler
      const clearResult = await AuthRepository.clearAuthTokenForPlatform(
        platform,
        logger,
        locale,
      );
      if (clearResult.success) {
        logger.debug("Auth token cleared successfully", { userId });
      } else {
        logger.error("Error clearing auth token");
        // Continue even if token deletion fails
      }

      // Return success with proper response structure
      return success({
        success: true,
        message: t("success.message"),
      });
    } catch (error) {
      logger.error("Error during logout process", parseError(error));
      return fail({
        message: t("errors.internal.detail", {
          error: parseError(error).message,
          userId: user.id,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
