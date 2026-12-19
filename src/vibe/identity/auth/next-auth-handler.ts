import "server-only";

import { cookies } from "next-vibe/ui/lib/headers";

import {
  AUTH_TOKEN_COOKIE_MAX_AGE_SECONDS,
  AUTH_TOKEN_COOKIE_NAME,
  BEARER_LEAD_ID_SEPARATOR,
  LEAD_ID_COOKIE_NAME,
  SESSION_HINT_COOKIE_NAME,
} from "@/env/constants";

import { coreEnv } from "../../core/env";
import { type CountryLanguage } from "../../core/i18n/core/config";
import type { ResponseType } from "../../core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "../../core/route/response.schema";
import { parseError } from "../../core/utils/parse-error";
import { Environment } from "../../env/env-util";
import type { EndpointLogger } from "../../logger/types";
import { scopedTranslation as cliScopedTranslation } from "../../platforms/cli/i18n";
import { sessionHintCookie } from "../../platforms/web/middleware/document-hints";
import { type AuthContext, BaseAuthHandler } from "./base-auth-handler";

/**
 * Web Authentication Handler
 * Handles platform-specific storage for web (HTTP cookies)
 * All authentication business logic is in AuthRepository
 */
export class WebAuthHandler extends BaseAuthHandler {
  /**
   * Get authentication token from web storage.
   * Checks: Authorization header → HTTP-only cookies.
   *
   * Bearer format supports an embedded leadId suffix for cross-origin callers:
   *   "Bearer <jwtToken>####<leadId>"  - authenticated user
   *   "Bearer ####<leadId>"            - public user (no JWT, leadId only)
   * The suffix is stripped here; leadId extraction happens in authenticate().
   */
  async getStoredAuthToken(
    context: AuthContext,
    logger: EndpointLogger,
  ): Promise<string | undefined> {
    // Check Authorization header first
    if (context.request) {
      const authHeader = context.request.headers.get("authorization");
      if (authHeader?.startsWith("Bearer ")) {
        const raw = authHeader.slice(7); // Remove "Bearer " prefix
        // Strip optional ####<leadId> suffix - only the JWT part goes to verifyJwt
        const token = raw.split(BEARER_LEAD_ID_SEPARATOR)[0];
        if (token) {
          logger.debug("Found auth token in Authorization header");
          return token;
        }
        // "Bearer ####<leadId>" case - no JWT, public user with leadId only
        return undefined;
      }
    }

    // Fall back to cookies
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_TOKEN_COOKIE_NAME)?.value;
    return token;
  }

  /**
   * Store authentication token in HTTP-only cookies
   * @param rememberMe - If true, session cookie lasts 30 days; if false, session-only (browser session)
   */
  async storeAuthToken(
    token: string,
    userId: string,
    leadId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
    rememberMe = true, // Default to true (30 days)
  ): Promise<ResponseType<void>> {
    try {
      logger.debug("Storing auth token in cookies", {
        userId,
        leadId,
        rememberMe,
        locale,
      });

      let cookieStore: Awaited<ReturnType<typeof cookies>>;
      try {
        cookieStore = await cookies();
      } catch {
        // No request scope (in-process headless caller): the bearer token
        // returned to the caller IS the session — nothing to persist.
        logger.debug("No request scope - skipping cookie session store");
        return success();
      }

      // Session cookie: 30 days if rememberMe, otherwise session-only (no maxAge)
      const cookieOptions: {
        name: string;
        value: string;
        httpOnly: boolean;
        path: string;
        secure: boolean;
        sameSite: "lax";
        maxAge?: number;
      } = {
        name: AUTH_TOKEN_COOKIE_NAME,
        value: token,
        httpOnly: true,
        path: "/",
        secure:
          coreEnv.NODE_ENV === Environment.PRODUCTION &&
          !coreEnv.IS_PREVIEW_MODE,
        sameSite: "lax" as const,
      };

      cookieOptions.maxAge = AUTH_TOKEN_COOKIE_MAX_AGE_SECONDS;

      cookieStore.set(cookieOptions);
      // Readable twin for static pages' signed-in chrome (grants nothing).
      cookieStore.set(sessionHintCookie());

      // Set lead ID cookie for client-side tracking
      // This cookie is readable by client (httpOnly: false) for analytics/tracking
      // IMPORTANT: Lead ID cookie NEVER expires - it persists across all sessions
      // This is critical for tracking user behavior across sessions and after DB resets
      cookieStore.set({
        name: LEAD_ID_COOKIE_NAME,
        value: leadId,
        httpOnly: true,
        path: "/",
        secure:
          coreEnv.NODE_ENV === Environment.PRODUCTION &&
          !coreEnv.IS_PREVIEW_MODE,
        sameSite: "lax" as const,
        maxAge: 365 * 24 * 60 * 60 * 10, // 10 years (effectively permanent)
      });

      logger.debug("Auth token and lead ID stored in cookies", {
        sessionType: rememberMe ? "persistent (30 days)" : "session-only",
      });
      return success();
    } catch (error) {
      logger.error("Error storing auth token", parseError(error));
      const { t } = cliScopedTranslation.scopedT(locale);
      return fail({
        message: t("vibe.errors.storeFailed", {
          error: parseError(error).message,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Clear authentication token by deleting cookies
   * Called on explicit logout or when an API request confirms a stale session.
   * Lead ID cookie is NEVER deleted - it persists across all sessions
   */
  async clearAuthToken(
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<void>> {
    try {
      logger.debug("Clearing auth token from cookies");
      try {
        const cookieStore = await cookies();
        cookieStore.delete(AUTH_TOKEN_COOKIE_NAME);
        cookieStore.delete(SESSION_HINT_COOKIE_NAME);
        // CRITICAL: We NEVER delete LEAD_ID_COOKIE_NAME
        // Lead ID persists across sessions for tracking purposes
        // Even after logout, the lead ID should remain for analytics
        logger.debug("Auth token cleared, lead ID preserved");
      } catch (error) {
        // fails on page.tsx
        logger.debug("Error clearing auth token", parseError(error));
      }

      logger.debug("Auth token cleared from cookies");
      return success();
    } catch (error) {
      logger.error("Error clearing auth token", parseError(error));
      const { t } = cliScopedTranslation.scopedT(locale);
      return fail({
        message: t("vibe.errors.clearFailed", {
          error: parseError(error).message,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

/**
 * Singleton instance
 */
export const webAuthHandler = new WebAuthHandler();
