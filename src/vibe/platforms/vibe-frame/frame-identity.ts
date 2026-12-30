/**
 * Identity of an embedded frame.
 *
 * A frame signs in with the identity its host page passed, which may differ
 * from the one the visitor uses on our own site. It therefore has its own
 * cookies and never writes the main ones. Requests that come from a frame are
 * translated once, where they enter the server: the frame's identity takes the
 * place of the main cookies, so every reader behind it stays unaware of frames.
 *
 * Frames opened before these cookies existed carry the main cookies only and
 * keep working: without a frame identity nothing is translated.
 */

import { AUTH_TOKEN_COOKIE_NAME, LEAD_ID_COOKIE_NAME } from "@/env/constants";

import { coreClientEnv } from "../../core/env-client";

export const FRAME_LEAD_ID_COOKIE_NAME = `frame_${LEAD_ID_COOKIE_NAME}`;
export const FRAME_AUTH_TOKEN_COOKIE_NAME = `frame_${AUTH_TOKEN_COOKIE_NAME}`;

/** Set on the socket URL of a frame: an upgrade request names no page. */
export const FRAME_SOCKET_PARAM = "frame";

const FRAME_COOKIE_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

/** `/<locale>/frame/...` */
export function isFramePath(pathname: string): boolean {
  return /^\/[a-z]{2}-[A-Z]+\/frame\//.test(pathname);
}

interface FrameIdentity {
  leadId: string;
  /** Absent for a guest: a session left by an earlier visitor is removed. */
  authToken: string | null;
}

interface FrameCookie {
  name: string;
  value: string;
  maxAge: number;
  path: "/";
  httpOnly: true;
  secure: true;
  sameSite: "none";
  partitioned: true;
}

function frameCookie(name: string, value: string | null): FrameCookie {
  return {
    name,
    value: value ?? "",
    maxAge: value ? FRAME_COOKIE_MAX_AGE_SECONDS : 0,
    path: "/",
    httpOnly: true,
    secure: true,
    sameSite: "none",
    partitioned: true,
  };
}

/**
 * A frame's identity as cookies. `partitioned` keeps one identity per host
 * site and works where third-party cookies are blocked. `secure` is required
 * for both attributes; browsers accept it on http://localhost.
 */
export function frameIdentityCookies(identity: FrameIdentity): FrameCookie[] {
  return [
    frameCookie(FRAME_LEAD_ID_COOKIE_NAME, identity.leadId),
    frameCookie(FRAME_AUTH_TOKEN_COOKIE_NAME, identity.authToken),
  ];
}

function readPairs(cookieHeader: string): Map<string, string> {
  const pairs = new Map<string, string>();
  for (const part of cookieHeader.split(";")) {
    const pair = part.trim();
    const equals = pair.indexOf("=");
    if (equals > 0) {
      pairs.set(pair.slice(0, equals), pair.slice(equals + 1));
    }
  }
  return pairs;
}

/** Cookie header with the frame's identity in the main cookies' place. */
export function withFrameIdentity(cookieHeader: string): string {
  const pairs = readPairs(cookieHeader);
  const leadId = pairs.get(FRAME_LEAD_ID_COOKIE_NAME);
  if (!leadId) {
    return cookieHeader;
  }
  pairs.set(LEAD_ID_COOKIE_NAME, leadId);
  const authToken = pairs.get(FRAME_AUTH_TOKEN_COOKIE_NAME);
  if (authToken) {
    pairs.set(AUTH_TOKEN_COOKIE_NAME, authToken);
  } else {
    // A guest frame must not fall back to the visitor's own session.
    pairs.delete(AUTH_TOKEN_COOKIE_NAME);
  }
  return [...pairs].map(([name, value]) => `${name}=${value}`).join("; ");
}

function comesFromFrame(headers: Headers, pathname: string): boolean {
  if (isFramePath(pathname)) {
    return true;
  }
  // Only our own documents send a same-origin frame Referer.
  const referer = URL.parse(headers.get("referer") ?? "");
  if (referer) {
    const fetchSite = headers.get("sec-fetch-site");
    const forwardedHost = headers.get("x-forwarded-host");
    const forwardedProto = headers.get("x-forwarded-proto") ?? "http";
    const forwardedOrigin = forwardedHost
      ? URL.parse(`${forwardedProto}://${forwardedHost}`)?.origin
      : undefined;
    return (
      isFramePath(referer.pathname) &&
      (fetchSite === null || fetchSite === "same-origin") &&
      (referer.host === headers.get("host") ||
        referer.origin ===
          URL.parse(coreClientEnv.NEXT_PUBLIC_APP_URL)?.origin ||
        // The proxy rewrites Host; forwarded headers alone cannot prove origin.
        (fetchSite === "same-origin" && referer.origin === forwardedOrigin))
    );
  }
  // Some browsers and extensions drop the Referer. A document of ours always
  // holds a main lead cookie, a cross-site frame never does.
  const pairs = readPairs(headers.get("cookie") ?? "");
  return (
    headers.get("sec-fetch-site") === "same-origin" &&
    pathname.startsWith("/api/") &&
    !pairs.has(LEAD_ID_COOKIE_NAME) &&
    !pairs.has(AUTH_TOKEN_COOKIE_NAME)
  );
}

/** Return the replacement only when the request actually needs a cookie rewrite. */
export function frameIdentityCookieHeader(
  headers: Headers,
  pathname: string,
): string | null {
  const cookieHeader = headers.get("cookie");
  if (
    !cookieHeader?.includes(`${FRAME_LEAD_ID_COOKIE_NAME}=`) ||
    !comesFromFrame(headers, pathname)
  ) {
    return null;
  }
  const translated = withFrameIdentity(cookieHeader);
  return translated === cookieHeader ? null : translated;
}

/** Translate a frame's request in place. Returns whether anything changed. */
export function applyFrameIdentity(
  headers: Headers,
  pathname: string,
): boolean {
  const translated = frameIdentityCookieHeader(headers, pathname);
  if (translated === null) {
    return false;
  }
  headers.set("cookie", translated);
  return true;
}
