/**
 * Browser session access to resource channels and diagnostics for denied
 * subscriptions.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { PGlite } from "@electric-sql/pglite";
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";
import { eq, getTableColumns, type SQL, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";

import {
  AUTH_TOKEN_COOKIE_NAME,
  CSRF_TOKEN_COOKIE_NAME,
  LEAD_ID_COOKIE_NAME,
} from "@/env/constants";

import { chatThreads } from "../../agent/chat/db";
import { ThreadModerationStatus } from "../../agent/chat/enum";
import folderContentsEndpoints from "../../agent/chat/folder-contents/[rootFolderId]/definition";
import { chatPublicBans } from "../../agent/chat/moderation/public-ban/db";
import messagesEndpoints from "../../agent/chat/threads/[threadId]/messages/definition";
import {
  PUBLIC_RULES_VERSION,
  UNCENSORED_CONSENT_VERSION,
} from "../../agent/models/uncensored-consent/constants";
import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import { DefaultFolderId } from "../../core/execution-context";
import { defaultLocale } from "../../core/i18n/core/config";
import type {
  JwtPrivatePayloadType,
  JWTPublicPayloadType,
} from "../../identity/auth/types";
import { leads, userLeadLinks } from "../../identity/lead/db";
import { UserPermissionRole } from "../../identity/roles/enum";
import { sessions } from "../../identity/session/db";
import { userRoles, users } from "../../identity/user/db";
import * as logPersistence from "../../logger/db-persist";
import { createEndpointLogger } from "../../logger/server";
import {
  LeadCollection,
  leadCollectionChannel,
} from "../core/account-collection";
import { buildUserWsChannel, buildWsChannel } from "../core/channel";
import {
  authenticateWsRequest,
  authorizeWsChannel,
  canRegisterConnectorSocket,
  classifyHandledSubscribeRefreshOutcome,
  describeCookieNames,
  describeGuestLeadMismatch,
  describeSubscribeIdentity,
  describeWsUpgradeCredentials,
  describeWsUpgradeOrigin,
  isAppUpgradeWithoutCookies,
  isForeignCookielessUpgrade,
  isLeadlessAppPageUpgrade,
  isCrawlerPageUpgradeWithoutLead,
  shouldRefreshSignedInSocketPage,
} from "./ws-channel-auth";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("../../database", () => ({
  db,
  describeAppPoolCheckouts: (): undefined => undefined,
  getLivePgliteClient: (): PGlite => pg,
  getLongRunningDb: (): typeof db => db,
  isPglite: true,
  jsonbBool: (): SQL => sql.raw("false"),
  pgliteClient: pg,
  rawPool: undefined,
  supportsAdvancedSql: false,
  trackPendingDbWork: (): void => undefined,
}));

const LEAD = "04de8f9b-7bb7-43e9-acdc-a866e6178da9";
const USER = "f6e5cfb8-e5be-4ae2-a5e3-e907aed50985";
const OTHER = "11365fcc-f53a-41c9-b859-df5547ca4492";
const THREAD = "66c0aeae-f051-459c-8c19-9e3155fd24c8";

const loggedIn: JwtPrivatePayloadType = {
  isPublic: false,
  id: USER,
  leadId: LEAD,
  roles: [UserPermissionRole.CUSTOMER],
};
const guest: JWTPublicPayloadType = {
  isPublic: true,
  leadId: LEAD,
  roles: [UserPermissionRole.PUBLIC],
};

it("allows only session-backed peers to register as connectors", () => {
  expect(
    canRegisterConnectorSocket(
      { user: loggedIn, source: "query-token" },
      false,
    ),
  ).toBe(true);
  expect(
    canRegisterConnectorSocket({ user: loggedIn, source: "query-token" }, true),
  ).toBe(false);
  expect(
    canRegisterConnectorSocket(
      { user: loggedIn, source: "browser-session" },
      false,
    ),
  ).toBe(false);
  expect(
    canRegisterConnectorSocket({ user: guest, source: "guest" }, false),
  ).toBe(false);
  expect(
    canRegisterConnectorSocket(
      { user: guest, source: "rejected-query" },
      false,
    ),
  ).toBe(false);
});

describe("WebSocket upgrade origin evidence", () => {
  const backend = new URL("http://localhost:4000/ws");
  const app = "https://app.example";
  it("separates a foreign origin from a page on the ingress host", () => {
    const headers = new Headers({
      origin: "https://another.example",
      "x-forwarded-host": "app.example",
    });
    expect(describeWsUpgradeOrigin(headers, backend, app)).toEqual({
      originRelation: "other-web-origin",
      originHostMatchesUpgradeHost: false,
    });
    headers.set("x-forwarded-host", "another.example:443");
    expect(describeWsUpgradeOrigin(headers, backend, app)).toEqual({
      originRelation: "other-web-origin",
      originHostMatchesUpgradeHost: true,
    });
    headers.set("origin", app);
    expect(describeWsUpgradeOrigin(headers, backend, app).originRelation).toBe(
      "public-app",
    );
  });

  it("retains absent and opaque origins without inferring a host", () => {
    expect(describeWsUpgradeOrigin(new Headers(), backend, app)).toEqual({
      originRelation: "absent",
      originHostMatchesUpgradeHost: null,
    });
    expect(
      describeWsUpgradeOrigin(new Headers({ origin: "null" }), backend, app),
    ).toEqual({
      originRelation: "opaque",
      originHostMatchesUpgradeHost: null,
    });
  });
});

describe("describeCookieNames", () => {
  it("lists cookie names without values and skips malformed names", () => {
    expect(
      describeCookieNames(
        "theme=dark; NEXT_LOCALE=en-GLOBAL; bad name=x; =y; _ga=GA1.2.3",
      ),
    ).toEqual(["theme", "NEXT_LOCALE", "_ga"]);
    expect(describeCookieNames("")).toEqual([]);
  });
});

describe("isCrawlerPageUpgradeWithoutLead", () => {
  // Prod Kbwum2 (2026-12-09): HeadlessChrome page, served without a guest
  // lead, retried its socket with only the theme and locale cookies.
  const crawlerUpgrade: Parameters<typeof isCrawlerPageUpgradeWithoutLead>[0] =
    {
      crawler: true,
      leadCookieState: "absent",
      searchParams: new URLSearchParams("retry=1"),
    };
  it("names a crawler page that never had a guest lead", () => {
    expect(isCrawlerPageUpgradeWithoutLead(crawlerUpgrade)).toBe(true);
  });
  it("keeps browsers and crawlers presenting an identity a warning", () => {
    expect(
      isCrawlerPageUpgradeWithoutLead({ ...crawlerUpgrade, crawler: false }),
    ).toBe(false);
    expect(
      isCrawlerPageUpgradeWithoutLead({
        ...crawlerUpgrade,
        leadCookieState: "present",
      }),
    ).toBe(false);
    expect(
      isCrawlerPageUpgradeWithoutLead({
        ...crawlerUpgrade,
        searchParams: new URLSearchParams(`leadId=${LEAD}`),
      }),
    ).toBe(false);
  });
});

describe("isForeignCookielessUpgrade", () => {
  // Prod Kbwum2eucekbh8pJ (2026-12-18 17:51): Origin header, no Cookie
  // header, no pageBuild stamp, from a hosting-provider address.
  const unstamped: Parameters<typeof isForeignCookielessUpgrade>[0] = {
    documentBuildId: null,
    verifiedCrawler: false,
    cookieHeader: "",
    searchParams: new URLSearchParams("requestId=r&rf=1&hb=1"),
    userAgent: "Mozilla/5.0 (X11; Linux x86_64) Chrome/134.0.0.0",
    originRelation: "public-app",
    originHostMatchesUpgradeHost: true,
  };
  const stamped = {
    ...unstamped,
    documentBuildId: "c08e5efe15f1c2492d447b42599468c23ec8e951",
  };
  // Prod 2vA-cPxr2cGhQZXj and 2GxvLkIOYkzHJDp3 (2026-12-30 20:44).
  const otherSite = {
    ...stamped,
    originRelation: "other-web-origin",
    originHostMatchesUpgradeHost: false,
  };
  const withoutOrigin = {
    ...unstamped,
    originRelation: "absent",
    originHostMatchesUpgradeHost: null,
  };

  it("names what none of our pages can have opened", () => {
    for (const upgrade of [
      unstamped,
      { ...unstamped, cookieHeader: "; " },
      otherSite,
      withoutOrigin,
    ]) {
      expect(isForeignCookielessUpgrade(upgrade)).toBe(true);
      expect(
        isForeignCookielessUpgrade({ ...upgrade, verifiedCrawler: true }),
      ).toBe(false);
      expect(
        isForeignCookielessUpgrade({
          ...upgrade,
          cookieHeader: "theme_v2=dark",
        }),
      ).toBe(false);
      for (const query of [`leadId=${LEAD}`, "token=t", "ticket=x"]) {
        expect(
          isForeignCookielessUpgrade({
            ...upgrade,
            searchParams: new URLSearchParams(query),
          }),
        ).toBe(false);
      }
    }
  });

  it("keeps our pages and our own servers a warning", () => {
    expect(isForeignCookielessUpgrade(stamped)).toBe(false);
    // A self-hosted copy whose public address is not configured.
    expect(
      isForeignCookielessUpgrade({
        ...otherSite,
        originHostMatchesUpgradeHost: true,
      }),
    ).toBe(false);
    for (const userAgent of [undefined, "Bun/1.4.4"]) {
      expect(isForeignCookielessUpgrade({ ...withoutOrigin, userAgent })).toBe(
        false,
      );
    }
  });
});

describe("isLeadlessAppPageUpgrade", () => {
  // Prod 12cff844 (2026-12-10 22:29): Firefox retrying /ws from our page with
  // only the script-visible theme and locale cookies.
  const leadless = {
    documentBuildId: "728fdf5dd7370d518c734dd196a683b9a1fc9c44",
    verifiedCrawler: false,
    cookieHeader: "theme_v2=dark; locale=en-GLOBAL",
    leadCookieState: "absent" as const,
    sessionCookieState: "absent" as const,
    searchParams: new URLSearchParams("retry=1"),
    fetchSite: "same-origin",
    originRelation: "public-app",
    originHostMatchesUpgradeHost: true,
  };
  it("names our page rendered without a lead", () => {
    expect(isLeadlessAppPageUpgrade(leadless)).toBe(true);
  });
  it("names it in Chrome too, which sends no fetch metadata here", () => {
    expect(isLeadlessAppPageUpgrade({ ...leadless, fetchSite: null })).toBe(
      true,
    );
  });
  it("keeps sessions, empty lead cookies and foreign pages warnings", () => {
    expect(
      isLeadlessAppPageUpgrade({ ...leadless, sessionCookieState: "present" }),
    ).toBe(false);
    expect(
      isLeadlessAppPageUpgrade({ ...leadless, leadCookieState: "empty" }),
    ).toBe(false);
    expect(isLeadlessAppPageUpgrade({ ...leadless, cookieHeader: "" })).toBe(
      false,
    );
    expect(
      isLeadlessAppPageUpgrade({ ...leadless, documentBuildId: null }),
    ).toBe(false);
    expect(
      isLeadlessAppPageUpgrade({ ...leadless, fetchSite: "cross-site" }),
    ).toBe(false);
  });
});

describe("isAppUpgradeWithoutCookies", () => {
  // Prod Kbwum2 (2026-12-08 06:07): our Firefox page retried its socket with
  // no Cookie header after the browser dropped this site's cookies.
  const appUpgrade = {
    documentBuildId: "9e01750374035a20e540c0bf51f8a80e009bf379",
    verifiedCrawler: false,
    cookieHeader: "",
    searchParams: new URLSearchParams("retry=1"),
    fetchSite: "same-origin",
    originRelation: "public-app",
    originHostMatchesUpgradeHost: true,
  };
  it("names our own page that lost every cookie", () => {
    expect(isAppUpgradeWithoutCookies(appUpgrade)).toBe(true);
  });
  // Prod 12cff844 (2026-12-11 21:37): Chrome sends no Sec-Fetch-Site on the
  // socket handshake; the public-app Origin carries the proof.
  it("names a Chrome page without fetch metadata on the handshake", () => {
    expect(isAppUpgradeWithoutCookies({ ...appUpgrade, fetchSite: null })).toBe(
      true,
    );
  });
  // Prod Kbwum2eucekbh8pJ (2026-12-28 16:30): the page had just set the probe
  // to ask for a new identity, and nothing else was left.
  it("names a page whose only cookie is our probe", () => {
    expect(
      isAppUpgradeWithoutCookies({
        ...appUpgrade,
        cookieHeader: "vibe_cookie_probe=1",
        fetchSite: null,
      }),
    ).toBe(true);
    expect(
      isAppUpgradeWithoutCookies({
        ...appUpgrade,
        cookieHeader: "vibe_cookie_probe=1; theme=dark",
      }),
    ).toBe(false);
  });
  it("keeps every other refused upgrade a warning", () => {
    expect(
      isAppUpgradeWithoutCookies({ ...appUpgrade, documentBuildId: null }),
    ).toBe(false);
    expect(
      isAppUpgradeWithoutCookies({ ...appUpgrade, cookieHeader: "theme=dark" }),
    ).toBe(false);
    expect(
      isAppUpgradeWithoutCookies({
        ...appUpgrade,
        searchParams: new URLSearchParams("leadId=x"),
      }),
    ).toBe(false);
    expect(
      isAppUpgradeWithoutCookies({ ...appUpgrade, fetchSite: "cross-site" }),
    ).toBe(false);
    expect(
      isAppUpgradeWithoutCookies({
        ...appUpgrade,
        originRelation: "other-web-origin",
      }),
    ).toBe(false);
    expect(
      isAppUpgradeWithoutCookies({ ...appUpgrade, verifiedCrawler: true }),
    ).toBe(false);
  });
});

describe("WebSocket guest authentication", () => {
  it("classifies the first lead credential and records no credential values", () => {
    const cookie = [
      `${AUTH_TOKEN_COOKIE_NAME}=fixture-session`,
      `${LEAD_ID_COOKIE_NAME}=`,
      `${LEAD_ID_COOKIE_NAME}=fixture-duplicate-lead`,
      `${CSRF_TOKEN_COOKIE_NAME}=fixture-csrf`,
    ].join("; ");
    const query = new URLSearchParams("leadId=&leadId=fixture-query-lead");

    expect(describeWsUpgradeCredentials(cookie, query)).toEqual({
      leadCookieState: "empty",
      leadQueryState: "empty",
      sessionCookieState: "present",
      csrfCookieState: "present",
    });
    expect(
      describeWsUpgradeCredentials("unrelated=value", new URLSearchParams()),
    ).toEqual({
      leadCookieState: "absent",
      leadQueryState: "absent",
      sessionCookieState: "absent",
      csrfCookieState: "absent",
    });
  });

  it("identifies an upgrade carrying only a lead cookie as a guest", async () => {
    const request = new Request("http://localhost/ws", {
      headers: { cookie: `${LEAD_ID_COOKIE_NAME}=${LEAD}` },
    });
    const result = await authenticateWsRequest(
      request,
      createEndpointLogger(false, defaultLocale),
    );
    expect(result).toEqual({ user: guest, source: "guest" });
  });
});

describe("WebSocket browser session authorization", () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const endpoint = folderContentsEndpoints.GET;
  const urlPathParams = { rootFolderId: DefaultFolderId.PUBLIC };
  const rootRequestData = { subFolderId: undefined, threadIds: undefined };
  const channel = buildWsChannel(
    endpoint,
    urlPathParams,
    rootRequestData,
    logger,
  );
  const descriptor = {
    endpointPath: endpoint.path,
    method: endpoint.method,
    urlPathParams,
    requestData: {},
  };

  beforeAll(async () => {
    const threadColumns = Object.values(getTableColumns(chatThreads))
      .map((column) => `${column.name} ${column.getSQLType()}`)
      .join(", ");
    const leadColumns = Object.values(getTableColumns(leads))
      .map((column) => `${column.name} ${column.getSQLType()}`)
      .join(", ");
    const banColumns = Object.values(getTableColumns(chatPublicBans))
      .map((column) => `${column.name} ${column.getSQLType()}`)
      .join(", ");
    await pg.exec(`
      CREATE TABLE installation_module_settings (
        singleton boolean PRIMARY KEY DEFAULT true,
        disabled text[] NOT NULL,
        revision uuid NOT NULL DEFAULT gen_random_uuid()
      );
      CREATE TABLE users (
        id uuid PRIMARY KEY, is_active boolean DEFAULT true, is_banned boolean DEFAULT false,
        uncensored_consent_at timestamp, uncensored_consent_version integer,
        public_rules_accepted_at timestamp, public_rules_version integer
      );
      CREATE TABLE sessions (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, token text,
        name text, kind text NOT NULL DEFAULT 'legacy', last_used_at timestamp,
        expires_at timestamp, created_at timestamp DEFAULT now()
      );
      CREATE TABLE user_lead_links (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, lead_id uuid,
        link_reason text, linked_at timestamp DEFAULT now(), created_at timestamp DEFAULT now()
      );
      CREATE TABLE user_roles (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, role text,
        assigned_by uuid, created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
      );
      CREATE TABLE chat_threads (${threadColumns});
      CREATE TABLE leads (${leadColumns});
      CREATE TABLE chat_public_bans (${banColumns});
    `);
    await pg.query(
      "INSERT INTO users (id, uncensored_consent_at, uncensored_consent_version, public_rules_accepted_at, public_rules_version) VALUES ($1, now(), $2, now(), $3)",
      [USER, UNCENSORED_CONSENT_VERSION, PUBLIC_RULES_VERSION],
    );
    await pg.query(
      "INSERT INTO leads (id, uncensored_consent_at, uncensored_consent_version, public_rules_accepted_at, public_rules_version) VALUES ($1, now(), $2, now(), $3)",
      [LEAD, UNCENSORED_CONSENT_VERSION, PUBLIC_RULES_VERSION],
    );
    await db.insert(userLeadLinks).values({
      userId: USER,
      leadId: LEAD,
      linkReason: "signup",
    });
    await pg.query(
      "INSERT INTO chat_threads (id, user_id, root_folder_id, moderation_status) VALUES ($1, $2, $3, $4)",
      [THREAD, OTHER, DefaultFolderId.PUBLIC, ThreadModerationStatus.VISIBLE],
    );
  });

  afterAll(async () => {
    await pg.close();
  });

  it("admits live sessions without a stored customer role to public chat channels", async () => {
    const { AuthRepository } = await import("../../identity/auth/repository");
    const signed = await AuthRepository.signJwt(
      { ...loggedIn, roles: [UserPermissionRole.ADMIN] },
      logger,
      defaultLocale,
    );
    expect(signed.success).toBe(true);
    if (!signed.success) {
      return;
    }
    await db.insert(sessions).values({
      userId: USER,
      token: signed.data,
      expiresAt: new Date(Date.now() + 60_000),
    });
    const request = new Request("http://localhost/ws", {
      headers: {
        cookie: `${AUTH_TOKEN_COOKIE_NAME}=${signed.data}; ${LEAD_ID_COOKIE_NAME}=${LEAD}`,
      },
    });

    const queries = spyOn(pg, "query");
    const roleless = await authenticateWsRequest(request, logger);
    const authenticationQueryCount = queries.mock.calls.length;
    queries.mockRestore();
    expect(authenticationQueryCount).toBe(1);
    expect(roleless).toEqual({
      user: loggedIn,
      source: "browser-session",
      sessionId: expect.any(String),
    });

    // A database that cannot answer says nothing about the session. A guest
    // socket here would be denied every channel of the signed-in person.
    const outage = spyOn(pg, "query").mockRejectedValue(
      new Error("Connection terminated unexpectedly"),
    );
    const outageError = spyOn(logger, "error").mockImplementation(
      () => undefined,
    );
    const outageWarn = spyOn(logger, "warn").mockImplementation(
      () => undefined,
    );
    try {
      expect(await authenticateWsRequest(request, logger)).toBe("unavailable");
      expect(outageError).toHaveBeenCalledTimes(1);
    } finally {
      outage.mockRestore();
      outageError.mockRestore();
      outageWarn.mockRestore();
    }
    expect(await authenticateWsRequest(request, logger)).toEqual(roleless);
    if (!roleless || roleless === "unavailable") {
      expect.unreachable("the session is live");
      return;
    }
    expect(
      await authorizeWsChannel(
        roleless.user,
        channel,
        descriptor,
        logger,
        defaultLocale,
      ),
    ).toEqual({ allowed: true, publicFolderRestricted: true });
    const messages = messagesEndpoints.GET;
    const messageParams = { threadId: THREAD };
    const messageRequest = { rootFolderId: DefaultFolderId.PUBLIC };
    const messageChannel = buildWsChannel(
      messages,
      messageParams,
      messageRequest,
      logger,
    );
    const messageDescriptor = {
      endpointPath: messages.path,
      method: messages.method,
      urlPathParams: messageParams,
      requestData: messageRequest,
    };
    expect(
      await authorizeWsChannel(
        roleless.user,
        messageChannel,
        {
          ...messageDescriptor,
          endpointPath: messages.path.map((part) =>
            part === "[threadId]" ? "threadId" : part,
          ),
        },
        logger,
        defaultLocale,
      ),
    ).toEqual({
      allowed: false,
      reason: "endpoint-missing",
      registryMatch: "route-parameter",
    });
    expect(
      await authorizeWsChannel(
        roleless.user,
        buildWsChannel<CreateApiEndpointAny>(
          messages,
          messageParams,
          {},
          logger,
        ),
        messageDescriptor,
        logger,
        defaultLocale,
      ),
    ).toMatchObject({
      allowed: false,
      reason: "descriptor-mismatch",
      channelKeyMismatch: "request-data",
    });
    expect(
      await authorizeWsChannel(
        roleless.user,
        messageChannel,
        messageDescriptor,
        logger,
        defaultLocale,
      ),
    ).toEqual({ allowed: true, publicFolderRestricted: true });
    for (const [threadId, expected] of [
      ["chat", { allowed: false, reason: "resource-denied" }],
      [`fixture-${THREAD}`, { allowed: true, publicFolderRestricted: true }],
    ] as const) {
      const params = { threadId };
      expect(
        await authorizeWsChannel(
          roleless.user,
          buildWsChannel(messages, params, messageRequest, logger),
          { ...messageDescriptor, urlPathParams: params },
          logger,
          defaultLocale,
        ),
      ).toEqual(expected);
    }
    await db
      .update(chatThreads)
      .set({ moderationStatus: ThreadModerationStatus.REMOVED })
      .where(eq(chatThreads.id, THREAD));
    expect(
      await authorizeWsChannel(
        roleless.user,
        messageChannel,
        messageDescriptor,
        logger,
        defaultLocale,
      ),
    ).toEqual({ allowed: false, reason: "resource-denied" });

    await db.insert(userRoles).values({
      userId: USER,
      role: UserPermissionRole.PARTNER_EMPLOYEE,
    });
    const partner = await authenticateWsRequest(request, logger);
    if (!partner || partner === "unavailable") {
      expect.unreachable("the session is live");
      return;
    }
    expect(partner.user.roles).toEqual([
      UserPermissionRole.CUSTOMER,
      UserPermissionRole.PARTNER_EMPLOYEE,
    ]);

    // The session cookie alone names the account (prod WL295dTzOff1FDmn: the
    // browser had lost the lead cookie). A dead one leaves no identity.
    const sessionOnly = (token: string): Request =>
      new Request("http://localhost/ws", {
        headers: { cookie: `${AUTH_TOKEN_COOKIE_NAME}=${token}` },
      });
    expect(
      await authenticateWsRequest(sessionOnly(signed.data), logger),
    ).toEqual(partner);
    expect(
      await authenticateWsRequest(sessionOnly("not-a-session"), logger),
    ).toBeNull();

    // Cross-site page: the visitor's cookies never authenticate the socket.
    const crossSite = new Request("http://localhost/ws", {
      headers: {
        cookie: `${AUTH_TOKEN_COOKIE_NAME}=${signed.data}; ${LEAD_ID_COOKIE_NAME}=${LEAD}`,
        origin: "https://attacker.example",
        "sec-fetch-site": "cross-site",
      },
    });
    expect(await authenticateWsRequest(crossSite, logger)).toBeNull();

    // Self-hub query token: signed in-process without a session row, so
    // only the account gate applies, and only to this host's own socket.
    const selfSigned = await AuthRepository.signJwt(
      loggedIn,
      logger,
      defaultLocale,
    );
    expect(selfSigned.success).toBe(true);
    if (!selfSigned.success) {
      return;
    }
    const selfHubRequest = new Request(
      `http://localhost/ws?token=${encodeURIComponent(selfSigned.data)}&leadId=${LEAD}`,
    );
    expect(
      await authenticateWsRequest(selfHubRequest, logger, { selfHub: true }),
    ).toEqual({ user: loggedIn, source: "query-token" });
    // The same session-less token from anywhere else is refused.
    expect(await authenticateWsRequest(selfHubRequest, logger)).toEqual({
      user: guest,
      source: "rejected-query",
    });

    // Connector query tokens are session-backed: roles come from the DB.
    const connectorRequest = new Request(
      `http://localhost/ws?token=${encodeURIComponent(signed.data)}&leadId=${LEAD}`,
    );
    expect(await authenticateWsRequest(connectorRequest, logger)).toEqual({
      user: partner.user,
      source: "query-token",
      sessionId: expect.any(String),
    });

    await db.update(users).set({ isBanned: true }).where(eq(users.id, USER));
    expect(await authenticateWsRequest(request, logger)).toEqual({
      user: guest,
      source: "rejected-cookie",
    });
    // A banned account's query tokens stop working before they expire.
    expect(
      await authenticateWsRequest(selfHubRequest, logger, { selfHub: true }),
    ).toEqual({ user: guest, source: "rejected-query" });
    expect(await authenticateWsRequest(connectorRequest, logger)).toEqual({
      user: guest,
      source: "rejected-query",
    });

    // Logout deletes the session row: its token no longer opens a socket,
    // even though the JWT itself has not expired.
    await db.update(users).set({ isBanned: false }).where(eq(users.id, USER));
    expect(await authenticateWsRequest(connectorRequest, logger)).toMatchObject({
      source: "query-token",
    });
    await db.delete(sessions).where(eq(sessions.token, signed.data));
    expect(await authenticateWsRequest(connectorRequest, logger)).toEqual({
      user: guest,
      source: "rejected-query",
    });
    await db.update(users).set({ isBanned: true }).where(eq(users.id, USER));
  });

  it("distinguishes a failed account lookup from an inactive account", async () => {
    const { checkWsAccountAccess } =
      await import("../../identity/auth/ws-auth");
    const query = spyOn(pg, "query").mockRejectedValueOnce(
      new Error("Connection terminated due to connection timeout"),
    );
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    try {
      expect(await checkWsAccountAccess(USER, logger)).toBe("unavailable");
      expect(error).toHaveBeenCalledWith(
        "Error checking WS token account",
        expect.objectContaining({
          driverFailure: "Connection terminated due to connection timeout",
          elapsedMs: expect.any(Number),
        }),
      );
      expect(JSON.stringify(error.mock.calls)).not.toContain(USER);
      expect(await checkWsAccountAccess(OTHER, logger)).toBe("inactive");
    } finally {
      error.mockRestore();
      query.mockRestore();
    }
  });

  it("keeps a failed guest lead lookup distinct from an identity denial and admits the retry", async () => {
    const leadId = crypto.randomUUID();
    const publicUser = { ...guest, leadId };
    const channel = `user/${leadId}/ws-credits-GET`;
    const requestId = "guest-lead-recovery";
    const authorize = (): ReturnType<typeof authorizeWsChannel> =>
      authorizeWsChannel(
        publicUser,
        channel,
        undefined,
        logger,
        defaultLocale,
        requestId,
      );
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const query = spyOn(pg, "query").mockRejectedValueOnce(
      new Error("Connection terminated unexpectedly"),
    );
    try {
      expect(await authorize()).toEqual({
        allowed: false,
        reason: "lead-lookup-unavailable",
      });
      expect(warn).toHaveBeenCalledWith(
        "[WS] Guest lead lookup failed - user channel denied",
        expect.objectContaining({ requestId }),
      );
      expect(await authorize()).toEqual({
        allowed: false,
        reason: "identity-mismatch",
      });
      await pg.query("INSERT INTO leads (id) VALUES ($1)", [leadId]);
      expect(await authorize()).toEqual({ allowed: true });
    } finally {
      query.mockRestore();
      warn.mockRestore();
    }
  });

  it("preserves allow and deny decisions for each channel scope", async () => {
    const ownerChannel = buildUserWsChannel(
      endpoint,
      USER,
      urlPathParams,
      rootRequestData,
      logger,
    );
    const guestChannel = buildUserWsChannel(
      endpoint,
      LEAD,
      urlPathParams,
      rootRequestData,
      logger,
    );
    const privateParams = { rootFolderId: DefaultFolderId.PRIVATE };
    const privateChannel = buildWsChannel(
      endpoint,
      privateParams,
      rootRequestData,
      logger,
    );
    const privateDescriptor = { ...descriptor, urlPathParams: privateParams };

    // Public resources require a descriptor on either channel.
    const decisions = await Promise.all([
      authorizeWsChannel(
        loggedIn,
        ownerChannel,
        descriptor,
        logger,
        defaultLocale,
      ),
      authorizeWsChannel(guest, ownerChannel, undefined, logger, defaultLocale),
      authorizeWsChannel(
        guest,
        guestChannel,
        descriptor,
        logger,
        defaultLocale,
      ),
      authorizeWsChannel(
        loggedIn,
        guestChannel,
        undefined,
        logger,
        defaultLocale,
      ),
      authorizeWsChannel(guest, channel, descriptor, logger, defaultLocale),
      authorizeWsChannel(
        guest,
        channel,
        privateDescriptor,
        logger,
        defaultLocale,
      ),
      authorizeWsChannel(
        loggedIn,
        privateChannel,
        privateDescriptor,
        logger,
        defaultLocale,
      ),
      authorizeWsChannel(
        guest,
        privateChannel,
        privateDescriptor,
        logger,
        defaultLocale,
      ),
    ]);
    expect(
      JSON.stringify(
        decisions.map((decision) =>
          typeof decision === "boolean" ? decision : decision.allowed,
        ),
      ),
    ).toBe("[true,false,true,false,true,false,true,false]");
    // A guest replaying an account-only root learns sign-in is required (e9xH9o).
    expect(decisions[7]).toEqual({
      allowed: false,
      reason: "sign-in-required",
    });
  });

  it("lets an account follow the support tickets of each of its own leads", async () => {
    const olderLead = "1a3c5e79-2b4d-4f60-8a92-c4e6081a3b5d";
    await pg.query(
      "INSERT INTO user_lead_links (user_id, lead_id, link_reason) VALUES ($1, $2, 'signup')",
      [USER, olderLead],
    );
    const join = (lead: string): ReturnType<typeof authorizeWsChannel> =>
      authorizeWsChannel(
        loggedIn,
        leadCollectionChannel(lead, LeadCollection.SUPPORT),
        undefined,
        logger,
        defaultLocale,
      );
    expect(await join(LEAD)).toEqual({ allowed: true });
    expect(await join(olderLead)).toEqual({ allowed: true });
    expect(await join(OTHER)).toEqual({
      allowed: false,
      reason: "identity-mismatch",
    });
  });

  it("never lets an unsigned guest lead id stand in for an account id", async () => {
    // Cookie or query lead ids are unsigned. An account id (public as a
    // message author id) named as the lead must not open that account's
    // user channels.
    const forged = await authenticateWsRequest(
      new Request(`http://localhost/ws?leadId=${USER}`),
      logger,
    );
    if (!forged || forged === "unavailable") {
      expect.unreachable("a lead id opens a guest socket");
      return;
    }
    expect(forged.user.isPublic).toBe(true);
    for (const target of [
      `user/${USER}/ws-credits-GET`,
      `user/${USER}/ws-vibe-agent-ai-stream-run-POST`,
    ]) {
      expect(
        await authorizeWsChannel(
          forged.user,
          target,
          undefined,
          logger,
          defaultLocale,
        ),
      ).toEqual({ allowed: false, reason: "identity-mismatch" });
    }
    expect(
      await authorizeWsChannel(
        forged.user,
        "user/not-a-uuid/ws-credits-GET",
        undefined,
        logger,
        defaultLocale,
      ),
    ).toMatchObject({ allowed: false });
    // A real lead keeps its own user channel.
    expect(
      await authorizeWsChannel(
        guest,
        `user/${LEAD}/ws-credits-GET`,
        undefined,
        logger,
        defaultLocale,
      ),
    ).toEqual({ allowed: true });
  });

  it("describes a guest socket whose lead differs from the rendered one without logging the IP", async () => {
    const BOT_LEAD = "2b0f7c1e-5d0e-4c55-9d43-0f5a8e7b6a10";
    const RENDERED_LEAD = "9a3c1f2e-7b44-4c1a-8f6e-2d5b9c0e1a77";
    const createdAt = new Date(Date.now() - 30 * 60_000);
    await pg.query(
      "INSERT INTO leads (id, status, device_type, ip_address, user_agent, created_at, updated_at) VALUES ($1, 'new', 'enums.deviceType.bot', '198.51.100.7', 'ua-a', now(), now()), ($2, 'new', 'enums.deviceType.bot', '203.0.113.9', 'ua-b', $3, $3)",
      [BOT_LEAD, RENDERED_LEAD, createdAt],
    );
    const facts = await describeGuestLeadMismatch(
      BOT_LEAD,
      `user/${RENDERED_LEAD}/ws-credits-GET`,
    );
    expect(facts).toEqual({
      socketLeadDeviceType: "enums.deviceType.bot",
      requestedLeadDeviceType: "enums.deviceType.bot",
      requestedLeadFound: true,
      requestedLeadAgeMin: 30,
      leadsShareIp: false,
      leadsShareUserAgent: false,
    });
    expect(JSON.stringify(facts)).not.toContain("198.51.100.7");
    expect(
      await describeGuestLeadMismatch(BOT_LEAD, `user/${OTHER}/ws-credits-GET`),
    ).toMatchObject({ requestedLeadFound: false, leadsShareIp: undefined });
    expect(await describeGuestLeadMismatch(BOT_LEAD, "ws-credits-GET")).toEqual(
      {},
    );
  });

  it("authorizes a legacy background root through the normal permission gate", async () => {
    const params = { rootFolderId: DefaultFolderId.BACKGROUND };
    const ownRoot = buildUserWsChannel(
      endpoint,
      USER,
      params,
      rootRequestData,
      logger,
    );
    const cases = [
      { user: loggedIn, channel: ownRoot, expected: { allowed: true } },
      {
        user: { ...loggedIn, roles: [] },
        channel: ownRoot,
        expected: { allowed: false, reason: "endpoint-permission" },
      },
      {
        user: { ...loggedIn, id: OTHER },
        channel: ownRoot,
        expected: { allowed: false, reason: "identity-mismatch" },
      },
      {
        user: guest,
        channel: buildUserWsChannel(
          endpoint,
          LEAD,
          params,
          rootRequestData,
          logger,
        ),
        expected: { allowed: false, reason: "sign-in-required" },
      },
      {
        // Only flat id records are read back; anything else stays denied.
        user: loggedIn,
        channel: ownRoot.replace(
          '{"rootFolderId":"cron"}',
          '{"rootFolderId":{"x":1}}',
        ),
        expected: { allowed: false, reason: "descriptor-missing" },
      },
    ];
    for (const { user, channel, expected } of cases) {
      expect(
        await authorizeWsChannel(
          user,
          channel,
          undefined,
          logger,
          defaultLocale,
        ),
      ).toMatchObject(expected);
    }
  });

  it("authorizes a legacy thread messages channel through the thread resolver", async () => {
    // Tabs from before the descriptor requirement (prod r1217j, 01:33Z 12-18:
    // JEJbFBOApp44MuNJ, IQqW81xYcQVhBa8J) subscribe with the bare channel.
    const messages = messagesEndpoints.GET;
    const publicThread = "8e2f4b61-3c9a-4d7e-b1f0-6a5c2d8e9f13";
    await pg.query(
      "INSERT INTO chat_threads (id, user_id, root_folder_id, moderation_status) VALUES ($1, $2, $3, $4)",
      [
        publicThread,
        OTHER,
        DefaultFolderId.PUBLIC,
        ThreadModerationStatus.VISIBLE,
      ],
    );
    const threadChannel = (
      uid: string,
      rootFolderId: DefaultFolderId,
    ): string =>
      buildUserWsChannel(
        messages,
        uid,
        { threadId: publicThread },
        { rootFolderId },
        logger,
      );
    expect(
      await authorizeWsChannel(
        loggedIn,
        threadChannel(USER, DefaultFolderId.PUBLIC),
        undefined,
        logger,
        defaultLocale,
      ),
    ).toEqual({ allowed: true, publicFolderRestricted: true });
    // OTHER's private thread: the resolver refuses like with a descriptor.
    const privateThread = "5d1c7a52-0d7e-4f8e-9a8c-3b6f1e2d4c71";
    await pg.query(
      "INSERT INTO chat_threads (id, user_id, root_folder_id, moderation_status) VALUES ($1, $2, $3, $4)",
      [
        privateThread,
        OTHER,
        DefaultFolderId.PRIVATE,
        ThreadModerationStatus.VISIBLE,
      ],
    );
    expect(
      await authorizeWsChannel(
        loggedIn,
        buildUserWsChannel(
          messages,
          USER,
          { threadId: privateThread },
          { rootFolderId: DefaultFolderId.PRIVATE },
          logger,
        ),
        undefined,
        logger,
        defaultLocale,
      ),
    ).toMatchObject({ allowed: false, reason: "resource-denied" });
    expect(
      await authorizeWsChannel(
        loggedIn,
        threadChannel(OTHER, DefaultFolderId.PUBLIC),
        undefined,
        logger,
        defaultLocale,
      ),
    ).toMatchObject({ allowed: false, reason: "identity-mismatch" });
    // A guest's own incognito thread (no row): its own user channel (prod
    // IQqW81xYcQVhBa8J, 02:11Z 12-18, tab rendered on 4202cdb89b).
    expect(
      await authorizeWsChannel(
        guest,
        buildUserWsChannel(
          messages,
          LEAD,
          { threadId: "422f56cf-191f-4fe3-b1fd-0e9fa0f82f37" },
          { rootFolderId: DefaultFolderId.INCOGNITO },
          logger,
        ),
        undefined,
        logger,
        defaultLocale,
      ),
    ).toMatchObject({ allowed: true });
    // Extra key parts never parse into a descriptor.
    expect(
      await authorizeWsChannel(
        loggedIn,
        `${threadChannel(USER, DefaultFolderId.PUBLIC)}-{"a":"b"}`,
        undefined,
        logger,
        defaultLocale,
      ),
    ).toMatchObject({ allowed: false, reason: "descriptor-missing" });
  });

  it("reports which authorization gate denied the subscription", async () => {
    expect(
      await authorizeWsChannel(
        { ...loggedIn, roles: [] },
        channel,
        descriptor,
        logger,
        defaultLocale,
      ),
    ).toMatchObject({
      allowed: false,
      reason: "endpoint-permission",
      permission: { cause: "insufficientRoles" },
    });

    const privateParams = { rootFolderId: DefaultFolderId.PRIVATE };
    const privateChannel = buildWsChannel(
      endpoint,
      privateParams,
      rootRequestData,
      logger,
    );
    expect(
      await authorizeWsChannel(
        guest,
        privateChannel,
        { ...descriptor, urlPathParams: privateParams },
        logger,
        defaultLocale,
      ),
    ).toEqual({ allowed: false, reason: "sign-in-required" });
  });

  it("correlates the private message denial with the socket request", async () => {
    const threadId = crypto.randomUUID();
    await pg.query(
      "INSERT INTO chat_threads (id, user_id, root_folder_id, moderation_status) VALUES ($1, $2, $3, $4)",
      [
        threadId,
        OTHER,
        DefaultFolderId.PRIVATE,
        ThreadModerationStatus.VISIBLE,
      ],
    );
    const messageEndpoint = messagesEndpoints.GET;
    const params = { threadId };
    const requestData = { rootFolderId: DefaultFolderId.PRIVATE };
    const requestId = crypto.randomUUID();
    const messageChannel = buildWsChannel(
      messageEndpoint,
      params,
      requestData,
      logger,
    );
    const savedLogTarget = process.env["VIBE_LOG_TARGET"];
    process.env["VIBE_LOG_TARGET"] = "db";
    const persist = spyOn(logPersistence, "persistErrorLog").mockImplementation(
      (): void => undefined,
    );
    const descriptor = {
      endpointPath: messageEndpoint.path,
      method: messageEndpoint.method,
      urlPathParams: params,
      requestData,
    };
    try {
      // A guest page holding an account's private thread is told to sign in
      // (its owner's session ended), not left on a bare denial.
      expect(
        await authorizeWsChannel(
          guest,
          messageChannel,
          descriptor,
          logger,
          defaultLocale,
          requestId,
        ),
      ).toEqual({ allowed: false, reason: "sign-in-required" });
      expect(persist).not.toHaveBeenCalledWith(
        "warn",
        "[Chat] Thread message access denied",
        undefined,
        expect.anything(),
        defaultLocale,
        expect.anything(),
      );
      expect(
        await authorizeWsChannel(
          loggedIn,
          messageChannel,
          descriptor,
          logger,
          defaultLocale,
          requestId,
        ),
      ).toEqual({
        allowed: false,
        reason: "resource-denied",
        denialPolicy: "private-thread-owner",
      });
      expect(persist).toHaveBeenCalledWith(
        "warn",
        "[Chat] Thread message access denied",
        undefined,
        expect.arrayContaining([
          expect.objectContaining({
            operation: "subscribe-messages",
            gate: "owner-only",
            actor: "authenticated",
          }),
          expect.objectContaining({ requestId }),
        ]),
        defaultLocale,
        expect.anything(),
      );
    } finally {
      persist.mockRestore();
      if (savedLogTarget === undefined) {
        delete process.env["VIBE_LOG_TARGET"];
      } else {
        process.env["VIBE_LOG_TARGET"] = savedLogTarget;
      }
    }
  });
});

describe("describeSubscribeIdentity", () => {
  it("identifies denied subscriptions to the socket's own namespace", () => {
    expect(
      describeSubscribeIdentity(loggedIn, `user/${USER}/ws-credits-GET`),
    ).toEqual({ requestedUid: USER, socketUid: USER });
    expect(
      describeSubscribeIdentity(guest, `user/${LEAD}/ws-credits-GET`),
    ).toEqual({ requestedUid: LEAD, socketUid: LEAD });
  });

  it("refreshes a stale guest page against a signed-in browser socket", () => {
    const stale = describeSubscribeIdentity(
      loggedIn,
      `user/${LEAD}/ws-credits-GET`,
    );
    const foreign = describeSubscribeIdentity(
      loggedIn,
      `user/${OTHER}/ws-credits-GET`,
    );
    expect(
      shouldRefreshSignedInSocketPage(
        "browser-session",
        stale.identityMismatch,
        true,
        false,
      ),
    ).toBe(true);
    expect(
      shouldRefreshSignedInSocketPage(
        "browser-session",
        stale.identityMismatch,
        false,
        true,
      ),
    ).toBe(true);
    expect(
      shouldRefreshSignedInSocketPage(
        "browser-session",
        stale.identityMismatch,
        false,
        false,
      ),
    ).toBe(false);
    expect(
      shouldRefreshSignedInSocketPage(
        "query-token",
        stale.identityMismatch,
        true,
        true,
      ),
    ).toBe(false);
    expect(
      shouldRefreshSignedInSocketPage(
        "browser-session",
        foreign.identityMismatch,
        true,
        false,
      ),
    ).toBe(false);
    expect(
      shouldRefreshSignedInSocketPage(
        "query-token",
        foreign.identityMismatch,
        true,
        true,
      ),
    ).toBe(false);
  });

  it("refreshes a page rendered for another account after an account switch", () => {
    const foreign = describeSubscribeIdentity(
      loggedIn,
      `user/${OTHER}/ws-credits-GET`,
    );
    expect(foreign.identityMismatch).toBe("foreign");
    expect(
      shouldRefreshSignedInSocketPage(
        "browser-session",
        foreign.identityMismatch,
        false,
        true,
      ),
    ).toBe(true);
  });

  it("classifies a signed-in guest page whose refresh notice was delivered as an operational outcome", () => {
    expect(
      classifyHandledSubscribeRefreshOutcome({
        shouldRefreshGuestIdentity: false,
        shouldRefreshSignedInPage: true,
        publicRulesConsentReplay: false,
        identityMismatch: "client-guest-socket-user",
        guestIdentityRefreshNotice: "sent",
      }),
    ).toBe(
      "[WS] Guest page whose browser signed in denied its lead channel and told to reload identity",
    );
    expect(
      classifyHandledSubscribeRefreshOutcome({
        shouldRefreshGuestIdentity: false,
        shouldRefreshSignedInPage: true,
        publicRulesConsentReplay: false,
        identityMismatch: "client-guest-socket-user",
        guestIdentityRefreshNotice: "dropped",
      }),
    ).toBeNull();
    expect(
      classifyHandledSubscribeRefreshOutcome({
        shouldRefreshGuestIdentity: false,
        shouldRefreshSignedInPage: true,
        publicRulesConsentReplay: false,
        identityMismatch: "foreign",
        guestIdentityRefreshNotice: "already-sent",
      }),
    ).toBe(
      "[WS] Page rendered for another account denied its channel and told to reload identity",
    );
  });

  it("flags a guest-state tab whose socket is logged in", () => {
    expect(
      describeSubscribeIdentity(loggedIn, `user/${LEAD}/ws-credits-GET`),
    ).toEqual({
      requestedUid: LEAD,
      socketUid: USER,
      identityMismatch: "client-guest-socket-user",
    });
  });

  it("flags a logged-in socket asking for an unrelated uid", () => {
    expect(
      describeSubscribeIdentity(loggedIn, `user/${OTHER}/ws-credits-GET`)
        .identityMismatch,
    ).toBe("foreign");
  });

  it("flags a guest-state tab whose lead rotated on signup (linked lead)", () => {
    const rotated: JwtPrivatePayloadType = { ...loggedIn, leadId: OTHER };
    expect(
      describeSubscribeIdentity(rotated, `user/${LEAD}/ws-credits-GET`, true)
        .identityMismatch,
    ).toBe("client-guest-socket-user");
    expect(
      describeSubscribeIdentity(rotated, `user/${LEAD}/ws-credits-GET`, false)
        .identityMismatch,
    ).toBe("foreign");
  });

  it("flags a guest socket asking for another uid", () => {
    expect(
      describeSubscribeIdentity(guest, `user/${USER}/ws-credits-GET`),
    ).toEqual({
      requestedUid: USER,
      socketUid: LEAD,
      identityMismatch: "socket-guest-other-uid",
    });
  });

  it("names only the socket identity for endpoint channels", () => {
    expect(describeSubscribeIdentity(guest, "ws-credits-GET")).toEqual({
      socketUid: LEAD,
    });
  });

  it("keeps AuthRepository, anti-farming credit schemas, and the jose barrel off WS auth", () => {
    const wsAuthSource = readFileSync(
      resolve(import.meta.dir, "../../identity/auth/ws-auth.ts"),
      "utf8",
    );
    const wsChannelAuthSource = readFileSync(
      resolve(import.meta.dir, "./ws-channel-auth.ts"),
      "utf8",
    );

    expect(wsChannelAuthSource).toContain("../../identity/auth/ws-auth");
    expect(wsChannelAuthSource).not.toContain("../../identity/auth/repository");
    expect(wsAuthSource).toContain('from "jose/jwt/verify"');
    expect(wsAuthSource).not.toMatch(/from\s+["']jose["']/);
    expect(wsAuthSource).not.toMatch(/from\s+["'][^"']*anti-farming/);
    expect(wsAuthSource).not.toMatch(/from\s+["']\.\/repository["']/);
  });
});
