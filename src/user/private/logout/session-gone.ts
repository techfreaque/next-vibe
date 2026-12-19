import type { ErrorResponseType } from "next-vibe/core/route/response.schema";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";

/**
 * A logout answered "not signed in" means the session is already gone: the
 * user is logged out, which is what they asked for. This is the answer to a
 * resend after a first logout that reached us but lost its response (the
 * session row is deleted, so the repeat runs as a public caller), and to a
 * logout from a tab whose session expired meanwhile.
 */
export function isLogoutSessionGone(error: ErrorResponseType): boolean {
  return (
    error.errorType.errorKey === ErrorResponseTypes.UNAUTHORIZED.errorKey ||
    error.errorType.errorKey === ErrorResponseTypes.FORBIDDEN.errorKey
  );
}
