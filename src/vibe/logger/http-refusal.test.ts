import { expect, it } from "bun:test";
import { NextRequest } from "next-vibe/ui/lib/request";

import {
  BEARER_LEAD_ID_SEPARATOR,
  CSRF_TOKEN_COOKIE_NAME,
} from "@/env/constants";

import { coreEnv } from "../core/env";
import { CREDIT_USAGE_NATIVE_HEADER } from "../platforms/platforms";
import {
  DOCUMENT_LEAD_HEADER,
  IDENTITY_RENEWED_HEADER,
  LOST_IDENTITY_HEADER,
} from "./document-lead-timing";
import { OperationalOutcome } from "./operational-outcomes";

import {
  describeHttpCaller,
  emptyApiKeyBodyRejectionOutcome,
  foreignScriptRejectionOutcome,
  type HttpCaller,
  httpRefusalFingerprint,
  httpRefusalMetadata,
  isBrowserImpersonatingScript,
  isNonBrowserScriptCaller,
  isScriptShapedCookieApiCaller,
  publicApiDocsUrl,
  refusalOccurrenceEvidence,
} from "./http-refusal";

function caller(ip: string, userId: string | null = null): HttpCaller {
  return {
    ip,
    ipSource: "ha-edge",
    userId,
    leadId: null,
    presentedLeadId: null,
    userAgentFamily: "chrome",
    cookieHeaderPresent: false,
    sessionCookiePresent: false,
    leadCookiePresent: false,
    authorizationPresent: false,
    reportedPageBuildId: null,
  };
}

const shape = [
  "POST",
  "analytics/web-vitals",
  "missing",
  "telemetry",
  "chrome",
];

it("recognizes a copied redirect-only referrer on a lead-only guest request", () => {
  const origin = new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin;
  const leadId = crypto.randomUUID();
  const headers = {
    authorization: `Bearer ${BEARER_LEAD_ID_SEPARATOR}${leadId}`,
    origin,
    referer: `${origin}/en-GLOBAL/chat`,
    "user-agent": "Mozilla/5.0",
  };
  const describe = (overrides?: Record<string, string>): HttpCaller =>
    describeHttpCaller(
      new NextRequest(`${origin}/api/en-GLOBAL/vibe/execute-tool`, {
        method: "POST",
        headers: { ...headers, ...overrides },
      }),
    );
  const script = describe();
  expect(foreignScriptRejectionOutcome(script)).toBe(
    OperationalOutcome.BROWSER_IMPERSONATING_SCRIPT_REJECTED,
  );
  expect(refusalOccurrenceEvidence(script)).toMatchObject({
    guestLeadOnlyBearer: true,
    nativeClient: false,
    redirectOnlyReferer: true,
  });
  const visible: Record<string, string>[] = [
    { referer: `${origin}/en-GLOBAL/threads/incognito/new` },
    { referer: "" },
    { "accept-language": "en-US" },
    { "sec-fetch-mode": "cors" },
    { [CREDIT_USAGE_NATIVE_HEADER]: "react-native" },
    { "x-api-key": "fixture" },
    { "x-vibe-document-edge-request": crypto.randomUUID() },
    { cookie: "lead_id=fixture" },
    {
      authorization: `Bearer fixture.session.token${BEARER_LEAD_ID_SEPARATOR}${leadId}`,
    },
    { authorization: `Bearer ${BEARER_LEAD_ID_SEPARATOR}invalid` },
  ];
  for (const overrides of visible) {
    expect(foreignScriptRejectionOutcome(describe(overrides))).toBeNull();
  }
});

it("keeps one group per refusal shape across callers and keeps the caller in the sample", () => {
  const a = httpRefusalMetadata(
    "middleware-identity",
    caller("203.0.113.1"),
    undefined,
    shape,
  );
  const b = httpRefusalMetadata(
    "middleware-identity",
    caller("203.0.113.2", "u"),
    undefined,
    shape,
  );
  expect(httpRefusalFingerprint([a])).toBe(httpRefusalFingerprint([b]));
  expect(b.httpCaller.ip).toBe("203.0.113.2");
  const other = httpRefusalMetadata(
    "middleware-identity",
    caller("203.0.113.1"),
    undefined,
    ["GET", ...shape.slice(1)],
  );
  expect(httpRefusalFingerprint([other])).not.toBe(httpRefusalFingerprint([a]));
});

it("retains verified crawler telemetry separately from unverified automation", () => {
  const request = caller("203.0.113.1");
  const meta = httpRefusalMetadata("middleware-identity", request, {
    verifiedTelemetryCrawler: "meta",
  });
  const otherAddress = httpRefusalMetadata(
    "middleware-identity",
    caller("203.0.113.2"),
    { verifiedTelemetryCrawler: "meta" },
  );
  const unverified = httpRefusalMetadata("middleware-identity", request, {
    verifiedTelemetryCrawler: null,
  });
  const google = httpRefusalMetadata("middleware-identity", request, {
    verifiedTelemetryCrawler: "google",
  });

  expect(httpRefusalFingerprint([meta])).toBe(
    httpRefusalFingerprint([otherAddress]),
  );
  expect(
    new Set([
      meta.httpRefusalGroup,
      google.httpRefusalGroup,
      unverified.httpRefusalGroup,
    ]).size,
  ).toBe(3);
});

it("still groups per caller when no shape is given", () => {
  const a = httpRefusalMetadata("http-403:x", caller("203.0.113.1"));
  const b = httpRefusalMetadata("http-403:x", caller("203.0.113.2"));
  expect(httpRefusalFingerprint([a])).not.toBe(httpRefusalFingerprint([b]));
});

it("links one asserted lead across refusals without changing the route groups", () => {
  const lead = "00000000-0000-0000-0000-000000000001";
  const csrf = httpRefusalMetadata("csrf_header_missing", {
    ...caller("203.0.113.1"),
    presentedLeadId: lead,
  });
  const validation = httpRefusalMetadata("request-validation", {
    ...caller("203.0.113.2"),
    presentedLeadId: lead,
  });
  const invalidLead = httpRefusalMetadata("csrf_header_missing", {
    ...caller("203.0.113.1"),
    presentedLeadId: "unvalidated-cookie",
  });
  expect(csrf.presentedLeadTag).toMatch(/^[a-zA-Z0-9_-]{16}$/u);
  expect(csrf.presentedLeadTag).toBe(validation.presentedLeadTag);
  expect(csrf.presentedLeadTag).not.toContain(lead);
  expect(invalidLead.presentedLeadTag).toBeUndefined();
  expect(httpRefusalFingerprint([csrf])).toBe(
    httpRefusalFingerprint([invalidLead]),
  );
  expect(httpRefusalFingerprint([csrf])).not.toBe(
    httpRefusalFingerprint([validation]),
  );
});

it("keeps categorical browser evidence without retaining header values", () => {
  const request = new NextRequest(coreEnv.NEXT_PUBLIC_APP_URL, {
    headers: {
      origin: "chrome-extension://fixture-extension",
      referer: `${coreEnv.NEXT_PUBLIC_APP_URL}/private?token=fixture-only`,
      "sec-fetch-site": "cross-site",
      "sec-fetch-mode": "cors",
      "sec-fetch-dest": "unrecognized-value",
      "sec-ch-ua": '"Microsoft Edge";v="142"',
      "user-agent": "Mozilla/5.0 Electron/30.0 Edg/142.0",
    },
  });
  const callerEvidence = describeHttpCaller(request);
  expect(callerEvidence.userAgentPresent).toBe(true);
  expect(
    describeHttpCaller(new NextRequest(coreEnv.NEXT_PUBLIC_APP_URL))
      .userAgentPresent,
  ).toBe(false);
  expect(callerEvidence.requestContext).toEqual({
    origin: "extension",
    referer: "app",
    fetchSite: "cross-site",
    fetchMode: "cors",
    fetchDestination: null,
    edgeClientHint: true,
    electronUserAgent: true,
    httpToolUserAgent: false,
    apiCredentialPresent: false,
    unusableAuthorization: false,
    secretFileProbe: false,
    guestLeadOnlyBearer: false,
    nativeClient: false,
    acceptLanguagePresent: false,
    documentReceiptPresent: false,
    reportedDocumentLeadState: null,
    renewalDocumentLeadState: null,
    identityRenewed: false,
    lostIdentity: null,
    csrfCookiePresent: false,
    visitorPassCookiePresent: false,
    localeCookiePresent: false,
    redirectOnlyReferer: false,
  });
  expect(JSON.stringify(callerEvidence)).not.toMatch(
    /fixture-extension|fixture-only|unrecognized-value/,
  );
});

it("recognizes a script reusing a browser user agent and never our own clients", () => {
  const context = {
    origin: null,
    referer: null,
    fetchSite: null,
    fetchMode: null,
    fetchDestination: null,
    edgeClientHint: false,
    electronUserAgent: false,
  };
  // Prod frD_eY1kXDUEfdZa: GET chat/threads/1 with a Chrome user agent, a lead
  // cookie and none of the headers Chrome sends.
  const scripted: HttpCaller = {
    ...caller("203.0.113.1"),
    leadCookiePresent: true,
    cookieHeaderPresent: true,
    requestContext: context,
  };
  expect(isBrowserImpersonatingScript(scripted)).toBe(true);
  // Prod tjRQnJXc890zc0xT: the same shape with a copied Origin and Referer.
  expect(
    isBrowserImpersonatingScript({
      ...scripted,
      sessionCookiePresent: true,
      requestContext: { ...context, origin: "app", referer: "app" },
    }),
  ).toBe(true);
  // Prod j2vjoA_KH5zLqFn9 2026-12-19: Node/undici fetch with a Chrome user
  // agent sends `sec-fetch-mode: cors` alone; no browser omits Sec-Fetch-Site.
  expect(
    isBrowserImpersonatingScript({
      ...scripted,
      leadCookiePresent: false,
      cookieHeaderPresent: false,
      requestContext: {
        ...context,
        origin: "app",
        referer: "app",
        fetchMode: "cors",
      },
    }),
  ).toBe(true);
  // Prod 2026-12-20 X_kM..NvO3: farming script with a Chrome user agent sends
  // `sec-fetch-site: same-origin` alone without Sec-Fetch-Mode or
  // Sec-Fetch-Dest; no browser sends a partial Sec-Fetch-* triple.
  expect(
    isBrowserImpersonatingScript({
      ...scripted,
      sessionCookiePresent: true,
      requestContext: {
        ...context,
        origin: "app",
        referer: "app",
        fetchSite: "same-origin",
        fetchMode: null,
        fetchDestination: null,
      },
    }),
  ).toBe(true);
  // With the full Sec-Fetch-{Site,Mode,Dest} triple it is browser-shaped
  // (isForgedBrowserScriptRequest decides about the missing build header).
  expect(
    isBrowserImpersonatingScript({
      ...scripted,
      requestContext: {
        ...context,
        fetchSite: "same-origin",
        fetchMode: "cors",
        fetchDestination: "empty",
      },
    }),
  ).toBe(false);
  // Our web client: fetch metadata, referer and the page build header.
  expect(
    isBrowserImpersonatingScript({
      ...scripted,
      reportedPageBuildId: "1515ede70bf1a672784e5ccf531de25ac3122740",
      requestContext: {
        ...context,
        referer: "app",
        fetchSite: "same-origin",
        fetchMode: "cors",
        fetchDestination: "empty",
      },
    }),
  ).toBe(false);
  // A page build header alone marks our web client, even without metadata.
  expect(
    isBrowserImpersonatingScript({
      ...scripted,
      reportedPageBuildId: "1515ede70bf1a672784e5ccf531de25ac3122740",
    }),
  ).toBe(false);
  // Old Safari sends no fetch metadata; the native app and CLI do not claim
  // a browser user agent.
  for (const userAgentFamily of [
    "safari",
    "safari-mobile",
    "script",
    "other",
  ]) {
    expect(isBrowserImpersonatingScript({ ...scripted, userAgentFamily })).toBe(
      false,
    );
  }
  expect(
    isBrowserImpersonatingScript({
      ...scripted,
      requestContext: { ...context, electronUserAgent: true },
    }),
  ).toBe(false);
  expect(
    isBrowserImpersonatingScript({ ...scripted, requestContext: undefined }),
  ).toBe(false);
});

it("counts a scanner asking for a secret file whatever client it claims to be", () => {
  // Prod TictrcRqDSe0LXJk 2026-12-28: our visitor cookie, an unknown user agent.
  const outcomeOf = (path: string): string | null =>
    foreignScriptRejectionOutcome(
      describeHttpCaller(
        new NextRequest(`${coreEnv.NEXT_PUBLIC_APP_URL}${path}`, {
          headers: { "user-agent": "fixture-agent", cookie: "lead_id=fixture" },
        }),
      ),
    );
  for (const path of [
    "/api/en-GLOBAL/vibe/agent/chat/threads/files/.env/x",
    "/api/en-GLOBAL/.git/config",
    "/api/en-GLOBAL/%2eenv.local",
  ]) {
    expect(outcomeOf(path)).toBe(OperationalOutcome.SECRET_FILE_PROBE_REJECTED);
  }
  for (const path of [
    "/api/en-GLOBAL/vibe/agent/chat/threads/files/a/my.environment.png",
    "/api/en-GLOBAL/vibe/agent/chat/threads/files/a/.github.png",
    "/api/en-GLOBAL/credits?file=/.env",
  ]) {
    expect(outcomeOf(path)).toBeNull();
  }
});

it("points a script at the API when its Authorization names no Bearer token", () => {
  const scriptShaped = (authorization: string): boolean =>
    isScriptShapedCookieApiCaller(
      describeHttpCaller(
        new NextRequest(coreEnv.NEXT_PUBLIC_APP_URL, {
          headers: { "user-agent": "curl/8.11.1", authorization },
        }),
      ),
    );
  expect(scriptShaped("fixture-key")).toBe(true);
  expect(scriptShaped("Bearer fixture-key")).toBe(false);
});

it("tells a script with a Safari user agent from a real old Safari", () => {
  const iphoneSafari15 =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 15_8 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6.6 Mobile/15E148 Safari/604.1";
  const url = `${coreEnv.NEXT_PUBLIC_APP_URL}/api/en-US/agent/models/uncensored-consent`;
  // Safari 15 on a first visit: no fetch metadata (it arrived in 16.4), no
  // cookies yet, but WebKit always sends Accept-Language.
  const oldSafari = describeHttpCaller(
    new NextRequest(url, {
      headers: {
        "user-agent": iphoneSafari15,
        accept: "*/*",
        "accept-language": "de-DE,de;q=0.9",
        "accept-encoding": "gzip, deflate, br",
      },
    }),
  );
  expect(oldSafari.userAgentFamily).toBe("safari-mobile");
  expect(isBrowserImpersonatingScript(oldSafari)).toBe(false);
  expect(isNonBrowserScriptCaller(oldSafari)).toBe(false);
  // Prod j2vjoA_KH5zLqFn9 2026-12-19 18:57: the same user agent with no
  // Accept-Language, Origin, Referer, cookies or build header.
  const scripted = describeHttpCaller(
    new NextRequest(url, {
      headers: { "user-agent": iphoneSafari15, accept: "*/*" },
    }),
  );
  expect(isBrowserImpersonatingScript(scripted)).toBe(true);
  expect(isNonBrowserScriptCaller(scripted)).toBe(true);
  // A cookie or our page build header keeps it a client of ours.
  expect(
    isBrowserImpersonatingScript(
      describeHttpCaller(
        new NextRequest(url, {
          headers: {
            "user-agent": iphoneSafari15,
            cookie: "lead_id=00000000-0000-4000-8000-000000000000",
          },
        }),
      ),
    ),
  ).toBe(false);
  expect(
    isBrowserImpersonatingScript({
      ...scripted,
      reportedPageBuildId: "1515ede70bf1a672784e5ccf531de25ac3122740",
    }),
  ).toBe(false);
});

it("treats credentialless non-browser agents as scripts and never our own clients", () => {
  const context = {
    origin: null,
    referer: null,
    fetchSite: null,
    fetchMode: null,
    fetchDestination: null,
    edgeClientHint: false,
    electronUserAgent: false,
  };
  // Prod _tYrq77lkma1gUnS: a bare user agent without cookies or metadata.
  const bare: HttpCaller = {
    ...caller("203.0.113.1"),
    userAgentFamily: "other",
    requestContext: context,
  };
  for (const userAgentFamily of ["other", "script"]) {
    expect(isNonBrowserScriptCaller({ ...bare, userAgentFamily })).toBe(true);
  }
  // A Chrome user agent without fetch metadata (prod j2vjoA_KH5zLqFn9).
  expect(isNonBrowserScriptCaller({ ...bare, userAgentFamily: "chrome" })).toBe(
    true,
  );
  // The native app, CLI and remote instances carry a cookie or Authorization.
  expect(isNonBrowserScriptCaller({ ...bare, cookieHeaderPresent: true })).toBe(
    false,
  );
  expect(
    isNonBrowserScriptCaller({ ...bare, authorizationPresent: true }),
  ).toBe(false);
  // Our pages, browsers with fetch metadata, old Safari and Electron.
  expect(
    isNonBrowserScriptCaller({
      ...bare,
      reportedPageBuildId: "1515ede70bf1a672784e5ccf531de25ac3122740",
    }),
  ).toBe(false);
  expect(
    isNonBrowserScriptCaller({
      ...bare,
      userAgentFamily: "chrome",
      requestContext: { ...context, fetchSite: "none", fetchMode: "navigate" },
    }),
  ).toBe(false);
  expect(isNonBrowserScriptCaller({ ...bare, userAgentFamily: "safari" })).toBe(
    false,
  );
  expect(
    isNonBrowserScriptCaller({
      ...bare,
      requestContext: { ...context, electronUserAgent: true },
    }),
  ).toBe(false);
  expect(isNonBrowserScriptCaller({ ...bare, requestContext: undefined })).toBe(
    false,
  );
});

it("counts curl and similar HTTP tools, even with a cookie jar or a token, and never our own clients", () => {
  // Prod 2026-12-07 kKNVXdsyCYhGCBmx / HgY2CJSW14aLd8XA: curl posting
  // newsletter/unsubscribe and credits/purchase with a lead cookie, a bearer
  // token of a fresh account and hand-set Origin / Sec-Fetch-Site headers.
  const describe = (headers: Record<string, string>): HttpCaller =>
    describeHttpCaller(
      new NextRequest(
        `${coreEnv.NEXT_PUBLIC_APP_URL}/api/en-GLOBAL/credits/purchase`,
        {
          method: "POST",
          headers,
        },
      ),
    );
  const curl = describe({
    "user-agent": "curl/8.22.0",
    cookie: "lead_id=fixture",
    // The session token of the account the script created.
    authorization: "Bearer fixture.session.token",
    origin: coreEnv.NEXT_PUBLIC_APP_URL,
    "sec-fetch-site": "same-origin",
  });
  expect(curl.requestContext?.httpToolUserAgent).toBe(true);
  expect(foreignScriptRejectionOutcome(curl)).toBe(
    OperationalOutcome.HTTP_TOOL_REQUEST_REJECTED,
  );
  for (const userAgent of [
    "Wget/1.25.0",
    "python-requests/2.32.3",
    "Go-http-client/2.0",
    "codex_cli_rs/0.44.0",
    "node",
    "undici",
    "axios/1.13.2",
    "node-fetch/1.0 (+https://github.com/bitinn/node-fetch)",
  ]) {
    expect(
      foreignScriptRejectionOutcome(describe({ "user-agent": userAgent })),
    ).toBe(OperationalOutcome.HTTP_TOOL_REQUEST_REJECTED);
  }
  // Our clients: the CLI and remote instances (Bun), the Android app
  // (okhttp), the iOS app (CFNetwork), a page of ours, a real browser.
  const ownClients: Record<string, string>[] = [
    { "user-agent": "Bun/1.4.4", authorization: "Bearer fixture" },
    { "user-agent": "Bun/1.4.4", cookie: "lead_id=fixture" },
    { "user-agent": "nodejs-app/2.0" },
    { "user-agent": "okhttp/4.12.0", cookie: "lead_id=fixture" },
    { "user-agent": "unbottled/1 CFNetwork/1568.100.1 Darwin/24.0.0" },
    {
      "user-agent": "curl/8.22.0",
      "x-vibe-page-build": "1515ede70bf1a672784e5ccf531de25ac3122740",
    },
    {
      "user-agent":
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36",
      "sec-fetch-site": "same-origin",
      "sec-fetch-mode": "cors",
      "sec-fetch-dest": "empty",
    },
  ];
  for (const headers of ownClients) {
    expect(foreignScriptRejectionOutcome(describe(headers))).toBeNull();
  }
  // Prod 2026-12-09 ai-stream POSTs: browser fetch metadata and our origin,
  // but not the page build header every callApi request carries. Not our
  // client code. Images, navigations and beacons cannot carry custom headers
  // and stay with their own classification.
  const chrome =
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36";
  const forgedFetch = {
    "user-agent": chrome,
    origin: coreEnv.NEXT_PUBLIC_APP_URL,
    "sec-fetch-site": "same-origin",
    "sec-fetch-mode": "cors",
    "sec-fetch-dest": "empty",
  };
  expect(foreignScriptRejectionOutcome(describe(forgedFetch))).toBe(
    OperationalOutcome.BROWSER_IMPERSONATING_SCRIPT_REJECTED,
  );
  // Opened from the address bar, yet sent by our page: no browser does both.
  const impossibleDocument = {
    ...forgedFetch,
    referer: `${forgedFetch.origin}/en-GLOBAL/user/signup`,
    "sec-fetch-site": "none",
    "sec-fetch-mode": "navigate",
    "sec-fetch-dest": "document",
  };
  expect(foreignScriptRejectionOutcome(describe(impossibleDocument))).toBe(
    OperationalOutcome.BROWSER_IMPERSONATING_SCRIPT_REJECTED,
  );
  // The same without a Referer: our Origin alone already contradicts it.
  const { referer: _referer, ...noReferer } = impossibleDocument;
  expect(foreignScriptRejectionOutcome(describe(noReferer))).toBe(
    OperationalOutcome.BROWSER_IMPERSONATING_SCRIPT_REJECTED,
  );
  const { origin: _origin, ...addressBar } = noReferer;
  expect(foreignScriptRejectionOutcome(describe(addressBar))).toBeNull();
  expect(
    foreignScriptRejectionOutcome(
      describe({ ...impossibleDocument, "sec-fetch-site": "same-origin" }),
    ),
  ).toBeNull();
  // A build header copied along does not make either request possible.
  for (const impossible of [
    impossibleDocument,
    { ...forgedFetch, "sec-fetch-dest": "document" },
  ]) {
    expect(
      foreignScriptRejectionOutcome(
        describe({
          ...impossible,
          "x-vibe-page-build": "1515ede70bf1a672784e5ccf531de25ac3122740",
        }),
      ),
    ).toBe(OperationalOutcome.BROWSER_IMPERSONATING_SCRIPT_REJECTED);
  }
  for (const headers of [
    {
      ...forgedFetch,
      "x-vibe-page-build": "1515ede70bf1a672784e5ccf531de25ac3122740",
    },
    { ...forgedFetch, "sec-fetch-mode": "no-cors", "sec-fetch-dest": "image" },
    {
      ...forgedFetch,
      "sec-fetch-mode": "navigate",
      "sec-fetch-dest": "document",
    },
    { ...forgedFetch, "sec-fetch-site": "cross-site" },
  ]) {
    expect(foreignScriptRejectionOutcome(describe(headers))).toBeNull();
  }
  // Customers of the OpenAI/Anthropic compatible API call it from these same
  // tools with their API key: a rejected request of theirs stays visible.
  const apiCustomers: Record<string, string>[] = [
    { "user-agent": "curl/8.22.0", authorization: "Bearer sk-unb-fixture" },
    { "user-agent": "python-requests/2.32.3", "x-api-key": "sk-unb-fixture" },
  ];
  for (const headers of apiCustomers) {
    const customer = describe(headers);
    expect(customer.requestContext?.apiCredentialPresent).toBe(true);
    expect(foreignScriptRejectionOutcome(customer)).toBeNull();
  }
  expect(foreignScriptRejectionOutcome(undefined)).toBeNull();
});

it("counts an API key customer's empty v1 body, never a filled body, our clients or other routes", () => {
  // Prod 6Y_9Ban-z1RB6wng 2026-12-09: python-requests posted `{}` to v1/music.
  const describe = (headers: Record<string, string>): HttpCaller =>
    describeHttpCaller(
      new NextRequest(`${coreEnv.NEXT_PUBLIC_APP_URL}/api/en-GLOBAL/v1/music`, {
        method: "POST",
        headers,
      }),
    );
  const customer = describe({
    "user-agent": "python-requests/2.32.3",
    authorization: "Bearer sk-unb-fixture",
  });
  expect(emptyApiKeyBodyRejectionOutcome(customer, "v1/music/POST", true)).toBe(
    OperationalOutcome.API_KEY_EMPTY_BODY_REJECTED,
  );
  // A body with fields may expose a docs mismatch: it stays visible.
  expect(
    emptyApiKeyBodyRejectionOutcome(customer, "v1/music/POST", false),
  ).toBeNull();
  // Outside the OpenAI-compatible surface.
  expect(
    emptyApiKeyBodyRejectionOutcome(customer, "credits/purchase/POST", true),
  ).toBeNull();
  // Our CLI and remote instances (Bun) and callers without an API key.
  expect(
    emptyApiKeyBodyRejectionOutcome(
      describe({ "user-agent": "Bun/1.4.4", authorization: "Bearer fixture" }),
      "v1/music/POST",
      true,
    ),
  ).toBeNull();
  expect(
    emptyApiKeyBodyRejectionOutcome(
      describe({ "user-agent": "curl/8.22.0" }),
      "v1/music/POST",
      true,
    ),
  ).toBeNull();
  expect(
    emptyApiKeyBodyRejectionOutcome(undefined, "v1/music/POST", true),
  ).toBeNull();
});

it("points script-shaped cookie API callers at the public API, never a browser of ours", () => {
  const browserContext: NonNullable<HttpCaller["requestContext"]> = {
    origin: "app",
    referer: "app",
    fetchSite: "same-origin",
    fetchMode: "cors",
    fetchDestination: "empty",
    edgeClientHint: false,
    electronUserAgent: false,
    httpToolUserAgent: false,
    apiCredentialPresent: false,
    acceptLanguagePresent: true,
  };
  const page: HttpCaller = {
    ...caller("203.0.113.70"),
    reportedPageBuildId: "1515ede70bf1",
    requestContext: browserContext,
  };
  // Our page (build header) and a browser fetch with every browser signal stay plain.
  expect(isScriptShapedCookieApiCaller(page)).toBe(false);
  expect(
    isScriptShapedCookieApiCaller({ ...page, reportedPageBuildId: null }),
  ).toBe(false);
  // prod uY7z3JUZO2vRi-a2: full Sec-Fetch and Origin, no Accept-Language, no build header.
  const uY7z = {
    ...page,
    reportedPageBuildId: null,
    requestContext: { ...browserContext, acceptLanguagePresent: false },
  };
  expect(isScriptShapedCookieApiCaller(uY7z)).toBe(true);
  // prod SUePp5Awm-r560eM: Sec-Fetch-Site without Sec-Fetch-Mode.
  expect(
    isScriptShapedCookieApiCaller({
      ...page,
      reportedPageBuildId: null,
      requestContext: { ...browserContext, fetchMode: null },
    }),
  ).toBe(true);
  // curl and friends.
  expect(
    isScriptShapedCookieApiCaller({
      ...page,
      reportedPageBuildId: null,
      requestContext: { ...browserContext, httpToolUserAgent: true },
    }),
  ).toBe(true);
  // A script shape WITH our build header, an API key or Electron: not this.
  expect(
    isScriptShapedCookieApiCaller({
      ...uY7z,
      reportedPageBuildId: "1515ede70bf1",
    }),
  ).toBe(false);
  expect(
    isScriptShapedCookieApiCaller({
      ...uY7z,
      requestContext: { ...uY7z.requestContext, apiCredentialPresent: true },
    }),
  ).toBe(false);
  expect(
    isScriptShapedCookieApiCaller({
      ...uY7z,
      requestContext: { ...uY7z.requestContext, electronUserAgent: true },
    }),
  ).toBe(false);
  // Our native app / CLI: no fetch metadata, but Authorization or a
  // non-browser user agent.
  const nativeContext = {
    ...browserContext,
    origin: null,
    referer: null,
    fetchSite: null,
    fetchMode: null,
    fetchDestination: null,
    acceptLanguagePresent: false,
  };
  expect(
    isScriptShapedCookieApiCaller({
      ...page,
      reportedPageBuildId: null,
      authorizationPresent: true,
      requestContext: nativeContext,
    }),
  ).toBe(false);
  expect(
    isScriptShapedCookieApiCaller({
      ...page,
      reportedPageBuildId: null,
      userAgentFamily: "other",
      requestContext: nativeContext,
    }),
  ).toBe(false);
  // Old Safari (no fetch metadata) with Accept-Language is a browser.
  expect(
    isScriptShapedCookieApiCaller({
      ...page,
      reportedPageBuildId: null,
      userAgentFamily: "safari-mobile",
      requestContext: { ...nativeContext, acceptLanguagePresent: true },
    }),
  ).toBe(false);
  expect(publicApiDocsUrl()).toBe(
    `${coreEnv.NEXT_PUBLIC_APP_URL}/docs/api`,
  );
});

it("records one refusal's signals with a hashed address only", () => {
  const evidence = refusalOccurrenceEvidence(
    {
      ...caller("203.0.113.71"),
      requestContext: {
        origin: "app",
        referer: "app",
        fetchSite: "same-origin",
        fetchMode: null,
        fetchDestination: null,
        edgeClientHint: false,
        electronUserAgent: false,
      },
    },
    new Headers({ "accept-language": "en" }),
  );
  expect(evidence).toEqual({
    ua: "chrome",
    fetch: "same-origin/-/-",
    origin: "app",
    clientHints: false,
    acceptLanguage: true,
    buildHeader: false,
    cookie: false,
    leadCookie: false,
    sessionCookie: false,
    authorization: false,
    authorizationForm: null,
    guestLeadOnlyBearer: false,
    nativeClient: false,
    httpTool: false,
    documentReceipt: false,
    documentLeadState: null,
    renewalDocumentLeadState: null,
    identityRenewed: null,
    lostIdentity: null,
    csrfCookie: null,
    visitorPassCookie: null,
    localeCookie: null,
    redirectOnlyReferer: false,
    scriptShape: true,
    ipTag: new Bun.CryptoHasher("sha256")
      .update("203.0.113.71")
      .digest("hex")
      .slice(0, 16),
  });
  expect(JSON.stringify(evidence)).not.toContain("203.0.113.71");
});

it("names the form of a refused Authorization header, never its value", () => {
  for (const [value, form] of [
    ["Bearer", "bearer-without-token"],
    ["bearer secret-fixture", "bearer-other-case"],
    ["Bearer secret-fixture", "bearer"],
    ["Basic secret-fixture", "basic"],
    ["secret-fixture", "no-scheme"],
    ["Fixture secret-fixture", "other-scheme"],
  ]) {
    const headers = new Headers({ authorization: value });
    const evidence = refusalOccurrenceEvidence(
      describeHttpCaller(
        new NextRequest(`${coreEnv.NEXT_PUBLIC_APP_URL}/api/en-US/credits`, {
          headers,
        }),
      ),
      headers,
    );
    expect(evidence.authorizationForm).toBe(form);
    expect(JSON.stringify(evidence)).not.toContain("secret-fixture");
  }
});

it("retains document and renewal cookie states for ordinary same-origin API refusals", () => {
  for (const fetchSite of ["same-origin", "cross-site"]) {
    const request = new NextRequest(
      `${coreEnv.NEXT_PUBLIC_APP_URL}/api/en-US/subscription`,
      {
        headers: {
          "sec-fetch-site": fetchSite,
          cookie: `${CSRF_TOKEN_COOKIE_NAME}=fixture`,
          [DOCUMENT_LEAD_HEADER]: "cookie-set",
          [IDENTITY_RENEWED_HEADER]: "cookie-present",
          [LOST_IDENTITY_HEADER]: "cookies-blocked",
        },
      },
    );
    expect(
      refusalOccurrenceEvidence(describeHttpCaller(request)),
    ).toMatchObject({
      documentLeadState: fetchSite === "same-origin" ? "cookie-set" : null,
      renewalDocumentLeadState:
        fetchSite === "same-origin" ? "cookie-present" : null,
      identityRenewed: true,
      lostIdentity: fetchSite === "same-origin" ? "cookies-blocked" : null,
      csrfCookie: true,
      leadCookie: false,
      sessionCookie: false,
    });
  }
});

it("flags a Referer naming one of our redirect-only pages, never a real page", () => {
  const requestWith = (referer: string): NextRequest =>
    new NextRequest(coreEnv.NEXT_PUBLIC_APP_URL, { headers: { referer } });
  const app = coreEnv.NEXT_PUBLIC_APP_URL;
  // prod Wo8Z9MD1rt73AIiK 2026-12-20: /chat only 308s to the incognito thread.
  for (const referer of [`${app}/en-GLOBAL/chat`, `${app}/de-DE/login?x=1`]) {
    expect(
      describeHttpCaller(requestWith(referer)).requestContext
        ?.redirectOnlyReferer,
    ).toBe(true);
  }
  for (const referer of [
    `${app}/en-GLOBAL/threads/incognito/new`,
    `${app}/en-GLOBAL/user/signup`,
    `${app}/en-GLOBAL`,
    "https://elsewhere.example/en-GLOBAL/chat",
  ]) {
    expect(
      describeHttpCaller(requestWith(referer)).requestContext
        ?.redirectOnlyReferer,
    ).toBe(false);
  }
  const evidence = refusalOccurrenceEvidence(
    describeHttpCaller(requestWith(`${app}/en-GLOBAL/chat`)),
  );
  expect(evidence.redirectOnlyReferer).toBe(true);
  // Without headers the Accept-Language signal comes from the caller.
  expect(evidence.acceptLanguage).toBe(false);
  expect(evidence.clientHints).toBeNull();
});

it("counts scripts in foreign documents and unbranded clients that copy our page headers", () => {
  const describe = (headers: Record<string, string>): HttpCaller =>
    describeHttpCaller(
      new NextRequest(`${coreEnv.NEXT_PUBLIC_APP_URL}/api/en-US/credits`, {
        method: "POST",
        headers,
      }),
    );
  const chrome =
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36";
  const safari =
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.4 Safari/605.1.15";
  const foreignDocument = {
    "user-agent": chrome,
    origin: "null",
    "accept-language": "en-US",
    "sec-fetch-site": "cross-site",
    "sec-fetch-mode": "cors",
    "sec-fetch-dest": "empty",
  };
  const receipt = { "x-vibe-document-edge-request": crypto.randomUUID() };
  // Prod 2026-12-25 12:44-14:26, one address across 20 classes.
  expect(foreignScriptRejectionOutcome(describe(foreignDocument))).toBe(
    OperationalOutcome.FOREIGN_DOCUMENT_SCRIPT_REJECTED,
  );
  expect(
    foreignScriptRejectionOutcome(
      describe({ ...foreignDocument, authorization: "Bearer ####fixture" }),
    ),
  ).toBe(OperationalOutcome.FOREIGN_DOCUMENT_SCRIPT_REJECTED);
  // Prod pTA4b80ybQWpqeAH, T35GIHgeE6P5xPHh and GOMGe-YBaiJ-d0Qo.
  const copiedPage = {
    "user-agent": "Mozilla/5.0",
    origin: coreEnv.NEXT_PUBLIC_APP_URL,
    referer: `${coreEnv.NEXT_PUBLIC_APP_URL}/en-GLOBAL/story`,
    cookie: "lead_id=fixture",
  };
  const forgedSafari = {
    "user-agent": safari,
    origin: coreEnv.NEXT_PUBLIC_APP_URL,
    "accept-language": "en-US",
    "sec-fetch-site": "same-origin",
    "sec-fetch-mode": "cors",
    "sec-fetch-dest": "empty",
  };
  for (const headers of [
    copiedPage,
    {
      "user-agent": "custom-agent",
      "accept-language": "*",
      "sec-fetch-mode": "cors",
    },
    forgedSafari,
  ]) {
    expect(foreignScriptRejectionOutcome(describe(headers))).toBe(
      OperationalOutcome.BROWSER_IMPERSONATING_SCRIPT_REJECTED,
    );
  }
  const visible: Record<string, string>[] = [
    // The embed script names its host page, a customer sends an API key.
    { ...foreignDocument, origin: "https://example.net" },
    { ...foreignDocument, authorization: "Bearer sk-unb-fixture" },
    { ...foreignDocument, "sec-fetch-dest": "image" },
    // Our own page without a readable build id still sends the receipt.
    { ...forgedSafari, ...receipt },
    { ...copiedPage, ...receipt },
    // An unrecognized real browser sends Accept-Language.
    { ...copiedPage, "accept-language": "en-US" },
    { ...copiedPage, authorization: "Bearer fixture.session.token" },
    // Safari before 16.4 sends no fetch metadata.
    {
      "user-agent": safari,
      origin: coreEnv.NEXT_PUBLIC_APP_URL,
      "accept-language": "en-US",
      cookie: "lead_id=fixture",
    },
  ];
  for (const headers of visible) {
    expect(foreignScriptRejectionOutcome(describe(headers))).toBeNull();
  }
  // Our build header or a verified session may be a real person: never counted.
  for (const headers of [foreignDocument, copiedPage, forgedSafari]) {
    const caller = describe(headers);
    expect(
      foreignScriptRejectionOutcome({
        ...caller,
        reportedPageBuildId: "51c025510e38b5c565cfef971c87abf3a9bd2736",
      }),
    ).toBeNull();
    expect(
      foreignScriptRejectionOutcome({ ...caller, userId: crypto.randomUUID() }),
    ).toBeNull();
  }
});
