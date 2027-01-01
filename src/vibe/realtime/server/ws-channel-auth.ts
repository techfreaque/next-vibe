/**
 * WebSocket Channel Authorization
 *
 * Channel-level access control for WS subscriptions.
 * Called at both upgrade time (channel query param) and subscribe-message time.
 *
 * Auth model:
 *   user/{userId}/ws-*       — user-scoped endpoint channels; only the matching
 *                              user (also how a reverse-ws connector, authed as
 *                              the peer user, joins the bridge endpoint's channel)
 *   ws-* endpoint channels   — rebuilt from the client's structured descriptor
 *                              (anti-spoof), role check via permissionsRegistry,
 *                              then the route's resolveChannel decides admission
 */

import { z } from "zod";

import {
  AUTH_TOKEN_COOKIE_NAME,
  CSRF_TOKEN_COOKIE_NAME,
  LEAD_ID_COOKIE_NAME,
  VISITOR_PASS_COOKIE_NAME,
} from "@/env/constants";

import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import {
  type CountryLanguage,
  defaultLocale,
} from "../../core/i18n/core/config";
import type { EndpointAccessDenial } from "../../core/permissions/types";
import type { ChannelDecision } from "../../core/route/handler-realtime";
import { trackBackgroundWork } from "../../core/utils/background-work";
import { parseError } from "../../core/utils/parse-error";
import type { JwtPayloadType } from "../../identity/auth/types";
import { appOpenedSocket } from "../../identity/lead/app-seen";
import { visitorClient } from "../../identity/lead/visitor-pass-store";
import { countVisitor } from "../../identity/lead/visitor-watch";
import { UserPermissionRole } from "../../identity/roles/enum";
import { GUEST_COOKIE_PROBE } from "../../logger/document-lead-timing";
import { forwardedHttpClientIp } from "../../logger/http-client-address";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import { createEndpointLogger } from "../../logger/server";
import type { EndpointLogger } from "../../logger/types";
import {
  FRAME_SOCKET_PARAM,
  withFrameIdentity,
} from "../../platforms/vibe-frame/frame-identity";
import {
  LeadCollection,
  leadCollectionChannel,
  SharedCollection,
  sharedCollectionChannel,
  sharedCollectionRequiresAdmin,
} from "../core/account-collection";
import { buildUserWsChannel, buildWsChannel } from "../core/channel";
import type { WsChannelDescriptor } from "../core/types";
import type { WsChannelEntry } from "./ws-channel-registry";

// ─── Endpoint registry lookup ─────────────────────────────────────────────────
// Endpoint channels are authorized from the client's structured descriptor, not
// by parsing the channel string. We index registry entries by endpointPath+method
// so a descriptor maps straight to its entry (and its resolveChannel).

interface IndexedChannelEntry {
  /** "path/segments|METHOD" key for descriptor lookup. */
  key: string;
  entry: WsChannelEntry;
}

let endpointChannelCache: IndexedChannelEntry[] | null = null;

function descriptorKey(
  endpointPath: readonly string[],
  method: string,
): string {
  return `${endpointPath.join("/")}|${method}`;
}

async function getEndpointChannels(): Promise<IndexedChannelEntry[]> {
  if (endpointChannelCache) {
    return endpointChannelCache;
  }
  const { getWsEndpoints } = await import("./ws-channel-registry");
  const wsEndpoints = await getWsEndpoints();
  endpointChannelCache = wsEndpoints.map((entry) => ({
    key: descriptorKey(entry.endpoint.path, entry.endpoint.method),
    entry,
  }));
  return endpointChannelCache;
}

// ─── Cookie auth ──────────────────────────────────────────────────────────────

function hasNoCookieButProbe(cookieHeader: string): boolean {
  return cookieHeader
    .split(";")
    .every((pair) =>
      ["", GUEST_COOKIE_PROBE].includes(pair.split("=")[0]?.trim() ?? ""),
    );
}

/**
 * A refused upgrade from our own page (build id on the URL, same origin, our
 * public app) that carries no cookie of ours and no query credential: the
 * browser cleared or blocks this site's storage after the document set the
 * lead cookie. The probe the page sets while it asks for a new identity
 * (lost-identity.ts) says the same (prod Kbwum2eucekbh8pJ 12-28 16:30).
 * Classification only; the upgrade is refused either way.
 */
export function isAppUpgradeWithoutCookies(input: {
  documentBuildId: string | null;
  verifiedCrawler: boolean;
  cookieHeader: string;
  searchParams: URLSearchParams;
  fetchSite: string | null;
  originRelation: string;
  originHostMatchesUpgradeHost: boolean | null;
}): boolean {
  return (
    input.documentBuildId !== null &&
    !input.verifiedCrawler &&
    hasNoCookieButProbe(input.cookieHeader) &&
    !input.searchParams.has("token") &&
    !input.searchParams.has("leadId") &&
    // Chrome sends no fetch metadata on the socket handshake; the Origin
    // header (public app, same host) is the browser's own word for it. Prod
    // 12cff844 (2026-12-11 21:37): Chrome/158 with no cookie at all, fetchSite
    // null, while its credits read from the same page one second earlier was
    // already refused as cookies cleared (same-origin fetch metadata).
    (input.fetchSite === "same-origin" || input.fetchSite === null) &&
    input.originRelation === "public-app" &&
    input.originHostMatchesUpgradeHost === true
  );
}

/**
 * Our own page (build id, same origin, public app) upgrading with the
 * script-visible theme/locale cookies but neither a lead nor a session
 * cookie: the document was rendered leadless (lead pool congested, a lead
 * insert that failed, crawler-shaped headers), so no identity exists yet.
 * The page's first API call provisions the lead and the socket's retry then
 * authenticates. Prod 12cff844 (2026-12-06..10): Firefox tabs with only
 * theme_v2 + locale cookies retrying /ws.
 */
export function isLeadlessAppPageUpgrade(input: {
  documentBuildId: string | null;
  verifiedCrawler: boolean;
  cookieHeader: string;
  leadCookieState: "absent" | "empty" | "present";
  sessionCookieState: "absent" | "empty" | "present";
  searchParams: URLSearchParams;
  fetchSite: string | null;
  originRelation: string;
  originHostMatchesUpgradeHost: boolean | null;
}): boolean {
  return (
    input.documentBuildId !== null &&
    !input.verifiedCrawler &&
    input.cookieHeader.length > 0 &&
    input.leadCookieState === "absent" &&
    input.sessionCookieState === "absent" &&
    !input.searchParams.has("token") &&
    !input.searchParams.has("leadId") &&
    (input.fetchSite === "same-origin" || input.fetchSite === null) &&
    input.originRelation === "public-app" &&
    input.originHostMatchesUpgradeHost === true
  );
}

/**
 * An upgrade with neither a cookie nor a query credential that none of our
 * pages can have opened. One of three things gives it away:
 * - an Origin but no build stamp, which every page of ours puts on the URL
 *   (prod Kbwum2eucekbh8pJ 12-18: a script replaying /ws);
 * - the Origin of another site (prod 2vA-cPxr2cGhQZXj: our URL copied);
 * - a browser's name without the Origin every browser sends with a socket
 *   (prod 2GxvLkIOYkzHJDp3: the same address, 11 times in 12 s). Our own
 *   servers send no browser name, so a peer that lost its credentials stays a
 *   warning.
 * Classification only; the upgrade is refused either way.
 */
export function isForeignCookielessUpgrade(input: {
  documentBuildId: string | null;
  verifiedCrawler: boolean;
  cookieHeader: string;
  searchParams: URLSearchParams;
  userAgent: string | undefined;
  originRelation: string;
  originHostMatchesUpgradeHost: boolean | null;
}): boolean {
  const notOpenedByOurPage =
    input.originRelation === "absent"
      ? input.userAgent?.startsWith("Mozilla/") === true
      : input.documentBuildId === null ||
        (input.originRelation === "other-web-origin" &&
          input.originHostMatchesUpgradeHost === false);
  return (
    notOpenedByOurPage &&
    !input.verifiedCrawler &&
    // Also a Cookie header without one readable name (prod Kbwum2eucekbh8pJ 12-29).
    describeCookieNames(input.cookieHeader).length === 0 &&
    !input.searchParams.has("token") &&
    !input.searchParams.has("leadId") &&
    !input.searchParams.has("ticket")
  );
}

/**
 * A page rendered for a crawler or automation browser carries no guest lead:
 * the lead middleware serves declared crawlers (HeadlessChrome, ...) and
 * verified search bots their documents without provisioning one. Its socket
 * therefore has no identity by design, unlike a real browser that lost its
 * lead cookie. Prod Kbwum2 (2026-12-09 19:56): HeadlessChrome/152 with only
 * the script-visible theme and locale cookies.
 */
export function isCrawlerPageUpgradeWithoutLead(input: {
  crawler: boolean;
  leadCookieState: "absent" | "empty" | "present";
  searchParams: URLSearchParams;
}): boolean {
  return (
    input.crawler &&
    input.leadCookieState === "absent" &&
    !input.searchParams.has("token") &&
    !input.searchParams.has("leadId")
  );
}

/** Host comparisons are diagnostic only. They never participate in admission. */
export function describeWsUpgradeOrigin(
  headers: Headers,
  requestUrl: URL,
  publicAppUrl: string,
): {
  originRelation: string;
  originHostMatchesUpgradeHost: boolean | null;
} {
  const origin = headers.get("origin");
  const parsed = origin === null ? null : URL.parse(origin);
  if (
    !parsed ||
    (parsed.protocol !== "https:" && parsed.protocol !== "http:")
  ) {
    return {
      originRelation:
        origin === null
          ? "absent"
          : origin === "null"
            ? "opaque"
            : "invalid-or-non-web",
      originHostMatchesUpgradeHost: null,
    };
  }
  // Reverse proxies may rewrite the upstream host. Compare to the ingress
  // host when it is available, including any non-default port.
  const host =
    headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    headers.get("host") ||
    requestUrl.host;
  const upgradeUrl = URL.parse(`${parsed.protocol}//${host}`);
  const publicUrl = URL.parse(publicAppUrl);
  return {
    originRelation: !publicUrl
      ? "public-origin-unavailable"
      : parsed.origin === publicUrl.origin
        ? "public-app"
        : "other-web-origin",
    originHostMatchesUpgradeHost: upgradeUrl
      ? parsed.host === upgradeUrl.host
      : null,
  };
}

/** Parse a single cookie value from a Cookie header string */
function parseCookieValue(
  cookieHeader: string,
  name: string,
): string | undefined {
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return match?.[1];
}

function credentialState(
  value: string | null | undefined,
): "absent" | "empty" | "present" {
  return value === null || value === undefined
    ? "absent"
    : value === ""
      ? "empty"
      : "present";
}

/**
 * Names (never values) of the cookies a refused upgrade did carry, at most 8,
 * identifier-shaped only. Prod Kbwum2 (2026-12-08 15:07): a same-origin page
 * upgrade sent a Cookie header with none of our three cookies while its IP
 * and user agent created 7 leads in 5 s (every Set-Cookie dropped). The names
 * tell a browser that keeps only script-set cookies from one that never
 * received ours.
 */
export function describeCookieNames(cookieHeader: string): string[] {
  return cookieHeader
    .split(";")
    .map((pair) => pair.split("=", 1)[0]?.trim() ?? "")
    .filter((name) => /^[A-Za-z0-9_.-]{1,40}$/.test(name))
    .slice(0, 8);
}

/** Mirror the authentication parser and record only credential presence. */
export function describeWsUpgradeCredentials(
  cookieHeader: string,
  query: URLSearchParams,
): {
  leadCookieState: "absent" | "empty" | "present";
  leadQueryState: "absent" | "empty" | "present";
  sessionCookieState: "absent" | "empty" | "present";
  csrfCookieState: "absent" | "empty" | "present";
} {
  return {
    leadCookieState: credentialState(
      parseCookieValue(cookieHeader, LEAD_ID_COOKIE_NAME),
    ),
    leadQueryState: credentialState(query.get("leadId")),
    sessionCookieState: credentialState(
      parseCookieValue(cookieHeader, AUTH_TOKEN_COOKIE_NAME),
    ),
    csrfCookieState: credentialState(
      parseCookieValue(cookieHeader, CSRF_TOKEN_COOKIE_NAME),
    ),
  };
}

/** Who a connection belongs to, and which credential said so. */
export interface WsAuth {
  user: JwtPayloadType;
  /** Set when a session row backs the connection; it ends with the session. */
  sessionId?: string;
  source:
    | "browser-session"
    | "cookie-jwt"
    | "query-token"
    | "guest"
    | "rejected-cookie"
    | "rejected-query"
    | "ticket";
}

/**
 * Verify JWT and extract userId + leadId from the connection request.
 * "unavailable": the database could not confirm the account. Refuse the
 * handshake then, a guest socket would be denied every channel of the person.
 *
 * Sources (checked in order):
 *   1. httpOnly cookies (browser clients)
 *   2. URL query params ?token=...&leadId=... (server-to-server, e.g. self-hosted relay)
 */
export async function authenticateWsRequest(
  req: Request,
  logger: EndpointLogger,
  options?: {
    /**
     * This host's own process opened the socket (selfHub param, loopback
     * peer, no Origin). Its KeyedRemoteSignal JWT is signed in-process
     * without a session row, so only the account gate applies to it.
     */
    selfHub?: boolean;
  },
): Promise<WsAuth | "unavailable" | null> {
  const url = new URL(req.url);
  // A cross-site page must never ride the visitor's cookies into a socket
  // (frame-redeemed cookies are SameSite=None). Browsers mark the handshake;
  // server-to-server clients send no Sec-Fetch-Site and use query params.
  const crossSite = req.headers.get("sec-fetch-site") === "cross-site";
  const sentCookies = crossSite ? "" : (req.headers.get("cookie") ?? "");
  const cookieHeader =
    url.searchParams.get(FRAME_SOCKET_PARAM) === "1"
      ? withFrameIdentity(sentCookies)
      : sentCookies;
  if (crossSite && req.headers.has("cookie")) {
    logger.debug("[WS] Cross-site upgrade - cookies ignored", {
      origin: req.headers.get("origin") ?? undefined,
    });
  }

  // A browser whose upgrade arrives without our lead cookie (iOS Chrome
  // WKWebView, data-saver proxies) names its identity with a single-use
  // ticket it fetched over HTTP, where the cookies do travel.
  const ticketParam = url.searchParams.get("ticket");
  if (
    ticketParam &&
    !crossSite &&
    !parseCookieValue(cookieHeader, LEAD_ID_COOKIE_NAME)
  ) {
    const { redeemWsTicket } = await import("./ws-ticket");
    const redeemed = await redeemWsTicket(ticketParam);
    if (!redeemed.ok) {
      logger.warn("[WS] Upgrade ticket refused", { reason: redeemed.reason });
    } else if (redeemed.user.isPublic) {
      return { user: redeemed.user, source: "ticket" };
    } else {
      const { checkWsAccountAccess, registerTicketSession } =
        await import("../../identity/auth/ws-auth");
      const accountAccess = await checkWsAccountAccess(
        redeemed.user.id,
        logger,
      );
      if (
        accountAccess === "active" &&
        (!redeemed.sessionId ||
          (await registerTicketSession(redeemed.user, redeemed.sessionId)))
      ) {
        return {
          user: redeemed.user,
          source: "ticket",
          sessionId: redeemed.sessionId,
        };
      }
      if (accountAccess === "unavailable") {
        return "unavailable";
      }
      if (accountAccess === "inactive") {
        logger.warn("[WS] Upgrade ticket of an inactive account refused");
      }
    }
  }

  const cookieToken = parseCookieValue(cookieHeader, AUTH_TOKEN_COOKIE_NAME);
  const token = cookieToken ?? url.searchParams.get("token") ?? null;
  const leadId =
    parseCookieValue(cookieHeader, LEAD_ID_COOKIE_NAME) ||
    url.searchParams.get("leadId") ||
    null;

  // A browser can lose the lead cookie and keep the session cookie, which
  // names account and lead itself (prod WL295dTzOff1FDmn).
  if (!leadId && !cookieToken) {
    return null;
  }

  if (token) {
    try {
      const { checkWsAccountAccess, validateWsSession, verifyWsJwt } =
        await import("../../identity/auth/ws-auth");
      const result = await verifyWsJwt(token, logger, defaultLocale);

      if (result.success && !cookieToken && !result.data.isPublic) {
        if (options?.selfHub === true) {
          // Self-hub tokens carry no session row, but a deleted, deactivated
          // or banned account loses them at once.
          const accountAccess = await checkWsAccountAccess(
            result.data.id,
            logger,
          );
          if (accountAccess === "active") {
            return { user: result.data, source: "query-token" };
          }
          if (accountAccess === "unavailable") {
            return "unavailable";
          }
          if (accountAccess === "inactive") {
            logger.warn(
              "[WS] Self-hub token rejected for an inactive account",
              {
                requestId: url.searchParams.get("requestId") ?? undefined,
              },
            );
          }
        } else {
          // Connector tokens are session-backed (peer login or
          // mintReverseSessionToken), like every token the HTTP layer takes.
          // A logged-out or revoked session stops opening sockets at once
          // instead of at JWT expiry.
          const session = await validateWsSession(
            token,
            result.data.id,
            defaultLocale,
            logger,
          );
          if (session === "unavailable") {
            return "unavailable";
          }
          if (session) {
            return { ...session, source: "query-token" };
          }
          logger.warn(
            "[WS] Query token without a live session - connecting as guest",
            {
              connectorInstanceId:
                url.searchParams.get("connectorInstanceId") ?? undefined,
            },
          );
        }
      } else if (result.success && result.data.isPublic) {
        return {
          user: result.data,
          source: cookieToken ? "cookie-jwt" : "query-token",
        };
      } else if (result.success) {
        // Browser cookie: the page treats a JWT whose session row is gone
        // (logout elsewhere, deleted or suspended account) as a guest, so the
        // socket must too. Otherwise the tab renders as guest and asks for
        // user/{leadId}/… while the socket claims the user id, and every
        // subscribe is denied ("client-guest-socket-user"; 2026-11-16/17 two
        // deleted accounts kept a valid JWT cookie for a day).
        const session = await validateWsSession(
          token,
          result.data.id,
          defaultLocale,
          logger,
        );
        if (session === "unavailable") {
          return "unavailable";
        }
        if (session) {
          return { ...session, source: "browser-session" };
        }
        logger.debug("[WS] Cookie JWT has no live session - socket is public", {
          userId: result.data.id,
        });
      } else if (!cookieToken) {
        // Server-to-server connector token rejected: it will fall back to a
        // guest socket whose user/{id} subscriptions all get denied. Say why.
        logger.warn("[WS] Query token rejected - connecting as guest", {
          connectorInstanceId:
            url.searchParams.get("connectorInstanceId") ?? undefined,
          reason: result.message,
        });
      }
    } catch {
      logger.debug("[WS] JWT verification failed during upgrade");
    }
  }

  if (!leadId) {
    return null;
  }

  // Public (unauthenticated) connection
  appOpenedSocket(leadId, logger);
  trackBackgroundWork(
    countVisitor({
      entrance: "socket",
      pass: parseCookieValue(cookieHeader, VISITOR_PASS_COOKIE_NAME),
      bareLeadId: leadId,
      sessionUserId: null,
      leadId,
      client: visitorClient(
        forwardedHttpClientIp(req.headers),
        req.headers.get("user-agent") ?? "",
      ),
      logger,
    }),
  );
  return {
    user: {
      isPublic: true,
      leadId,
      roles: [UserPermissionRole.PUBLIC],
    },
    source: cookieToken
      ? "rejected-cookie"
      : token
        ? "rejected-query"
        : "guest",
  };
}

export function canRegisterConnectorSocket(
  auth: WsAuth,
  selfHub: boolean,
): boolean {
  // Only a session-backed query token represents a remote connector.
  return !selfHub && auth.source === "query-token" && !auth.user.isPublic;
}

// ─── Denial diagnostics ───────────────────────────────────────────────────────

/**
 * Diagnostic fields for a denied subscribe. For `user/{uid}/…` channels it
 * tells WHY the prefix did not match: a tab that still holds the guest identity
 * after a login (in this or another tab) asks for `user/{leadId}/…` while its
 * reconnected socket carries the logged-in cookie (`identityMismatch:
 * "client-guest-socket-user"`); that tab then receives no user-channel events
 * until it reloads. `"socket-guest-other-uid"` = a guest socket asked for a uid
 * that is not its lead (logout elsewhere, expired session, rotated lead
 * cookie). `"foreign"` = a logged-in socket asked for an unrelated uid.
 *
 * `requestedUidIsLinkedLead`: the requested uid is an older lead of the socket
 * user (user_lead_links). The JWT only carries the CURRENT lead cookie, so a
 * guest tab left open across a signup (lead rotated on signup) asks for a lead
 * the socket no longer names; without the link check that read as "foreign"
 * (2026-11-15, lead 04de8f9b of user f6e5cfb8).
 */
export function describeSubscribeIdentity(
  user: JwtPayloadType,
  channel: string,
  requestedUidIsLinkedLead = false,
): {
  requestedUid?: string;
  socketUid?: string;
  identityMismatch?:
    | "client-guest-socket-user"
    | "socket-guest-other-uid"
    | "foreign";
} {
  const socketUid = user.isPublic ? user.leadId : user.id;
  const match = /^user\/([^/]+)\//.exec(channel);
  if (!match) {
    // Endpoint (resource) channel: the socket identity still tells a guest
    // socket left over from a signup (private folder denied) from a stranger.
    return { socketUid };
  }
  const requestedUid = match[1];
  if (requestedUid === socketUid) {
    return { requestedUid, socketUid };
  }
  if (
    !user.isPublic &&
    (requestedUid === user.leadId || requestedUidIsLinkedLead)
  ) {
    return {
      requestedUid,
      socketUid,
      identityMismatch: "client-guest-socket-user",
    };
  }
  return {
    requestedUid,
    socketUid,
    identityMismatch: user.isPublic ? "socket-guest-other-uid" : "foreign",
  };
}

/**
 * A page whose rendered identity is older than its signed-in socket can
 * refresh against that socket.
 *
 * - Guest-state page, socket now signed in ("client-guest-socket-user").
 * - Page rendered for another account ("foreign"): the browser switched
 *   accounts in another tab and this tab missed the tab-sync broadcast (prod
 *   hcio2t/RUGHa7, 2026-12-18: a rendered listener replaying another user's
 *   folder list and favorites). Signed-in pages replay their listeners
 *   without the guest refresh hint. The rendered browser listener qualifies
 *   for the same notice, which reloads its identity from the current cookie.
 */
export function shouldRefreshSignedInSocketPage(
  socketAuthSource: WsAuth["source"] | undefined,
  mismatch: ReturnType<typeof describeSubscribeIdentity>["identityMismatch"],
  refreshRequested: boolean,
  renderedBrowserListener: boolean,
): boolean {
  if (socketAuthSource !== "browser-session") {
    return false;
  }
  if (mismatch === "client-guest-socket-user") {
    return refreshRequested || renderedBrowserListener;
  }
  return mismatch === "foreign" && renderedBrowserListener;
}

/**
 * Classifies a denied subscribe whose page was already instructed to reload
 * its identity (or accept public rules) via a delivered refresh notice.
 * Returns null when the denial stays a warning (e.g. refresh notice dropped,
 * or not eligible for automatic page refresh).
 */
export function classifyHandledSubscribeRefreshOutcome(params: {
  shouldRefreshGuestIdentity: boolean;
  shouldRefreshSignedInPage: boolean;
  publicRulesConsentReplay: boolean;
  identityMismatch: ReturnType<
    typeof describeSubscribeIdentity
  >["identityMismatch"];
  guestIdentityRefreshNotice: string;
}): string | null {
  if (params.guestIdentityRefreshNotice === "dropped") {
    return null;
  }
  if (params.shouldRefreshGuestIdentity) {
    return OperationalOutcome.WS_STALE_GUEST_PAGE_REFRESHED;
  }
  if (params.shouldRefreshSignedInPage) {
    if (params.identityMismatch === "client-guest-socket-user") {
      return OperationalOutcome.WS_SIGNED_IN_GUEST_PAGE_REFRESHED;
    }
    if (params.identityMismatch === "foreign") {
      return OperationalOutcome.WS_SWITCHED_ACCOUNT_PAGE_REFRESHED;
    }
  }
  if (params.publicRulesConsentReplay) {
    return OperationalOutcome.WS_PUBLIC_RULES_CONSENT_REQUIRED;
  }
  return null;
}

/**
 * Denial-path only: is `channel`'s `user/{uid}/` an older lead of the
 * logged-in socket user? One indexed lookup per denied subscribe.
 */
export async function isRequestedUidLinkedLead(
  user: JwtPayloadType,
  channel: string,
): Promise<boolean> {
  const requestedUid = requestedUidOf(channel);
  return (
    requestedUid !== undefined &&
    requestedUid !== user.leadId &&
    // Not a uuid / DB hiccup: the denial still logs, just unclassified.
    (await checkLinkedLead(user, requestedUid)) === "linked"
  );
}

function requestedUidOf(channel: string): string | undefined {
  return /^user\/([^/]+)\//.exec(channel)?.[1];
}

/** Does this lead belong to the signed-in account? */
async function checkLinkedLead(
  user: JwtPayloadType,
  leadId: string,
): Promise<"linked" | "other" | "unavailable"> {
  if (user.isPublic || !z.uuid().safeParse(leadId).success) {
    return "other";
  }
  try {
    const [{ db }, { userLeadLinks }, { and, eq }] = await Promise.all([
      import("../../database"),
      import("../../identity/lead/db"),
      import("drizzle-orm"),
    ]);
    const [row] = await db
      .select({ id: userLeadLinks.id })
      .from(userLeadLinks)
      .where(
        and(
          eq(userLeadLinks.userId, user.id),
          eq(userLeadLinks.leadId, leadId),
        ),
      )
      .limit(1);
    return row === undefined ? "other" : "linked";
  } catch {
    return "unavailable";
  }
}

/**
 * Denial-path only, for "socket-guest-other-uid": compare the socket's guest
 * lead with the lead the page rendered. Prod 11-26: 22 denials came from one
 * IP that minted 38 bot-classified leads with rotating user agents, while
 * the page kept rendering a lead from another IP. These fields name that
 * pattern in the row (no IP or user agent is logged, only whether they
 * match). Two primary-key reads, denial path only.
 */
export async function describeGuestLeadMismatch(
  socketLeadId: string,
  channel: string,
): Promise<{
  socketLeadDeviceType?: string | null;
  requestedLeadDeviceType?: string | null;
  requestedLeadFound?: boolean;
  requestedLeadAgeMin?: number;
  leadsShareIp?: boolean;
  leadsShareUserAgent?: boolean;
}> {
  const requestedUid = /^user\/([^/]+)\//.exec(channel)?.[1];
  if (!requestedUid || requestedUid === socketLeadId) {
    return {};
  }
  try {
    const [{ db }, { leads }, { inArray }] = await Promise.all([
      import("../../database"),
      import("../../identity/lead/db"),
      import("drizzle-orm"),
    ]);
    const rows = await db
      .select({
        id: leads.id,
        deviceType: leads.deviceType,
        ipAddress: leads.ipAddress,
        userAgent: leads.userAgent,
        createdAt: leads.createdAt,
      })
      .from(leads)
      .where(inArray(leads.id, [socketLeadId, requestedUid]));
    const socketLead = rows.find((row) => row.id === socketLeadId);
    const requestedLead = rows.find((row) => row.id === requestedUid);
    return {
      socketLeadDeviceType: socketLead?.deviceType ?? null,
      requestedLeadDeviceType: requestedLead?.deviceType ?? null,
      requestedLeadFound: requestedLead !== undefined,
      requestedLeadAgeMin: requestedLead
        ? Math.round((Date.now() - requestedLead.createdAt.getTime()) / 60_000)
        : undefined,
      leadsShareIp:
        socketLead && requestedLead
          ? socketLead.ipAddress !== null &&
            socketLead.ipAddress === requestedLead.ipAddress
          : undefined,
      leadsShareUserAgent:
        socketLead && requestedLead
          ? socketLead.userAgent !== null &&
            socketLead.userAgent === requestedLead.userAgent
          : undefined,
    };
  } catch {
    // Not a uuid / DB hiccup: the denial still logs without the lead facts.
    return {};
  }
}

// ─── Channel authorization ────────────────────────────────────────────────────

const flatKeyPartSchema = z.record(z.string(), z.string());
const LEGACY_KEY_PARTS = /^-(\{[^{}]*\})(?:-(\{[^{}]*\}))?$/;

function readFlatKeyPart(part: string): Record<string, string> | undefined {
  try {
    const parsed = flatKeyPartSchema.safeParse(JSON.parse(part));
    return parsed.success ? parsed.data : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Rebuild the descriptor an older chat tab omitted from its user channel:
 * `user/{uid}/ws-<path>-<method>-{urlPathParams}[-{cacheKeyFields}]`. Only flat
 * string records are accepted (the chat channels key on ids). Returns
 * undefined for anything else, which keeps the descriptor-missing denial.
 */
function readLegacyChatDescriptor(
  endpoint: CreateApiEndpointAny,
  channel: string,
  userId: string,
  logger: EndpointLogger,
): WsChannelDescriptor | undefined {
  const base = buildUserWsChannel(endpoint, userId, {}, undefined, logger);
  const match = LEGACY_KEY_PARTS.exec(channel.slice(base.length));
  if (!match?.[1]) {
    return undefined;
  }
  const urlPathParams = readFlatKeyPart(match[1]);
  const requestData = match[2] ? readFlatKeyPart(match[2]) : {};
  if (!urlPathParams || !requestData) {
    return undefined;
  }
  return {
    endpointPath: endpoint.path,
    method: endpoint.method,
    urlPathParams,
    requestData,
  };
}

/** Lead ids already proven to exist. Bounded; leads are never re-keyed. */
const knownLeads = new Set<string>();
const KNOWN_LEADS_MAX = 10_000;

async function checkGuestLead(
  leadId: string,
  logger: EndpointLogger,
  requestId?: string,
): Promise<"known" | "missing" | "unavailable"> {
  if (knownLeads.has(leadId)) {
    return "known";
  }
  if (!z.uuid().safeParse(leadId).success) {
    return "missing";
  }
  try {
    const [{ db }, { leads }, { eq }] = await Promise.all([
      import("../../database"),
      import("../../identity/lead/db"),
      import("drizzle-orm"),
    ]);
    const [row] = await db
      .select({ id: leads.id })
      .from(leads)
      .where(eq(leads.id, leadId))
      .limit(1);
    if (!row) {
      return "missing";
    }
    if (knownLeads.size >= KNOWN_LEADS_MAX) {
      knownLeads.clear();
    }
    knownLeads.add(leadId);
    return "known";
  } catch (error) {
    logger.warn("[WS] Guest lead lookup failed - user channel denied", {
      error: parseError(error).message,
      requestId,
      occurrenceEvidence: { requestId },
    });
    return "unavailable";
  }
}

type WsChannelAccess =
  | { allowed: true; publicFolderRestricted?: true }
  | {
      allowed: false;
      reason:
        | "identity-mismatch"
        | "lead-lookup-unavailable"
        | "channel-format"
        | "descriptor-missing"
        | "resolver-missing"
        | "resource-denied"
        | "sign-in-required"
        | "public-rules-consent-required";
      denialPolicy?: ChannelDecision["denialPolicy"];
    }
  | {
      allowed: false;
      reason: "endpoint-missing";
      registryMatch: "method-mismatch" | "route-parameter" | "unregistered";
    }
  | {
      allowed: false;
      reason: "descriptor-mismatch";
      canonical: string;
      channelKeyMismatch: "endpoint" | "path-params" | "request-data";
    }
  | {
      allowed: false;
      reason: "endpoint-permission";
      permission: EndpointAccessDenial;
    };

/**
 * Authorize a channel subscription request.
 *
 * Rules:
 *   user/{userId}/ws-*       → only the owner (incl. a reverse-ws connector authed
 *                              as the peer user, for the bridge transport event)
 *   ws-* endpoint channels   → role check + resolveChannel; the route resolver
 *                              decides the channel from the structured descriptor
 *                              and we admit ONLY if it matches the one requested
 *   anything else            → denied
 */
export async function authorizeWsChannel(
  user: JwtPayloadType,
  channel: string,
  suppliedDescriptor: WsChannelDescriptor | undefined,
  logger: EndpointLogger,
  locale: CountryLanguage,
  requestId?: string,
): Promise<WsChannelAccess> {
  const access = await authorizeChannelAccess(
    user,
    channel,
    suppliedDescriptor,
    logger,
    locale,
    requestId,
  );
  if (access.allowed && user.isPublic) {
    const { isWebsiteOn } =
      await import("../../core/installation-modules/store.server");
    if (!(await isWebsiteOn())) {
      return { allowed: false, reason: "sign-in-required" };
    }
  }
  if (access.allowed && !user.isPublic) {
    const { recordWsSessionActivity } =
      await import("../../identity/auth/ws-auth");
    if (!(await recordWsSessionActivity(user))) {
      return { allowed: false, reason: "sign-in-required" };
    }
  }
  return access;
}

async function authorizeChannelAccess(
  user: JwtPayloadType,
  channel: string,
  suppliedDescriptor: WsChannelDescriptor | undefined,
  logger: EndpointLogger,
  locale: CountryLanguage,
  requestId?: string,
): Promise<WsChannelAccess> {
  const userId = user.isPublic ? user.leadId : user.id;

  const sharedCollection = Object.values(SharedCollection).find(
    (collection) => channel === sharedCollectionChannel(collection),
  );
  if (sharedCollection) {
    return !sharedCollectionRequiresAdmin(sharedCollection) ||
      (!user.isPublic && user.roles.includes(UserPermissionRole.ADMIN))
      ? { allowed: true }
      : { allowed: false, reason: "resource-denied" };
  }
  // An account can have several leads (one per browser before its sign-up). The
  // page may hold an older one than the cookie, and its tickets are the same.
  const supportLead = requestedUidOf(channel);
  if (
    !user.isPublic &&
    supportLead !== undefined &&
    channel === leadCollectionChannel(supportLead, LeadCollection.SUPPORT)
  ) {
    const owner =
      supportLead === user.leadId
        ? "linked"
        : await checkLinkedLead(user, supportLead);
    if (owner === "unavailable") {
      return { allowed: false, reason: "lead-lookup-unavailable" };
    }
    return owner === "linked"
      ? { allowed: true }
      : { allowed: false, reason: "identity-mismatch" };
  }

  const userChannel = channel.startsWith("user/");
  let legacyDescriptor: WsChannelDescriptor | undefined;
  if (userChannel) {
    if (!channel.startsWith(`user/${userId}/`)) {
      return { allowed: false, reason: "identity-mismatch" };
    }
    // A guest socket's lead id is whatever the upgrade's cookie or query
    // named; nothing signed it. Only a real lead row owns `user/{leadId}/…`,
    // so an account id (author ids are public) never passes as a lead.
    if (user.isPublic) {
      const lead = await checkGuestLead(user.leadId, logger, requestId);
      if (lead === "unavailable") {
        return { allowed: false, reason: "lead-lookup-unavailable" };
      }
      if (lead === "missing") {
        return { allowed: false, reason: "identity-mismatch" };
      }
    }
    const entries = await getEndpointChannels();
    const chatChannel = entries.find(({ entry }) => {
      const path = entry.endpoint.path.join("/");
      if (
        path !== "vibe/agent/chat/threads/[threadId]/messages" &&
        path !== "vibe/agent/chat/folder-contents/[rootFolderId]"
      ) {
        return false;
      }
      const base = buildUserWsChannel(
        entry.endpoint,
        userId,
        {},
        undefined,
        logger,
      );
      return channel === base || channel.startsWith(`${base}-`);
    });
    if (!chatChannel) {
      return { allowed: true };
    }
    // Tabs rendered before the chat channels required a descriptor (prod
    // r1217j and older) still subscribe with the bare channel string. The
    // client never re-renders them, so without this every such tab lost its
    // thread and folder updates until a reload. Read the flat JSON key parts
    // back into a descriptor: it only proposes. The canonical rebuild below
    // must equal the requested channel byte for byte, and endpoint permission
    // plus the folder/thread resolver still decide admission.
    if (!suppliedDescriptor) {
      legacyDescriptor = readLegacyChatDescriptor(
        chatChannel.entry.endpoint,
        channel,
        userId,
        logger,
      );
    }
  } else if (!channel.startsWith("ws-")) {
    return { allowed: false, reason: "channel-format" };
  }

  // Endpoint channel — MUST carry a structured descriptor. We never parse params
  // back out of the channel string; the descriptor is the source of truth and
  // the channel is re-derived from it server-side (anti-spoof).
  const descriptor = suppliedDescriptor ?? legacyDescriptor;
  if (!descriptor) {
    return { allowed: false, reason: "descriptor-missing" };
  }

  const endpointChannels = await getEndpointChannels();
  const key = descriptorKey(descriptor.endpointPath, descriptor.method);
  const match = endpointChannels.find((c) => c.key === key);
  if (!match) {
    const samePath = endpointChannels.some(
      ({ entry }) =>
        descriptorKey(entry.endpoint.path, descriptor.method) === key,
    );
    const similarPath = endpointChannels.some(({ entry }) => {
      const { path, method } = entry.endpoint;
      return (
        method === descriptor.method &&
        path.length === descriptor.endpointPath.length &&
        path.every(
          (segment, index) =>
            segment === descriptor.endpointPath[index] ||
            /^\[\w+\]$/.test(segment),
        )
      );
    });
    return {
      allowed: false,
      reason: "endpoint-missing",
      registryMatch: samePath
        ? "method-mismatch"
        : similarPath
          ? "route-parameter"
          : "unregistered",
    };
  }
  const { entry } = match;

  // Re-derive the canonical channel server-side from the descriptor. A client
  // that lies about the channel string is caught here: if the rebuilt channel
  // doesn't equal what they asked to join, deny.
  const buildChannel = (
    urlPathParams: typeof descriptor.urlPathParams,
    requestData: typeof descriptor.requestData,
  ): string =>
    userChannel
      ? buildUserWsChannel(
          entry.endpoint,
          userId,
          urlPathParams,
          requestData,
          logger,
        )
      : buildWsChannel(entry.endpoint, urlPathParams, requestData, logger);
  const canonical = buildChannel(
    descriptor.urlPathParams,
    descriptor.requestData,
  );
  if (canonical !== channel) {
    const base = buildChannel({}, undefined);
    const pathKey = buildChannel(descriptor.urlPathParams, undefined);
    const hasKey = (keyPart: string): boolean =>
      channel === keyPart || channel.startsWith(`${keyPart}-`);
    return {
      allowed: false,
      reason: "descriptor-mismatch",
      canonical,
      channelKeyMismatch: !hasKey(base)
        ? "endpoint"
        : !hasKey(pathKey)
          ? "path-params"
          : "request-data",
    };
  }

  const { permissionsRegistry } =
    await import("../../core/permissions/registry");
  const { Platform } = await import("../../platforms/platforms");
  const roleResult = permissionsRegistry.validateEndpointAccess(
    entry.endpoint,
    user,
    Platform.NEXT_PAGE,
  );
  if (!roleResult.allowed) {
    return {
      allowed: false,
      reason: "endpoint-permission",
      permission: roleResult.denial,
    };
  }

  // FAIL-CLOSED: every registered channel carries a resolveChannel (the generator
  // wires lazyResolveChannel for each, which itself denies when the route declares
  // none). Absent here means a malformed registry — deny.
  if (!entry.resolveChannel) {
    logger.error(
      "[WS] Channel subscription denied — registry entry has no resolveChannel",
      { channel },
    );
    return { allowed: false, reason: "resolver-missing" };
  }

  // Run the route resolver with the SUBSCRIBER's identity. The decision both
  // authorizes the subscription AND names where the events ride:
  //   kind "deny"     → the subscriber may not see this resource; reject.
  //   kind "user"     → owner/private: events ride the subscriber's OWN user/{id}
  //                     channel (which they subscribe to separately and which is
  //                     identity-authorized). The path channel they asked for is
  //                     theirs and carries nothing extra — admit (harmless; the
  //                     canonical rebuild above already proved it's their own
  //                     resource key, so they cannot join another user's channel).
  //   kind "resource" → public/shared: events ride this canonical path channel;
  //                     admit. The emitter delivers here for every viewer.
  const decision = await entry.resolveChannel({
    user,
    urlPathParams: descriptor.urlPathParams,
    requestData: descriptor.requestData,
    logger: requestId
      ? createEndpointLogger(logger.isDebugEnabled, locale, { requestId })
      : logger,
    locale,
  });
  if (decision.kind !== "deny") {
    return {
      allowed: true,
      ...(decision.publicFolderRestricted && { publicFolderRestricted: true }),
    };
  }
  return {
    allowed: false,
    reason:
      decision.denial === "sign-in-required" && user.isPublic
        ? "sign-in-required"
        : decision.denial === "public-rules-consent-required"
          ? "public-rules-consent-required"
          : "resource-denied",
    ...(decision.denialPolicy && { denialPolicy: decision.denialPolicy }),
  };
}
