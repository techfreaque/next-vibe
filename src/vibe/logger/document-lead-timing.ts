export const DOCUMENT_LEAD_TIMING_METRIC = "vibe-document-lead";
/**
 * Navigation Server-Timing on a verified crawler's document. Static pages are
 * one HTML for everyone, so the root head script reads this (and the
 * "degraded" document-lead state) to add the markers a dynamic render emits.
 */
export const VERIFIED_CRAWLER_TIMING_METRIC = "vibe-verified-crawler";
export const DOCUMENT_LEAD_HEADER = "x-vibe-document-lead";
export const GUEST_DOCUMENT_PROOF_TIMING_METRIC = "vibe-guest-document";
export const GUEST_DOCUMENT_PROOF_HEADER = "x-vibe-guest-document";
/** On the one repeat of a call after the page asked for a new guest identity. */
export const IDENTITY_RENEWED_HEADER = "x-vibe-identity-renewed";
/** On every later call of a page that stayed without an identity: why. */
export const LOST_IDENTITY_HEADER = "x-vibe-lost-identity";
const lostIdentityReasons = [
  "signed-out",
  "cookies-blocked",
  "refused",
] as const;
export type LostIdentityReason = (typeof lostIdentityReasons)[number];

export function readLostIdentityReason(
  value: string | null,
): LostIdentityReason | null {
  return lostIdentityReasons.find((reason) => reason === value) ?? null;
}

/** Requests the document's guest-cookie result as a Server-Timing metric. */
export const GUEST_RENEWAL_DOCUMENT_HEADER = "x-vibe-guest-renewal-document";
/** Header value of a page that set the probe cookie before it asked. */
export const GUEST_RENEWAL_WITH_PROBE = "probe";
/** Set right before a renewal: arrives only if the browser sends cookies. */
export const GUEST_COOKIE_PROBE = "vibe_cookie_probe";
export const GUEST_LEAD_RECOVERED_TIMING_METRIC = "vibe-guest-lead-recovered";
export const CHAT_SETTINGS_IDENTITY_MISSING_METRIC =
  "vibe-chat-settings-identity-missing";
export const TELEMETRY_PROXY_COOKIE_HEADER = "x-vibe-telemetry-proxy-cookie";

const engagementEndpointPaths = ["leads/tracking", "leads/events"] as const;

export function isEngagementEndpointPath(endpointPath: string): boolean {
  return engagementEndpointPaths.some((path) => path === endpointPath);
}

/**
 * Free-tier funnel events are fire-and-forget counters sent when a card is
 * shown, so people navigate away right after (prod kFmo4rJK: 7.5 s pending
 * POST, pagehide 7 ms after the failure, no request ever started). They are
 * telemetry beacons: keepalive, one visible resend, no error row when the
 * hidden tab unloads.
 */
export function isFunnelBeaconPath(endpointPath: string): boolean {
  return endpointPath === "credits/public-cap/funnel";
}

const visitorTelemetryEndpoints = [
  "analytics/web-vitals",
  "vibe/logger/error-monitor/client-log",
  ...engagementEndpointPaths,
] as const;

export function getVisitorTelemetryEndpoint(
  method: string,
  pathname: string,
): (typeof visitorTelemetryEndpoints)[number] | null {
  if (method !== "POST") {
    return null;
  }
  const route = pathname.split("/").filter(Boolean).slice(2).join("/");
  return (
    visitorTelemetryEndpoints.find((endpoint) => endpoint === route) ?? null
  );
}

export function readTelemetryProxyCookieState(
  value: string | null,
): "absent" | "removed" | "forwarded-lead" | "forwarded-without-lead" | null {
  return value === "absent" ||
    value === "removed" ||
    value === "forwarded-lead" ||
    value === "forwarded-without-lead"
    ? value
    : null;
}

const documentLeadStates = [
  "cookie-set",
  "cookie-present",
  "degraded",
  "no-cookie",
  "cookies-not-sent",
] as const;

/** A reported document observation, never evidence of request identity. */
export function readDocumentLeadState(
  value: string | null | undefined,
): (typeof documentLeadStates)[number] | null {
  return documentLeadStates.find((state) => state === value) ?? null;
}

export function readDocumentLeadTiming(
  timing: string | null,
): ReturnType<typeof readDocumentLeadState> {
  const metric = timing
    ?.split(",")
    .map((entry) => entry.trim())
    .find((entry) => entry.startsWith(`${DOCUMENT_LEAD_TIMING_METRIC};`));
  return readDocumentLeadState(/;\s*desc="([^"]+)"/.exec(metric ?? "")?.[1]);
}
