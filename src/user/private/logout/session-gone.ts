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

/**
 * What a failed logout means for the user:
 * - "complete": the session is already gone, the logout is done.
 * - "queue-revoke": native app. Its token lives on the device, so dropping it
 *   logs the user out here; the server revoke is kept and sent again later.
 * - "retry": web. The session cookie lives on until the server clears it, so
 *   the user is still signed in: never say otherwise, retry instead.
 */
export function logoutFailureAction(
  error: ErrorResponseType,
  isReactNative: boolean,
): "complete" | "queue-revoke" | "retry" {
  if (isLogoutSessionGone(error)) {
    return "complete";
  }
  return isReactNative ? "queue-revoke" : "retry";
}
