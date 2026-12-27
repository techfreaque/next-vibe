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
import { visitorAfterSignOut } from "next-vibe/identity/lead/sign-out";
import {
  setVisitorCookies,
  visitorCookie,
} from "next-vibe/identity/lead/visitor-cookies";
import { readVisitorPass } from "next-vibe/identity/lead/visitor-pass";
import { scopedTranslation as sessionScopedTranslation } from "next-vibe/identity/session/i18n";
import { SessionRepository } from "next-vibe/identity/session/repository";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { FRAME_LEAD_ID_COOKIE_NAME } from "next-vibe/platforms/vibe-frame/frame-identity";
import { cookies } from "next-vibe/ui/lib/headers";
import type { NextRequest } from "next-vibe/ui/lib/request";

import {
  AUTH_TOKEN_COOKIE_NAME,
  LEAD_ID_COOKIE_NAME,
  PREVIOUS_LEAD_ID_COOKIE_NAME,
  VISITOR_PASS_COOKIE_NAME,
} from "@/env/constants";

import type { LogoutPostResponseOutput } from "./definition";
import type { LogoutT } from "./i18n";

const PREVIOUS_LEAD_ID_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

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

      await LogoutRepository.replaceVisitor(
        user,
        sessionToken,
        locale,
        request,
        logger,
      );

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

  /**
   * The browser goes on as a new visitor. Only for a browser that signed in
   * with its own cookies: apps keep their visitor themselves, and a frame has
   * the one its host page gave it. A failure never undoes the sign-out.
   */
  private static async replaceVisitor(
    user: JwtPrivatePayloadType,
    sessionToken: string | undefined,
    locale: CountryLanguage,
    request: NextRequest | undefined,
    logger: EndpointLogger,
  ): Promise<void> {
    const sent = request?.cookies;
    const cookieLeadId = sent?.get(LEAD_ID_COOKIE_NAME)?.value;
    if (
      !sent ||
      !sessionToken ||
      sent.get(AUTH_TOKEN_COOKIE_NAME)?.value !== sessionToken ||
      (cookieLeadId !== undefined &&
        sent.get(FRAME_LEAD_ID_COOKIE_NAME)?.value === cookieLeadId)
    ) {
      return;
    }
    try {
      const held = sent.get(VISITOR_PASS_COOKIE_NAME)?.value;
      const passLeadId = readVisitorPass(held)?.leadId;
      const next = await visitorAfterSignOut(
        {
          userId: user.id,
          heldLeadIds: [user.leadId, cookieLeadId, passLeadId].filter(
            (id) => id !== undefined,
          ),
          client: (await AuthRepository.requestClientInfo()) ?? {},
          locale,
        },
        logger,
      );
      if (!next) {
        logger.error("Signed out without a visitor to continue", {
          userId: user.id,
        });
        return;
      }
      const jar = await cookies();
      setVisitorCookies(jar, next.leadId, { pass: next.pass, held });
      // Opens the files of guest chats this browser still keeps.
      jar.set(
        visitorCookie(
          PREVIOUS_LEAD_ID_COOKIE_NAME,
          (cookieLeadId ?? user.leadId).toLowerCase(),
          PREVIOUS_LEAD_ID_MAX_AGE_SECONDS,
        ),
      );
    } catch (error) {
      logger.error(
        "Signed out, but the browser keeps its visitor",
        parseError(error),
        { userId: user.id },
      );
    }
  }
}
