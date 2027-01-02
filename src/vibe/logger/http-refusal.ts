import { createHash } from "node:crypto";

import { decodeJwt } from "jose/jwt/decode";
import { publicLink } from "next-vibe/core/i18n/core/public-link";
import type { NextRequest } from "next-vibe/ui/lib/request";

import {
  AUTH_TOKEN_COOKIE_NAME,
  BEARER_LEAD_ID_SEPARATOR,
  CSRF_TOKEN_COOKIE_NAME,
  LEAD_ID_COOKIE_NAME,
  VISITOR_PASS_COOKIE_NAME,
} from "@/env/constants";
import { isRedirectOnlyPagePath } from "@/seo/legacy-routes";

import { coreEnv } from "../core/env";
import type { CountryLanguage } from "../core/i18n/core/config";
import type { VerifiedCrawlerId } from "../identity/middleware/lead-id/verified-crawler";
import { CREDIT_USAGE_NATIVE_HEADER } from "../platforms/platforms";
import { serverSystemEnv } from "../platforms/web/env";
import { DOCUMENT_EDGE_REQUEST_HEADER } from "../realtime/core/proxy-timing";
import {
  DOCUMENT_LEAD_HEADER,
  IDENTITY_RENEWED_HEADER,
  LOST_IDENTITY_HEADER,
  type LostIdentityReason,
  readDocumentLeadState,
  readLostIdentityReason,
} from "./document-lead-timing";
import { hashHttpRefusalGroup } from "./fingerprint-identity";
import {
  forwardedHttpClientIp,
  readProxyCallerAddress,
} from "./http-client-address";
import { OperationalOutcome } from "./operational-outcomes";
import { PAGE_BUILD_HEADER_NAME, readPageBuildId } from "./page-build-header";
import { userAgentFamily } from "./request-diagnostics";
import type { EndpointLogger, LoggerMetadata } from "./types";

const ID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const SESSION_JWT = /^[\w-]+\.[\w-]+\.[\w-]+$/;
const SERVER_GROUP = Symbol.for("next-vibe.logger.http-refusal-group");

type CallerOrigin =
  | "app"
  | "extension"
  | "other-web"
  | "opaque"
  | "other"
  | null;

type CallerIdentity = { userId: string | null; leadId: string | null };
export type HttpCaller = CallerIdentity & {
  ip: string | null;
  ipSource: "ha-edge" | "proxy-peer" | "unavailable" | "forwarded";
  presentedLeadId: string | null;
  userAgentFamily: string;
  userAgentPresent?: boolean;
  cookieHeaderPresent: boolean;
  sessionCookiePresent: boolean;
  leadCookiePresent: boolean;
  authorizationPresent: boolean;
  reportedPageBuildId: string | null;
  requestContext?: {
    origin: CallerOrigin;
    referer: CallerOrigin;
    fetchSite: string | null;
    fetchMode: string | null;
    fetchDestination: string | null;
    edgeClientHint: boolean;
    electronUserAgent: boolean;
    /** The user agent names a general-purpose HTTP tool ({@link HTTP_TOOL_USER_AGENT}). */
    httpToolUserAgent?: boolean;
    /**
     * An API credential other than our session token: a Bearer token that is
     * not a session JWT, or an `x-api-key` header. The OpenAI/Anthropic
     * compatible API's customers send their key this way from curl or
     * python-requests.
     */
    apiCredentialPresent?: boolean;
    /** An Authorization header that is not "Bearer <token>": no route reads it. */
    unusableAuthorization?: boolean;
    /** The address names a secret file of a server ({@link SECRET_FILE_PATH}). */
    secretFileProbe?: boolean;
    guestLeadOnlyBearer?: boolean;
    nativeClient?: boolean;
    /** The request carries an Accept-Language header (every browser sends one). */
    acceptLanguagePresent?: boolean;
    /**
     * The Referer is one of our pages that only redirects
     * ({@link isRedirectOnlyPagePath}): browsers never send it.
     */
    redirectOnlyReferer?: boolean;
    /**
     * The request names the edge request that served its document. `callApi`
     * sends it from our own page even when the page cannot read its build id.
     */
    documentReceiptPresent?: boolean;
    reportedDocumentLeadState?: ReturnType<typeof readDocumentLeadState>;
    renewalDocumentLeadState?: ReturnType<typeof readDocumentLeadState>;
    identityRenewed?: boolean;
    /** Why the page behind this call stayed without an identity. */
    lostIdentity?: LostIdentityReason | null;
    csrfCookiePresent?: boolean;
    /**
     * Cookies a document sets beside the visitor id: one of them arriving
     * without it shows that the browser kept that answer only in part.
     */
    visitorPassCookiePresent?: boolean;
    localeCookiePresent?: boolean;
  };
};
export type HttpRefusalLog = {
  [SERVER_GROUP]: string;
  httpRefusalGroup: string;
  httpRefusalClass: string;
  httpCaller: HttpCaller;
  presentedLeadTag?: string;
};

/** Browsers that attach Sec-Fetch-* metadata to every HTTPS request they send. */
const FETCH_METADATA_BROWSER_FAMILIES = new Set([
  "chrome",
  "chrome-mobile",
  "edge",
  "edge-mobile",
  "opera",
  "opera-mobile",
  "firefox",
  "firefox-mobile",
]);

/** Safari and WebKit views: fetch metadata only from 16.4 on. */
const SAFARI_FAMILIES = new Set(["safari", "safari-mobile"]);

/** Files no page, client or customer of ours asks for, only a scanner does. */
const SECRET_FILE_PATH =
  /\/(?:\.|%2e)(?:env|git|aws|ssh|svn|htpasswd|htaccess)(?:[./]|$)/i;

/** User agents no browser sends: HTTP libraries and unknown tools. */
const NON_BROWSER_FAMILIES = new Set(["script", "other"]);

/** True for user agent families that always send Sec-Fetch-* over HTTPS. */
export function sendsFetchMetadata(family: string): boolean {
  return FETCH_METADATA_BROWSER_FAMILIES.has(family);
}

/**
 * A caller whose user agent claims Chromium or Firefox but whose request has
 * none of the fetch metadata those browsers attach to every HTTPS request
 * and no page build header (our web client sends it on every same-origin
 * call). No first-party client sends this: the native app, CLI and remote
 * instances do not claim a browser user agent. It is a script reusing a
 * browser user agent (prod `frD_eY1kXDUEfdZa` GET `chat/threads/1`,
 * `I0tkwHRmfVL67Qj0` urlencoded login POST). A copied Origin or Referer does
 * not make it a browser: prod `tjRQnJXc890zc0xT`, `YY8d1aGxN0MsRw2D` and
 * `UHSeZQDbi0XF6yWP` (2026-12-11 01:28-01:38) were one session replaying
 * ai-stream and thread reads with a Chrome user agent, our Origin and
 * Referer, a stale CSRF header and no fetch metadata or build header.
 */
export function isBrowserImpersonatingScript(caller: HttpCaller): boolean {
  const context = caller.requestContext;
  if (
    context !== undefined &&
    SAFARI_FAMILIES.has(caller.userAgentFamily) &&
    context.acceptLanguagePresent === false &&
    !caller.cookieHeaderPresent &&
    caller.reportedPageBuildId === null &&
    !context.electronUserAgent
  ) {
    // Safari before 16.4 sends no fetch metadata, so that cannot tell it
    // apart. But WebKit attaches Accept-Language to every request, page loads
    // and fetch() alike, and our pages add cookies and the build header. A
    // Safari user agent with none of the three is a script's (prod
    // j2vjoA_KH5zLqFn9 2026-12-19 18:57: GET uncensored-consent, iPhone
    // Safari UA, no Accept-Language, Origin, Referer, cookies or build header).
    return true;
  }
  return (
    context !== undefined &&
    FETCH_METADATA_BROWSER_FAMILIES.has(caller.userAgentFamily) &&
    caller.reportedPageBuildId === null &&
    // Chromium and Firefox send the full Sec-Fetch-{Site,Mode,Dest} triple on
    // every HTTPS request. A missing or partial subset (lone sec-fetch-mode
    // from Node/undici, prod j2vjoA_KH5zLqFn9 2026-12-19, or lone
    // sec-fetch-site without mode/dest from a script, prod X_kM..NvO3
    // 2026-12-20) is never a real browser.
    (context.fetchSite === null ||
      (context.fetchMode === null && context.fetchDestination === null)) &&
    !context.electronUserAgent
  );
}

/**
 * User agents of general-purpose HTTP tools that none of our clients send:
 * the web app runs in a browser and sends the page build header, the native
 * app sends okhttp or CFNetwork, the CLI and remote instances send Bun's.
 * Coding agents' own HTTP clients count too (prod _tYrq77lkma1gUnS
 * 2026-12-18: `codex_cli_rs/0.44.0` posting api-keys with no credentials).
 * Node's built-in fetch sends the bare user agent `node` (undici outside
 * Node: `undici`) and `Sec-Fetch-Mode: cors` without `Sec-Fetch-Site`, a pair
 * no browser sends; every server-side client of ours runs on Bun (prod
 * S1jEY-9Q0LnIFrGN 2026-12-18: an ai-stream POST with a Firefox user's copied
 * cookies, Origin and Referer but no CSRF header).
 */
const HTTP_TOOL_USER_AGENT =
  /^(?:(?:curl|wget|python-requests|python-urllib|python-httpx|aiohttp|go-http-client|libwww-perl|httpie|postmanruntime|insomnia|apache-httpclient|java|scrapy|guzzlehttp|ruby|codex_cli_rs|axios|node-fetch|undici)\/|(?:node|undici)$)/i;

/**
 * A caller that reports browser fetch metadata for a same-origin script
 * request (`fetch()`/XHR: mode cors, destination empty) but lacks the page
 * build header. Every own-endpoint call of the web client goes through
 * `callApi` (raw `fetch()` is banned), and `callApi` adds that header to each
 * same-origin request, so a request without it was not made by our client
 * code: someone replays or forges the request from another tool with browser
 * headers. Images, documents and beacons (no-cors / navigate) cannot carry
 * custom headers and are not matched, except requests no browser can send
 * ({@link isImpossibleBrowserRequest}). Prod 2026-12-09 05:55 and 06:07: two
 * ai-stream POSTs with `threadId: null` and with only `threadId` and
 * `userMessageId`, same IP, a fresh lead per request (the first request of
 * the context, no page load before it). Safari counts only when it reports the
 * same metadata (16.4 on), so an older one never matches (prod 2026-12-20
 * GOMGe-YBaiJ-d0Qo: ai-stream POST with a partial favoriteConfig). A page of
 * ours that could not read its build id still sends the document receipt.
 */
export function isForgedBrowserScriptRequest(caller: HttpCaller): boolean {
  const context = caller.requestContext;
  return (
    context !== undefined &&
    (FETCH_METADATA_BROWSER_FAMILIES.has(caller.userAgentFamily) ||
      (SAFARI_FAMILIES.has(caller.userAgentFamily) &&
        caller.userId === null)) &&
    context.origin === "app" &&
    (isImpossibleBrowserRequest(context) ||
      (caller.reportedPageBuildId === null &&
        context.documentReceiptPresent !== true &&
        context.fetchSite === "same-origin" &&
        context.fetchMode === "cors" &&
        context.fetchDestination === "empty")) &&
    !context.electronUserAgent
  );
}

/**
 * Fetch metadata no browser can send next to our Origin, so a copied build
 * header does not make it ours (prod hEh0nAGgtvbokssI, 3lBO315PVC4GOXX9,
 * nqBL183GE9HSK4Mv 2026-12-31): opened from the address bar (site `none`) yet
 * sent by our page, or a `cors` request for a document. The caller has already
 * matched our Origin, so no Referer is needed: an address bar load sends no
 * Origin (prod kocpdBQHdS7wnHlw 2027-01-02: a cookieless ai-stream POST).
 */
function isImpossibleBrowserRequest(
  context: NonNullable<HttpCaller["requestContext"]>,
): boolean {
  return (
    (context.fetchSite === "none" &&
      context.fetchMode === "navigate" &&
      context.fetchDestination === "document") ||
    (context.fetchMode === "cors" && context.fetchDestination === "document")
  );
}

/**
 * A caller whose user agent names curl, wget, python-requests or a similar
 * HTTP tool, without our page build header. A cookie or a session token does
 * not make it ours: such a script keeps the lead cookie we set on its first
 * call and may hold the session of an account it created (prod 2026-12-07
 * 185.228.3.0/24: curl walking chat, credits, newsletter and login routes
 * with a cookie jar and a fresh account). Its rejected request got the
 * correct 400/403 answer, so it is counted, not logged as our failure.
 * An API key does: customers of the OpenAI/Anthropic compatible API call it
 * from exactly these tools, and their rejected requests stay visible.
 */
export function isThirdPartyHttpToolCaller(caller: HttpCaller): boolean {
  const context = caller.requestContext;
  return (
    context?.httpToolUserAgent === true &&
    context.apiCredentialPresent !== true &&
    caller.reportedPageBuildId === null &&
    !context.electronUserAgent
  );
}

/**
 * The request may come from a person on one of our own pages: it carries our
 * page build header, the receipt of a document we served, or a session that
 * verified. A refusal of such a request can lock a real user out, so it is
 * never counted as a foreign script's.
 */
export function mayBeOwnClient(caller: HttpCaller): boolean {
  return (
    caller.userId !== null ||
    caller.reportedPageBuildId !== null ||
    caller.requestContext?.documentReceiptPresent === true
  );
}

/**
 * A script in a browser document that is not ours: the browser itself reports
 * a cross-site `fetch()` whose document has an opaque origin (sandboxed frame,
 * `data:` or local file) or withholds its origin and referer. Our pages call
 * their own origin, the native app, CLI and remote instances send no fetch
 * metadata, and the embed script names its host page's origin (prod
 * 2026-12-25 12:44-14:26: one address walked login, signup, credits, chat and
 * execute-tool routes this way and produced 20 separate error classes). A
 * request with an API key stays visible, like every customer's.
 */
export function isForeignDocumentScript(caller: HttpCaller): boolean {
  const context = caller.requestContext;
  return (
    context !== undefined &&
    context.fetchSite === "cross-site" &&
    context.fetchDestination === "empty" &&
    (context.fetchMode === "cors" || context.fetchMode === "no-cors") &&
    (context.origin === "opaque" || context.origin === null) &&
    context.referer === null &&
    context.apiCredentialPresent !== true &&
    !mayBeOwnClient(caller) &&
    !context.electronUserAgent
  );
}

/**
 * A caller whose user agent names no browser but whose headers claim one of
 * our pages (our Origin or Referer), or that sends `Sec-Fetch-Mode` without
 * `Sec-Fetch-Site`, a pair only HTTP libraries send (undici). Our pages add
 * the build header, and the native app, CLI and remote instances send neither
 * our Origin nor fetch metadata, so no client of ours looks like this (prod
 * pTA4b80ybQWpqeAH 2026-12-25: 1,200 ai-run POSTs in 90 s with a bare Mozilla
 * user agent, our Origin and Referer and no Accept-Language;
 * T35GIHgeE6P5xPHh: v1/responses with `{}` and no key). Accept-Language next
 * to a claimed page keeps an unrecognized real browser visible.
 * A lead-only bearer also qualifies when both page headers are copied from
 * our site and the referrer is a redirect that never serves a document.
 */
export function isUnbrandedClientPosingAsPage(caller: HttpCaller): boolean {
  const context = caller.requestContext;
  if (
    context === undefined ||
    !NON_BROWSER_FAMILIES.has(caller.userAgentFamily) ||
    mayBeOwnClient(caller) ||
    context.apiCredentialPresent === true ||
    context.electronUserAgent ||
    context.fetchSite !== null
  ) {
    return false;
  }
  if (caller.authorizationPresent) {
    return (
      context.guestLeadOnlyBearer === true &&
      context.nativeClient !== true &&
      !caller.cookieHeaderPresent &&
      context.origin === "app" &&
      context.redirectOnlyReferer === true &&
      context.fetchMode === null &&
      context.fetchDestination === null &&
      context.acceptLanguagePresent === false
    );
  }
  const claimsOurPage = context.origin === "app" || context.referer === "app";
  return (
    context.fetchMode !== null ||
    (claimsOurPage && context.acceptLanguagePresent === false)
  );
}

/**
 * The counted outcome for a rejected request from a caller that is provably
 * not one of our clients, or null when the rejection may concern our own
 * client and keeps its error or warning.
 */
export function foreignScriptRejectionOutcome(
  caller: HttpCaller | undefined,
):
  | typeof OperationalOutcome.BROWSER_IMPERSONATING_SCRIPT_REJECTED
  | typeof OperationalOutcome.FOREIGN_DOCUMENT_SCRIPT_REJECTED
  | typeof OperationalOutcome.HTTP_TOOL_REQUEST_REJECTED
  | typeof OperationalOutcome.SECRET_FILE_PROBE_REJECTED
  | null {
  if (caller === undefined) {
    return null;
  }
  if (caller.requestContext?.secretFileProbe === true) {
    return OperationalOutcome.SECRET_FILE_PROBE_REJECTED;
  }
  if (
    isBrowserImpersonatingScript(caller) ||
    isForgedBrowserScriptRequest(caller) ||
    isUnbrandedClientPosingAsPage(caller)
  ) {
    return OperationalOutcome.BROWSER_IMPERSONATING_SCRIPT_REJECTED;
  }
  if (isForeignDocumentScript(caller)) {
    return OperationalOutcome.FOREIGN_DOCUMENT_SCRIPT_REJECTED;
  }
  return isThirdPartyHttpToolCaller(caller)
    ? OperationalOutcome.HTTP_TOOL_REQUEST_REJECTED
    : null;
}

/**
 * A customer's API key call from an HTTP tool (curl, python-requests: never
 * our Bun CLI or remote instances) to the OpenAI-compatible surface (`v1/*`)
 * whose JSON body is an empty object. API key rejections stay visible because a
 * wrong field name can mean our docs are wrong; an empty body names no field
 * at all, so its 400 (which lists the required fields) is the whole answer
 * (prod `6Y_9Ban-z1RB6wng` 2026-12-09: v1/music with `{}` from a new key).
 */
export function emptyApiKeyBodyRejectionOutcome(
  caller: HttpCaller | undefined,
  endpointPath: string,
  bodyIsEmptyObject: boolean,
): typeof OperationalOutcome.API_KEY_EMPTY_BODY_REJECTED | null {
  return bodyIsEmptyObject &&
    caller?.requestContext?.apiCredentialPresent === true &&
    caller.requestContext.httpToolUserAgent === true &&
    caller.reportedPageBuildId === null &&
    endpointPath.startsWith("v1/")
    ? OperationalOutcome.API_KEY_EMPTY_BODY_REJECTED
    : null;
}

/**
 * A caller that is not a client of ours: a script posing as Chromium or
 * Firefox ({@link isBrowserImpersonatingScript}), or a client without any
 * browser user agent that presents no credentials at all (no cookie, no
 * Authorization) and no fetch metadata, origin, referer or page build header.
 * Every browser names Chrome, Firefox or Safari in its user agent and our
 * pages send the build header; the native app, CLI and remote instances
 * present Authorization or a cookie. So neither shape is one of our clients
 * (prod `_tYrq77lkma1gUnS` / `j0n461orP0hAqWSU`: a scanner walking API routes).
 */
export function isNonBrowserScriptCaller(caller: HttpCaller): boolean {
  if (isBrowserImpersonatingScript(caller)) {
    return true;
  }
  const context = caller.requestContext;
  return (
    context !== undefined &&
    NON_BROWSER_FAMILIES.has(caller.userAgentFamily) &&
    !caller.cookieHeaderPresent &&
    !caller.authorizationPresent &&
    caller.reportedPageBuildId === null &&
    context.fetchSite === null &&
    context.fetchMode === null &&
    context.fetchDestination === null &&
    context.origin === null &&
    context.referer === null &&
    !context.electronUserAgent
  );
}

function loggableId(value: string | undefined | null): string | null {
  return value && ID.test(value) ? value.toLowerCase() : null;
}

/** Link refused requests across peer addresses using the asserted lead. */
export function presentedLeadDiagnosticTag(
  caller: Pick<HttpCaller, "presentedLeadId"> | undefined,
): string | undefined {
  const leadId = loggableId(caller?.presentedLeadId);
  return leadId
    ? hashHttpRefusalGroup("presented-lead-cookie", [leadId])
    : undefined;
}

function classifyCallerOrigin(
  value: string | null,
  appOrigin: string | undefined,
): CallerOrigin {
  if (value === null) {
    return null;
  }
  if (value === "null") {
    return "opaque";
  }
  const parsed = URL.parse(value);
  if (parsed?.protocol === "http:" || parsed?.protocol === "https:") {
    return parsed.origin === appOrigin ? "app" : "other-web";
  }
  if (
    parsed?.protocol === "chrome-extension:" ||
    parsed?.protocol === "moz-extension:" ||
    parsed?.protocol === "safari-web-extension:"
  ) {
    return "extension";
  }
  return "other";
}

function hasApiCredential(headers: Headers): boolean {
  if (headers.has("x-api-key")) {
    return true;
  }
  const authorization = headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return false;
  }
  const token = authorization.slice(7).split(BEARER_LEAD_ID_SEPARATOR, 1)[0];
  return token !== undefined && token.length > 0 && !SESSION_JWT.test(token);
}

export function describeHttpCaller(
  request: NextRequest,
  identity?: CallerIdentity,
): HttpCaller {
  const leadCookie = request.cookies.get(LEAD_ID_COOKIE_NAME)?.value;
  const address: Pick<HttpCaller, "ip" | "ipSource"> =
    serverSystemEnv.HA_DB_ADMISSION && !serverSystemEnv.VIBE_DISABLE_PROXY
      ? readProxyCallerAddress(request.headers)
      : { ip: forwardedHttpClientIp(request.headers), ipSource: "forwarded" };
  const headers = request.headers;
  const authorization = headers.get("authorization");
  const guestBearerPrefix = `Bearer ${BEARER_LEAD_ID_SEPARATOR}`;
  const userAgent = headers.get("user-agent");
  const appOrigin = URL.parse(coreEnv.NEXT_PUBLIC_APP_URL)?.origin;
  const fetchSite = headers.get("sec-fetch-site");
  const fetchMode = headers.get("sec-fetch-mode");
  const fetchDestination = headers.get("sec-fetch-dest");
  return {
    ip: address.ip,
    ipSource: address.ipSource,
    userId: loggableId(identity?.userId),
    leadId: loggableId(identity?.leadId),
    // A cookie alone is an assertion, even if its format is valid.
    presentedLeadId: loggableId(leadCookie),
    userAgentFamily: userAgentFamily(userAgent),
    userAgentPresent: Boolean(userAgent?.trim()),
    cookieHeaderPresent: headers.has("cookie"),
    sessionCookiePresent: request.cookies.has(AUTH_TOKEN_COOKIE_NAME),
    leadCookiePresent: request.cookies.has(LEAD_ID_COOKIE_NAME),
    authorizationPresent: headers.has("authorization"),
    reportedPageBuildId: readPageBuildId(headers.get(PAGE_BUILD_HEADER_NAME)),
    // These are client-supplied hints. Keep only fixed categories and never
    // use them to grant access or to change the refusal fingerprint.
    requestContext: {
      origin: classifyCallerOrigin(headers.get("origin"), appOrigin),
      referer: classifyCallerOrigin(headers.get("referer"), appOrigin),
      fetchSite:
        ["same-origin", "same-site", "cross-site", "none"].find(
          (site) => site === fetchSite,
        ) ?? null,
      fetchMode:
        ["cors", "navigate", "no-cors", "same-origin", "websocket"].find(
          (mode) => mode === fetchMode,
        ) ?? null,
      fetchDestination:
        ["empty", "document", "iframe", "image", "script", "worker"].find(
          (destination) => destination === fetchDestination,
        ) ?? null,
      edgeClientHint: (headers.get("sec-ch-ua") ?? "").includes(
        '"Microsoft Edge"',
      ),
      electronUserAgent: /\bElectron\//.test(userAgent ?? ""),
      httpToolUserAgent: HTTP_TOOL_USER_AGENT.test(userAgent ?? ""),
      apiCredentialPresent: hasApiCredential(headers),
      unusableAuthorization:
        authorization !== null && authorizationForm(headers) !== "bearer",
      secretFileProbe: SECRET_FILE_PATH.test(
        URL.parse(request.url)?.pathname ?? "",
      ),
      guestLeadOnlyBearer:
        authorization?.startsWith(guestBearerPrefix) === true &&
        loggableId(authorization.slice(guestBearerPrefix.length)) !== null,
      nativeClient: headers.get(CREDIT_USAGE_NATIVE_HEADER) === "react-native",
      acceptLanguagePresent: Boolean(headers.get("accept-language")?.trim()),
      redirectOnlyReferer: isRedirectOnlyReferer(
        headers.get("referer"),
        appOrigin,
      ),
      documentReceiptPresent: headers.has(DOCUMENT_EDGE_REQUEST_HEADER),
      reportedDocumentLeadState:
        fetchSite === "same-origin"
          ? readDocumentLeadState(headers.get(DOCUMENT_LEAD_HEADER))
          : null,
      renewalDocumentLeadState:
        fetchSite === "same-origin"
          ? readDocumentLeadState(headers.get(IDENTITY_RENEWED_HEADER))
          : null,
      identityRenewed: headers.has(IDENTITY_RENEWED_HEADER),
      lostIdentity:
        fetchSite === "same-origin"
          ? readLostIdentityReason(headers.get(LOST_IDENTITY_HEADER))
          : null,
      csrfCookiePresent: request.cookies.has(CSRF_TOKEN_COOKIE_NAME),
      visitorPassCookiePresent: request.cookies.has(VISITOR_PASS_COOKIE_NAME),
      localeCookiePresent: request.cookies.has("lead_locale"),
    },
  };
}

function isRedirectOnlyReferer(
  value: string | null,
  appOrigin: string | undefined,
): boolean {
  const parsed = value ? URL.parse(value) : null;
  return (
    parsed !== null &&
    parsed.origin === appOrigin &&
    isRedirectOnlyPagePath(parsed.pathname)
  );
}

/**
 * Why a presented session token did not verify, read from the token alone
 * without trusting it: `expired` (its `exp` lies in the past: a browser drops
 * the cookie at the same moment, a script's cookie jar replays it), `malformed`
 * (not a JWT) or `unverified` (well formed and unexpired, yet the signature or
 * payload failed: forged or signed by another instance).
 */
export type SessionTokenState =
  | "absent"
  | "malformed"
  | "expired"
  | "unverified";

export function readSessionTokenState(
  request: NextRequest,
  nowMs: number = Date.now(),
): SessionTokenState {
  const token = request.cookies.get(AUTH_TOKEN_COOKIE_NAME)?.value;
  if (!token) {
    return "absent";
  }
  if (token.length > 4096 || !SESSION_JWT.test(token)) {
    return "malformed";
  }
  try {
    const { exp } = decodeJwt(token);
    return typeof exp === "number" && exp * 1000 <= nowMs
      ? "expired"
      : "unverified";
  } catch {
    return "malformed";
  }
}

/** Early refusals happen before route auth. Verify a session without any DB or cookie writes. */
export async function verifyHttpCallerSession(
  request: NextRequest,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<CallerIdentity | undefined> {
  const authorization = request.headers.get("authorization");
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice(7).split(BEARER_LEAD_ID_SEPARATOR, 1)[0]
    : request.cookies.get(AUTH_TOKEN_COOKIE_NAME)?.value;
  if (!token || token.length > 4096 || !SESSION_JWT.test(token)) {
    return undefined;
  }
  const auth = await import("../identity/auth/repository").catch(
    () => undefined,
  );
  if (!auth) {
    return undefined;
  }
  const verified = await auth.AuthRepository.verifyJwt(token, logger, locale);
  return verified.success
    ? { userId: verified.data.id, leadId: verified.data.leadId }
    : undefined;
}

export function httpRefusalMetadata(
  refusalClass: string,
  caller: HttpCaller,
  cohort?: "source-ip" | { verifiedTelemetryCrawler: VerifiedCrawlerId | null },
  /**
   * Stable request shape (route, reason, client family). When given it
   * replaces the caller in the group, so one refusal class on one route is one
   * row however many callers hit it. The caller stays in the stored sample.
   */
  shape?: readonly (string | number | boolean | null)[],
): HttpRefusalLog {
  const callerKey =
    cohort === "source-ip"
      ? ["ip", caller.ip]
      : cohort
        ? ["bot-telemetry", cohort.verifiedTelemetryCrawler]
        : shape !== undefined
          ? ["shape", ...shape]
          : caller.userId
            ? ["user", caller.userId]
            : caller.leadId
              ? ["lead", caller.leadId]
              : caller.ip
                ? ["ip", caller.ip]
                : ["unattributed", caller.userAgentFamily];
  const group = hashHttpRefusalGroup(refusalClass, callerKey);
  return {
    [SERVER_GROUP]: group,
    httpRefusalGroup: group,
    httpRefusalClass: refusalClass,
    httpCaller: caller,
    presentedLeadTag: presentedLeadDiagnosticTag(caller),
  };
}

/** Client-log reports may supply arbitrary metadata. Only use server groups. */
export function httpRefusalFingerprint(
  metadata: readonly LoggerMetadata[],
): string | undefined {
  for (const entry of metadata) {
    if (entry && typeof entry === "object" && SERVER_GROUP in entry) {
      const key = entry[SERVER_GROUP];
      if (typeof key === "string") {
        return key;
      }
    }
  }
  return undefined;
}

/**
 * A caller of the web app's cookie API shaped like a script, with no page
 * build header (our web client sends it on every same-origin call) and no
 * "Bearer" Authorization (our native app, CLI and remote instances send one):
 * - an HTTP tool user agent (curl, python-requests, ...), or
 * - a Chromium/Firefox user agent without Sec-Fetch-Mode or without
 *   Accept-Language (those browsers send both on every fetch), or
 * - a Safari user agent without Accept-Language (old Safari sends no fetch
 *   metadata, but WebKit always sends Accept-Language).
 * Its refusal points at the public API instead of only refusing (prod
 * uY7z3JUZO2vRi-a2 / SUePp5Awm-r560eM 2026-12-19: one address scripting
 * signup and ai-stream). API key callers already use that API.
 */
export function isScriptShapedCookieApiCaller(caller: HttpCaller): boolean {
  const context = caller.requestContext;
  if (
    context === undefined ||
    caller.reportedPageBuildId !== null ||
    (caller.authorizationPresent && context.unusableAuthorization !== true) ||
    context.apiCredentialPresent === true ||
    context.electronUserAgent
  ) {
    return false;
  }
  if (context.httpToolUserAgent === true) {
    return true;
  }
  if (FETCH_METADATA_BROWSER_FAMILIES.has(caller.userAgentFamily)) {
    return (
      context.fetchMode === null || context.acceptLanguagePresent === false
    );
  }
  return (
    SAFARI_FAMILIES.has(caller.userAgentFamily) &&
    context.acceptLanguagePresent === false
  );
}

/** The public API docs page a script is pointed at (never a /tools page). */
export function publicApiDocsUrl(): string {
  return publicLink("/docs/api", { origin: coreEnv.NEXT_PUBLIC_APP_URL });
}

/**
 * How a caller wrote its Authorization header, never what it holds. Only
 * "Bearer <token>" reaches a route, so the other forms end in a refusal.
 */
function authorizationForm(headers: Headers): string | null {
  const value = headers.get("authorization")?.trim();
  if (value === undefined) {
    return null;
  }
  if (value === "") {
    return "empty";
  }
  const [scheme, ...rest] = value.split(/\s+/);
  const named = ["bearer", "basic", "digest", "token"].find(
    (known) => known === scheme.toLowerCase(),
  );
  if (named === undefined) {
    return rest.length === 0 ? "no-scheme" : "other-scheme";
  }
  if (rest.length === 0) {
    return `${named}-without-token`;
  }
  return named === "bearer" && scheme !== "Bearer"
    ? "bearer-other-case"
    : named;
}

/**
 * Classification signals of one refused request, for the error row's
 * `recent_evidence` ring (OCCURRENCE_EVIDENCE_LOG_KEY in db-persist): the
 * signals a script-or-client judgement needs across many occurrences, not
 * only the latest sample. No raw address: `ipTag` is the first 16 hex chars
 * of SHA-256 of the address, so a read-only check can match it against the
 * address-keyed lead and signup rows (same address within +-10 min).
 */
export function refusalOccurrenceEvidence(
  caller: HttpCaller,
  headers?: Headers,
): Record<string, string | boolean | null> {
  const context = caller.requestContext;
  return {
    ua: caller.userAgentFamily,
    fetch: [
      context?.fetchSite ?? "-",
      context?.fetchMode ?? "-",
      context?.fetchDestination ?? "-",
    ].join("/"),
    origin: context?.origin ?? null,
    clientHints: headers ? headers.has("sec-ch-ua") : null,
    acceptLanguage: headers
      ? headers.has("accept-language")
      : (context?.acceptLanguagePresent ?? null),
    buildHeader: caller.reportedPageBuildId !== null,
    cookie: caller.cookieHeaderPresent,
    leadCookie: caller.leadCookiePresent,
    sessionCookie: caller.sessionCookiePresent,
    authorization: caller.authorizationPresent,
    authorizationForm: headers ? authorizationForm(headers) : null,
    guestLeadOnlyBearer: context?.guestLeadOnlyBearer === true,
    nativeClient: context?.nativeClient === true,
    httpTool: context?.httpToolUserAgent === true,
    redirectOnlyReferer: context?.redirectOnlyReferer === true,
    documentReceipt: context?.documentReceiptPresent === true,
    documentLeadState: context?.reportedDocumentLeadState ?? null,
    renewalDocumentLeadState: context?.renewalDocumentLeadState ?? null,
    identityRenewed: context?.identityRenewed ?? null,
    lostIdentity: context?.lostIdentity ?? null,
    csrfCookie: context?.csrfCookiePresent ?? null,
    visitorPassCookie: context?.visitorPassCookiePresent ?? null,
    localeCookie: context?.localeCookiePresent ?? null,
    scriptShape: isScriptShapedCookieApiCaller(caller),
    ipTag: caller.ip
      ? createHash("sha256").update(caller.ip).digest("hex").slice(0, 16)
      : null,
  };
}
