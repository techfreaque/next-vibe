import {
  CREDIT_USAGE_NATIVE_HEADER,
  isCliPlatform,
  type Platform,
} from "../../platforms/platforms";
import type { Session } from "./db";

/**
 * Old peers and API clients also use the password login endpoint. Only an
 * identified first-party interactive client starts an inactivity clock.
 */
export function loginSessionKind(
  platform: Platform,
  headers: Headers | undefined,
  peerCredential = false,
): Session["kind"] {
  if (
    isCliPlatform(platform) ||
    headers?.get(CREDIT_USAGE_NATIVE_HEADER) === "react-native" ||
    (headers?.get("sec-fetch-site") === "same-origin" &&
      !headers.has("authorization"))
  ) {
    return "interactive";
  }
  return peerCredential ? "peer" : "legacy";
}
