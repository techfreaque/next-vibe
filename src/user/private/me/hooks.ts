/**
 * User API Hooks
 * User API Hooks
 * Hooks for interacting with the User API.
 * Most of the implementation details are handled by the next-vibe package.
 */

import { useQuery } from "@tanstack/react-query";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type {
  ErrorResponseType,
  ResponseType,
} from "next-vibe/core/route/response.schema";
import type {
  JwtPayloadType,
  JwtPrivatePayloadType,
  JWTPublicPayloadType,
} from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { useSyncExternalStore } from "react";

import { SESSION_HINT_COOKIE_NAME } from "@/env/constants";

import { useApiQuery } from "../../../vibe/unified-ui/hooks/use-api-query";
import meEndpoints, { type MeGetResponseOutput } from "./definition";

/**
 * Hook for fetching and managing user data
 *
 * Features:
 * - Automatically checks authentication status
 * - Fetches user data if authenticated
 * - Transforms user data to include roles array
 * - Handles errors with toast notifications
 * - Uses API store instead of useState to prevent re-renders
 *
 * @returns User data and loading state
 */
interface UseUserReturn {
  user: MeGetResponseOutput | undefined;
  isLoggedIn: boolean;
  isLoading: boolean;
  refetch: () => Promise<ResponseType<MeGetResponseOutput>>;
  error: ErrorResponseType | undefined;
}

export function useUser(
  user: JwtPayloadType,
  logger: EndpointLogger,
  enabled = true,
): UseUserReturn {
  const {
    data: userResponse,
    isLoading,
    isError,
    refetch,
    error,
  } = useApiQuery({
    endpoint: meEndpoints.GET,
    logger,
    user,
    options: {
      enabled: enabled && !user.isPublic,
    },
  });

  return {
    user: user.isPublic ? undefined : userResponse,
    isLoggedIn: !user.isPublic && !!userResponse && !isError,
    isLoading: !user.isPublic && isLoading,
    refetch,
    error: user.isPublic ? undefined : error,
  };
}

/** A signed-in visitor resolved on the client (see useHintedSession). */
export interface HintedSession {
  user: JwtPrivatePayloadType;
  profile: MeGetResponseOutput;
}

const HINTED_SESSION_QUERY_KEY = "hinted-session";

function subscribeNever(): () => void {
  return (): void => undefined;
}

// Not used for auth: the server resolves the session from the HttpOnly
// cookie. An empty lead id keeps the client from sending a bearer header.
const COOKIE_SESSION_CALLER: JWTPublicPayloadType = {
  isPublic: true,
  leadId: "",
  roles: [UserPermissionRole.PUBLIC],
};

/**
 * The visitor's own session on a page the server rendered without one
 * (static/ISR public pages render as a leadless guest for everyone).
 * Asks /me only while the readable session hint cookie is set, so guests
 * cost no request. One shared query: every caller on the page reuses it,
 * and TabIdentitySync's invalidation re-reads it after a login elsewhere.
 *
 * @returns undefined while unknown, null for a guest, else the session
 */
export function useHintedSession(
  locale: CountryLanguage,
  enabled: boolean,
): HintedSession | null | undefined {
  const logger = useLogger();
  // Client only, after hydration: a server render must never run (or
  // stream) this query, or the hydrating client would start from its result
  // while the server HTML showed the unresolved chrome.
  const hydrated = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  const { data } = useQuery<HintedSession | null>({
    queryKey: [HINTED_SESSION_QUERY_KEY],
    queryFn: async () => {
      // Loaded on demand: keeps this hook module light for every useUser
      // caller, and guests never load the executor for it.
      const { getCookie } = await import("next-vibe/ui/lib/cookies");
      if ((await getCookie(SESSION_HINT_COOKIE_NAME, logger)) !== "1") {
        return null;
      }
      const { executeQuery } =
        await import("next-vibe/unified-ui/hooks/query-executor");
      const response = await executeQuery({
        endpoint: meEndpoints.GET,
        requestData: undefined,
        pathParams: undefined,
        locale,
        user: COOKIE_SESSION_CALLER,
        logger,
      });
      if (!response.success) {
        return null;
      }
      const profile = response.data;
      return {
        user: {
          id: profile.id,
          leadId: profile.leadId ?? "",
          isPublic: false,
          roles: profile.roles,
        },
        profile,
      };
    },
    enabled: enabled && hydrated,
    staleTime: Infinity,
  });
  return enabled ? (hydrated ? data : undefined) : null;
}
