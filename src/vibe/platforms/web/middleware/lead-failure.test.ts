import { afterEach, expect, it, type Mock, mock, spyOn } from "bun:test";
import { DrizzleQueryError } from "drizzle-orm";
import { SignJWT } from "jose/jwt/sign";
import { NextRequest, type NextResponse } from "next-vibe/ui/lib/request";

import {
  AUTH_TOKEN_COOKIE_NAME,
  CSRF_TOKEN_COOKIE_NAME,
  CSRF_TOKEN_HEADER_NAME,
  LEAD_ID_COOKIE_NAME,
  VISITOR_PASS_COOKIE_NAME,
} from "@/env/constants";
import * as geo from "@/leads/geo/lookup";
import { CHROME_131_CRAWLER_UA } from "@/leads/growth/chrome-131-crawler";
import { proxy } from "@/proxy";

import { cortexDownloadUrl } from "../../../agent/cortex/_shared/document-download";
import { Methods } from "../../../core/definition/enums";
import { coreEnv } from "../../../core/env";
import { defaultLocale } from "../../../core/i18n/core/config";
import { validateCsrf } from "../../../core/route/csrf";
import { errorResponseSchema } from "../../../core/route/error-response.schema";
import { AuthRepository } from "../../../identity/auth/repository";
import * as leadDatabase from "../../../identity/lead/database-deadline";
import * as leadOps from "../../../identity/lead/middleware-ops";
import { signVisitorPass } from "../../../identity/lead/visitor-pass";
import { createLeadId } from "../../../identity/middleware/lead-id";
import { UserPermissionRole } from "../../../identity/roles/enum";
import {
  IDENTITY_RENEWED_HEADER,
  CHAT_SETTINGS_IDENTITY_MISSING_METRIC,
  DOCUMENT_LEAD_HEADER,
  GUEST_DOCUMENT_PROOF_HEADER,
  GUEST_DOCUMENT_PROOF_TIMING_METRIC,
  GUEST_LEAD_RECOVERED_TIMING_METRIC,
} from "../../../logger/document-lead-timing";
import { HTTP_CALLER_ADDRESS_HEADER } from "../../../logger/http-client-address";
import * as httpRefusal from "../../../logger/http-refusal";
import { OperationalOutcome } from "../../../logger/operational-outcomes";
import { OUTCOME_DIMENSION_KEY } from "../../../logger/outcome-dimension";
import { PAGE_BUILD_HEADER_NAME } from "../../../logger/page-build-header";
import * as serverLogger from "../../../logger/server";
import type { EndpointLogger } from "../../../logger/types";
import { Platform } from "../../platforms";
import {
  DOCUMENT_EDGE_REQUEST_HEADER,
  EDGE_LAST_LANE_HEADER,
  LEAD_CONGESTION_DELAY_MS,
} from "../../../realtime/core/proxy-timing";
import { serverSystemEnv } from "../env";
import { middleware } from "./index";
import {
  DEGRADED_PUBLIC_DOCUMENT_HEADER,
  forwardDegradedPublicDocument,
} from "./public-document";

const options = {
  defaultLocale,
  allowMixedLocales: true,
  supportedLocales: [defaultLocale],
};
const requestId = crypto.randomUUID();

function request(path: string, method = "GET", cookie = ""): NextRequest {
  return new NextRequest(new URL(path, "https://example.test"), {
    method,
    headers: {
      cookie,
      "x-request-id": requestId,
      [DEGRADED_PUBLIC_DOCUMENT_HEADER]: "1",
      // Browsers always send it on pages; without it a non-indexed locale
      // (/en-US/x) is the crawler case and redirects to its canonical locale.
      ...(path.startsWith("/api/")
        ? {}
        : { "accept-language": "en-US,en;q=0.9" }),
    },
  });
}

function apiRequestFromAddress(
  route: string,
  ip = "198.51.100.230",
): NextRequest {
  const incoming = request(`/api/${defaultLocale}/${route}`);
  incoming.headers.set("x-forwarded-for", ip);
  incoming.headers.set(HTTP_CALLER_ADDRESS_HEADER, `ha-edge:${ip}`);
  return incoming;
}

function captureErrors(): Mock<EndpointLogger["error"]> {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const report = mock(logger.error).mockImplementation(() => undefined);
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    error: report,
  });
  return report;
}

const proxyEnvDefaults = {
  HA_DB_ADMISSION: serverSystemEnv.HA_DB_ADMISSION,
  VIBE_DISABLE_PROXY: serverSystemEnv.VIBE_DISABLE_PROXY,
};

/** Prod reads the caller address the Bun proxy attests (HA edge), whatever the local .env says. */
function useProxyAttestedCallers(): void {
  serverSystemEnv.HA_DB_ADMISSION = true;
  serverSystemEnv.VIBE_DISABLE_PROXY = false;
}

afterEach(() => {
  mock.restore();
  Object.assign(serverSystemEnv, proxyEnvDefaults);
});

it("allows a public status read without creating a lead and keeps status writes protected", async () => {
  const path = `/api/${defaultLocale}/status`;
  const incoming = request(path);
  incoming.headers.delete("cookie");
  const forwarded = await middleware(incoming, options);
  expect(forwarded.headers.get("x-middleware-next")).toBe("1");
  expect(forwarded.cookies.has(LEAD_ID_COOKIE_NAME)).toBe(false);

  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const user = await AuthRepository.getAuthMinimalUser(
    [UserPermissionRole.PUBLIC],
    { platform: Platform.NEXT_API, locale: defaultLocale, request: incoming },
    logger,
  );
  expect(user).toMatchObject({ isPublic: true, leadId: "" });

  const write = request(`${path}/incidents`, "POST");
  write.headers.delete("cookie");
  expect((await middleware(write, options)).status).toBe(401);
});

it("forwards a signed session with a missing lead cookie for route authentication", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const signed = await AuthRepository.signJwt(
    {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.CUSTOMER],
    },
    logger,
    defaultLocale,
  );
  expect(signed.success).toBe(true);
  if (!signed.success) {
    return;
  }
  const path = `/api/${defaultLocale}/vibe/env/settings/generate-key`;
  const signedRequest = request(
    path,
    "GET",
    `${AUTH_TOKEN_COOKIE_NAME}=${signed.data}`,
  );
  const forwarded = await middleware(signedRequest, options);
  expect(forwarded.headers.get("x-middleware-next")).toBe("1");
  expect(forwarded.cookies.has(LEAD_ID_COOKIE_NAME)).toBe(false);

  const signatureStart = signed.data.lastIndexOf(".") + 1;
  const replacement = signed.data[signatureStart] === "a" ? "b" : "a";
  const forgedToken =
    signed.data.slice(0, signatureStart) +
    replacement +
    signed.data.slice(signatureStart + 1);
  const forged = request(
    path,
    "GET",
    `${AUTH_TOKEN_COOKIE_NAME}=${forgedToken}`,
  );
  expect((await middleware(forged, options)).status).toBe(401);
});

it("attributes leadless telemetry separately from direct API callers", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const warn = mock<EndpointLogger["warn"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    warn,
  });

  const telemetry = request(
    `/api/${defaultLocale}/analytics/web-vitals`,
    "POST",
  );
  telemetry.headers.set("sec-fetch-site", "same-origin");
  const documentEdgeRequestId = "00000000-0000-4000-8000-000000000003";
  telemetry.headers.set("x-vibe-document-edge-request", documentEdgeRequestId);
  telemetry.headers.set(DOCUMENT_LEAD_HEADER, "cookie-set");
  telemetry.headers.set("accept-language", "en-US");
  telemetry.headers.set("user-agent", "Googlebot");
  telemetry.headers.set("x-forwarded-for", "192.0.2.41");
  const secondTelemetry = request(
    `/api/${defaultLocale}/leads/tracking`,
    "POST",
  );
  secondTelemetry.headers.set("user-agent", "meta-externalagent");
  secondTelemetry.headers.set(DOCUMENT_LEAD_HEADER, "cookie-set");
  secondTelemetry.headers.set(
    "x-vibe-document-edge-request",
    documentEdgeRequestId,
  );
  secondTelemetry.headers.set("x-forwarded-for", "192.0.2.42");
  const probe = request(`/api/${defaultLocale}/credits`);
  probe.headers.set("user-agent", "Googlebot");
  probe.headers.set("x-forwarded-for", "192.0.2.41");
  expect((await middleware(telemetry, options)).status).toBe(401);
  expect((await middleware(secondTelemetry, options)).status).toBe(401);
  expect((await middleware(probe, options)).status).toBe(401);
  const firstGroup = warn.mock.calls[0]?.[1];
  const secondGroup = warn.mock.calls[1]?.[1];
  const probeGroup = warn.mock.calls[2]?.[1];
  if (
    !firstGroup ||
    typeof firstGroup !== "object" ||
    !("httpRefusalGroup" in firstGroup)
  ) {
    expect.unreachable("missing refusal group");
    return;
  }
  expect(secondGroup).toMatchObject({
    httpRefusalGroup: firstGroup.httpRefusalGroup,
  });
  expect(probeGroup).not.toMatchObject({
    httpRefusalGroup: firstGroup.httpRefusalGroup,
  });
  expect(warn.mock.calls).toEqual([
    [
      "API identity rejected in middleware",
      expect.objectContaining({
        httpCaller: expect.objectContaining({ ip: "192.0.2.41" }),
        refusalDetail: expect.objectContaining({
          identityRequestContext: "telemetry",
          reportedDocumentEdgeRequestId: documentEdgeRequestId,
          reportedDocumentLeadState: "cookie-set",
          acceptLanguagePresent: true,
          requestSignals: {
            fetchSitePresent: true,
            fetchModePresent: false,
            fetchDestinationPresent: false,
            pageBuildPresent: false,
            documentReceiptPresent: true,
            applicationCookiesPresent: false,
            identifiedHttpTool: false,
          },
        }),
      }),
    ],
    [
      "API identity rejected in middleware",
      expect.objectContaining({
        httpCaller: expect.objectContaining({ ip: "192.0.2.42" }),
        refusalDetail: expect.objectContaining({
          identityRequestContext: "telemetry",
          reportedDocumentEdgeRequestId: null,
          reportedDocumentLeadState: null,
        }),
      }),
    ],
    [
      "API identity rejected in middleware",
      expect.objectContaining({
        refusalDetail: expect.objectContaining({
          identityRequestContext: "single-segment-api-without-fetch-metadata",
        }),
      }),
    ],
  ]);
});

it("distinguishes a Cortex download from a bare read without recording the file path", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const warn = mock<EndpointLogger["warn"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    warn,
  });
  const route = `/api/${defaultLocale}/vibe/agent/cortex/read`;
  const file = "/documents/private-fixture.md";
  const download = new URL(
    cortexDownloadUrl("https://example.test", defaultLocale, file),
  );

  for (const incoming of [request(route), request(route + download.search)]) {
    incoming.headers.delete("cookie");
    const response = await middleware(incoming, options);
    expect(response.status).toBe(401);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
  }

  expect(warn.mock.calls).toEqual([
    [
      "API identity rejected in middleware",
      expect.objectContaining({
        path: route,
        refusalDetail: expect.objectContaining({
          cortexRead: {
            pathParameterPresent: false,
            downloadRequested: false,
            userActivatedNavigation: false,
          },
        }),
      }),
    ],
    [
      "API identity rejected in middleware",
      expect.objectContaining({
        path: route,
        refusalDetail: expect.objectContaining({
          cortexRead: {
            pathParameterPresent: true,
            downloadRequested: true,
            userActivatedNavigation: false,
          },
        }),
      }),
    ],
  ]);
  expect(JSON.stringify(warn.mock.calls)).not.toContain("private-fixture.md");
});

it("reports missing and malformed API lead cookies without logging credentials", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const warn = mock<EndpointLogger["warn"]>();
  const error = mock<EndpointLogger["error"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    warn,
    error,
  });
  const path = `/api/${defaultLocale}/credits`;
  const missingRequest = request(path);
  missingRequest.headers.delete("cookie");
  missingRequest.headers.set("sec-fetch-site", "cross-site");
  missingRequest.headers.set("sec-fetch-mode", "cors");
  missingRequest.headers.set("origin", "https://other.example.test");
  missingRequest.headers.set("user-agent", "Googlebot");
  missingRequest.headers.set("sec-fetch-dest", "document");
  missingRequest.headers.set("accept", "text/html");
  const missing = await middleware(missingRequest, options);
  const malformedRequest = request(
    path,
    "GET",
    `${LEAD_ID_COOKIE_NAME}=malformed-cookie; ${AUTH_TOKEN_COOKIE_NAME}=session-cookie; ${CSRF_TOKEN_COOKIE_NAME}=csrf-cookie`,
  );
  malformedRequest.headers.set(CSRF_TOKEN_HEADER_NAME, "csrf-header");
  malformedRequest.headers.set("sec-fetch-site", "unrecognized-site");
  malformedRequest.headers.set("sec-fetch-mode", "unrecognized-mode");
  malformedRequest.headers.set("sec-fetch-dest", "private-unrecognized-value");
  malformedRequest.headers.set("accept", "application/json, */*;q=0.1");
  malformedRequest.headers.set("authorization", "Basic private-credential");
  malformedRequest.headers.set("x-vibe-page-build", "saved-app-build");
  malformedRequest.headers.set(
    "referer",
    new URL(
      `/${defaultLocale}/threads/private/fixture-thread?ref=private`,
      coreEnv.NEXT_PUBLIC_APP_URL,
    ).href,
  );
  const malformed = await middleware(malformedRequest, options);
  expect([missing.status, malformed.status]).toEqual([401, 401]);
  for (const response of [missing, malformed]) {
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    const body = await response.json();
    expect(body).toMatchObject({ error: "invalid_identity" });
    expect(errorResponseSchema.parse(body)).toMatchObject({
      success: false,
      errorType: { errorCode: 401, errorKey: "errorTypes.auth_error" },
    });
  }
  expect(missing.headers.get("x-request-id")).toBe(requestId);
  expect(malformed.headers.get("x-request-id")).toBe(requestId);
  expect(missing.headers.get("access-control-allow-origin")).toBe(
    "https://other.example.test",
  );
  // The second one carries our page build header: an error, not a warning.
  expect(warn.mock.calls.length).toBe(1);
  expect([...warn.mock.calls, ...error.mock.calls]).toEqual([
    [
      "API identity rejected in middleware",
      expect.objectContaining({
        requestId,
        path,
        method: "GET",
        reason: "missing",
        cookieHeaderPresent: false,
        sessionCookiePresent: false,
        csrfCookiePresent: false,
        csrfHeaderPresent: false,
        fetchSite: "cross-site",
        fetchMode: "cors",
        originMatchesPublicApp: false,
        refererMatchesPublicApp: null,
        browserAutomation: "other-crawler",
        refusalDetail: {
          ownClientRefused: false,
          identityRenewed: false,
          renewalDocumentLeadState: null,
          userAgentShell: "browser",
          client: "bot",
          userAgentProduct: "Googlebot",
          fetchDestination: "document",
          acceptsJson: false,
          acceptsHtml: true,
          requestIdPresent: true,
          reportedPageBuildId: null,
          originHeaderPresent: true,
          refererHeaderPresent: false,
          authorizationPresent: false,
          leadCookiePresent: false,
          refererPage: null,
          refererHost: null,
          userAgentExcerpt: null,
          identityRequestContext: "other-api",
          telemetryEndpoint: null,
          requestSignals: {
            fetchSitePresent: true,
            fetchModePresent: true,
            fetchDestinationPresent: true,
            pageBuildPresent: false,
            documentReceiptPresent: false,
            applicationCookiesPresent: false,
            identifiedHttpTool: false,
          },
          reportedDocumentEdgeRequestId: null,
          browserClientHintsPresent: false,
          acceptLanguagePresent: false,
          prefetchRequested: false,
          refererPublicDocument: null,
          routeSegmentCount: 1,
        },
      }),
    ],
    [
      "API identity rejected in middleware",
      expect.objectContaining({
        requestId,
        path,
        method: "GET",
        reason: "malformed",
        cookieHeaderPresent: true,
        sessionCookiePresent: true,
        csrfCookiePresent: true,
        csrfHeaderPresent: true,
        fetchSite: null,
        fetchMode: null,
        originMatchesPublicApp: null,
        refererMatchesPublicApp: true,
        browserAutomation: null,
        refusalDetail: {
          ownClientRefused: true,
          identityRenewed: false,
          renewalDocumentLeadState: null,
          userAgentShell: expect.any(String),
          client: "none",
          userAgentProduct: "none",
          fetchDestination: "other",
          acceptsJson: true,
          acceptsHtml: false,
          requestIdPresent: true,
          reportedPageBuildId: "saved-app-build",
          originHeaderPresent: false,
          refererHeaderPresent: true,
          authorizationPresent: true,
          leadCookiePresent: true,
          refererPage: "threads",
          refererHost: null,
          userAgentExcerpt: null,
          identityRequestContext: "other-api",
          telemetryEndpoint: null,
          requestSignals: {
            fetchSitePresent: true,
            fetchModePresent: true,
            fetchDestinationPresent: true,
            pageBuildPresent: true,
            documentReceiptPresent: false,
            applicationCookiesPresent: true,
            identifiedHttpTool: false,
          },
          reportedDocumentEdgeRequestId: null,
          browserClientHintsPresent: false,
          acceptLanguagePresent: false,
          prefetchRequested: false,
          refererPublicDocument: false,
          routeSegmentCount: 1,
        },
      }),
    ],
  ]);
});

it("gives an attested credentialless credits probe an identity bootstrap path", async () => {
  useProxyAttestedCallers();
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const info = mock<EndpointLogger["info"]>();
  const warn = mock<EndpointLogger["warn"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    info,
    warn,
  });
  const direct = apiRequestFromAddress("credits", "198.51.100.232");
  direct.headers.delete("cookie");
  direct.headers.set("origin", coreEnv.NEXT_PUBLIC_APP_URL);
  const withoutOrigin = new NextRequest(direct);
  withoutOrigin.headers.delete("origin");
  withoutOrigin.headers.set("user-agent", CHROME_131_CRAWLER_UA);
  for (const probe of [direct, withoutOrigin]) {
    const handled = await middleware(probe, options);
    expect(handled.status).toBe(401);
    expect(handled.headers.get("x-request-id")).toBe(requestId);
    expect(handled.headers.get("cache-control")).toBe("private, no-store");
    const body = await handled.json();
    expect(errorResponseSchema.parse(body)).toMatchObject({
      success: false,
      errorType: { errorCode: 401 },
    });
    expect(body).toMatchObject({
      error: "invalid_identity",
      reason: "missing_credentials",
      recoveryPath: `/${defaultLocale}/`,
    });
  }
  expect(info.mock.calls).toEqual([
    [
      OperationalOutcome.CREDENTIALLESS_CREDITS_READ,
      expect.objectContaining({ requestId }),
    ],
    [
      OperationalOutcome.CREDENTIALLESS_CREDITS_READ,
      expect.objectContaining({ requestId }),
    ],
  ]);
  expect(warn).not.toHaveBeenCalled();

  const browser = new NextRequest(direct);
  browser.headers.set("sec-fetch-site", "same-origin");
  const untrusted = new NextRequest(direct);
  untrusted.headers.delete(HTTP_CALLER_ADDRESS_HEADER);
  const crossOrigin = new NextRequest(direct);
  crossOrigin.headers.set("origin", "https://other.example.test");
  const opaqueOrigin = new NextRequest(direct);
  opaqueOrigin.headers.set("origin", "null");
  const otherRoute = apiRequestFromAddress("credits/history", "198.51.100.232");
  otherRoute.headers.delete("cookie");
  otherRoute.headers.set("origin", coreEnv.NEXT_PUBLIC_APP_URL);
  for (const other of [
    browser,
    untrusted,
    crossOrigin,
    opaqueOrigin,
    otherRoute,
  ]) {
    const response = await middleware(other, options);
    expect(response.status).toBe(401);
    expect(await response.json()).not.toHaveProperty("recoveryPath");
  }
  expect(warn).toHaveBeenCalledTimes(5);
});

it("returns a counted not-found response for observed unregistered probe targets", async () => {
  useProxyAttestedCallers();
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const info = mock<EndpointLogger["info"]>();
  const warn = mock<EndpointLogger["warn"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    info,
    warn,
  });
  const address = "198.51.100.235";
  // "status" became a real route (support status page, 2026-12-11).
  const missingRoutes = [
    "graphql",
    "pricing",
    "notice",
    "credits/packages",
    "vibe/agent/credits/history",
  ];
  for (const route of missingRoutes) {
    const incoming = apiRequestFromAddress(route, address);
    incoming.headers.delete("cookie");
    incoming.headers.set("origin", coreEnv.NEXT_PUBLIC_APP_URL);
    const response = await middleware(incoming, options);
    expect(response.status).toBe(404);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(response.headers.get("x-request-id")).toBe(requestId);
    expect(response.headers.get("access-control-allow-origin")).toBe(
      coreEnv.NEXT_PUBLIC_APP_URL,
    );
    expect(response.headers.has("set-cookie")).toBe(false);
    expect(errorResponseSchema.parse(await response.json())).toMatchObject({
      success: false,
      errorType: { errorCode: 404, errorKey: "errorTypes.not_found" },
    });

    const head = new NextRequest(incoming, { method: "HEAD" });
    const headResponse = await middleware(head, options);
    expect(headResponse.status).toBe(404);
    expect(await headResponse.text()).toBe("");
    expect(info).toHaveBeenCalledWith(
      route === "vibe/agent/credits/history"
        ? OperationalOutcome.UNREGISTERED_CREDITS_HISTORY_READ
        : OperationalOutcome.UNREGISTERED_PROBE_READ,
      expect.objectContaining({
        route,
        requestId,
        method: "HEAD",
        refusalGuardEvidence: expect.objectContaining({ repeatedRoute: true }),
      }),
    );
  }
  expect(info).toHaveBeenCalledTimes(missingRoutes.length * 2);
  expect(warn).not.toHaveBeenCalled();

  const write = request(`/api/${defaultLocale}/credits/packages`, "POST");
  const registered = apiRequestFromAddress("credits/history", address);
  expect((await middleware(write, options)).status).toBe(401);
  expect((await middleware(registered, options)).status).toBe(401);
  expect(warn).toHaveBeenCalledTimes(2);
});

it("answers credentialless scans of routes that do not exist with 404 or 405 instead of an identity refusal", async () => {
  useProxyAttestedCallers();
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const info = mock<EndpointLogger["info"]>();
  const warn = mock<EndpointLogger["warn"]>();
  const error = mock<EndpointLogger["error"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    info,
    warn,
    error,
  });
  const address = "198.51.100.241";
  // Prod 2026-12-07 15:45 scanner shape: bare UA, no cookie, no fetch metadata.
  const scan = (route: string, method = "GET"): NextRequest => {
    const incoming = new NextRequest(apiRequestFromAddress(route, address), {
      method,
    });
    incoming.headers.delete("cookie");
    incoming.headers.set("user-agent", "Mozilla/5.0");
    return incoming;
  };

  const unknownPath = await middleware(scan(""), options);
  expect(unknownPath.status).toBe(404);
  expect(errorResponseSchema.parse(await unknownPath.json())).toMatchObject({
    success: false,
    errorType: { errorCode: 404, errorKey: "errorTypes.not_found" },
  });
  for (const route of ["graphql", "translate"]) {
    const response = await middleware(scan(route), options);
    expect(response.status).toBe(404);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(response.headers.get("x-request-id")).toBe(requestId);
    expect(response.headers.has("set-cookie")).toBe(false);
  }
  const unknownWrite = await middleware(scan("graphql", "POST"), options);
  expect(unknownWrite.status).toBe(404);

  // contact exists, but only as POST.
  const wrongMethod = await middleware(scan("contact"), options);
  expect(wrongMethod.status).toBe(405);
  expect(wrongMethod.headers.get("allow")).toBe("OPTIONS, POST");
  expect(await wrongMethod.text()).toBe("");

  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.UNREGISTERED_PROBE_READ,
    expect.objectContaining({ route: "graphql", method: "GET", requestId }),
  );
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.UNSUPPORTED_METHOD_PROBE,
    expect.objectContaining({ route: "contact", method: "GET", requestId }),
  );
  expect(warn).not.toHaveBeenCalled();

  // A registered route keeps the identity refusal; a user agent that names
  // no browser is counted like an HTTP library.
  const registered = await middleware(scan("credits/history"), options);
  expect(registered.status).toBe(401);
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.CREDENTIALLESS_SCRIPT_READ,
    expect.objectContaining({ route: "credits/history", requestId }),
  );
  expect(warn).not.toHaveBeenCalled();
  // Our own page calling a missing route is our bug: an error row.
  const firstParty = scan("graphql");
  firstParty.headers.set(PAGE_BUILD_HEADER_NAME, "rendered-page-build");
  expect((await middleware(firstParty, options)).status).toBe(401);
  expect(error).toHaveBeenCalledTimes(1);

  const wrongPageMethod = scan("vibe/agent/ai-stream/stream");
  wrongPageMethod.headers.set(PAGE_BUILD_HEADER_NAME, "rendered-page-build");
  wrongPageMethod.headers.set("origin", coreEnv.NEXT_PUBLIC_APP_URL);
  wrongPageMethod.headers.set(
    "referer",
    `${coreEnv.NEXT_PUBLIC_APP_URL}/en-US/threads`,
  );
  wrongPageMethod.headers.set("cookie", "theme=dark");
  const wrongPageResponse = await middleware(wrongPageMethod, options);
  expect(wrongPageResponse.status).toBe(405);
  expect(wrongPageResponse.headers.get("allow")).toBe("OPTIONS, POST");
  expect(wrongPageResponse.headers.has("set-cookie")).toBe(false);
  expect(warn).toHaveBeenCalledWith(
    "App request used an unsupported API method",
    expect.objectContaining({
      route: "vibe/agent/ai-stream/stream",
      method: "GET",
      allowedMethods: ["OPTIONS", "POST"],
    }),
  );

  // Prod 2026-12-14 uY7z3JUZO2vRi-a2: an unauthenticated crawler probing a
  // missing API route (/api/en-GLOBAL/vibe/session) while carrying a
  // non-identity cookie (e.g. theme/locale) and no page build header gets 404.
  const crawlerWithNonIdentityCookie = scan("vibe/session");
  crawlerWithNonIdentityCookie.headers.set(
    "user-agent",
    "Mozilla/5.0 (compatible; ExampleCrawler/1.0)",
  );
  crawlerWithNonIdentityCookie.headers.set("cookie", "theme=dark");
  crawlerWithNonIdentityCookie.headers.set(
    "referer",
    `${coreEnv.NEXT_PUBLIC_APP_URL}/${defaultLocale}/threads`,
  );
  crawlerWithNonIdentityCookie.headers.set("sec-fetch-site", "same-origin");
  crawlerWithNonIdentityCookie.headers.set("sec-fetch-mode", "cors");
  expect((await middleware(crawlerWithNonIdentityCookie, options)).status).toBe(
    404,
  );
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.UNREGISTERED_PROBE_READ,
    expect.objectContaining({ route: "vibe/session", method: "GET" }),
  );
  expect(warn).toHaveBeenCalledTimes(1);
});

it("counts a scanner posing as Chrome and its rate limit, and warns when the block hits our page", async () => {
  useProxyAttestedCallers();
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const info = mock<EndpointLogger["info"]>();
  const warn = mock<EndpointLogger["warn"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    info,
    warn,
  });
  const address = "198.51.100.243";
  // Prod j2vjoA_KH5zLqFn9 / wJXo9HkmFS4TMe6X: Chrome user agent, no cookie,
  // no fetch metadata, no page build header.
  const scan = (route: string): NextRequest => {
    const incoming = apiRequestFromAddress(route, address);
    incoming.headers.delete("cookie");
    incoming.headers.set(
      "user-agent",
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36",
    );
    return incoming;
  };
  expect(
    (await middleware(scan("vibe/agent/chat/public-feed"), options)).status,
  ).toBe(401);
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.CREDENTIALLESS_SCRIPT_READ,
    expect.objectContaining({ route: "vibe/agent/chat/public-feed" }),
  );
  for (let i = 0; i < 16; i++) {
    await middleware(scan(`probe-${String(i)}`), options);
  }
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.SCRIPT_REFUSAL_RATE_LIMITED,
    expect.objectContaining({ distinctRouteThreshold: 16 }),
  );
  expect(warn).not.toHaveBeenCalled();
  expect((await middleware(scan("credits"), options)).status).toBe(429);
  expect(warn).not.toHaveBeenCalled();
  // A user's page behind the same address gets the 429 too: keep it visible.
  const page = apiRequestFromAddress("credits", address);
  page.headers.set(PAGE_BUILD_HEADER_NAME, "rendered-page-build");
  expect((await middleware(page, options)).status).toBe(429);
  expect(warn).toHaveBeenCalledWith(
    "Refusal guard blocked a request from our own page",
    expect.objectContaining({
      refusalDetail: expect.objectContaining({ route: "credits" }),
    }),
  );
});

it("keeps the rate-limit warning when a browser shared the refused address", async () => {
  useProxyAttestedCallers();
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const warn = mock<EndpointLogger["warn"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    warn,
  });
  const address = "198.51.100.244";
  const browserRead = apiRequestFromAddress("credits/history", address);
  browserRead.headers.set("sec-fetch-site", "same-origin");
  browserRead.headers.set("sec-fetch-mode", "cors");
  browserRead.headers.set("sec-fetch-dest", "empty");
  browserRead.headers.set(
    "user-agent",
    "Mozilla/5.0 Chrome/142.0.0.0 Safari/537.36",
  );
  await middleware(browserRead, options);
  for (let i = 0; i < 16; i++) {
    const incoming = apiRequestFromAddress(`probe-${String(i)}`, address);
    incoming.headers.delete("cookie");
    incoming.headers.set("user-agent", "Mozilla/5.0");
    await middleware(incoming, options);
  }
  expect(warn).toHaveBeenCalledWith(
    "API caller temporarily rate limited after repeated refusals",
    expect.objectContaining({
      refusalDetail: expect.objectContaining({ browserRefusals: 1 }),
    }),
  );
});

it("allows newsletter confirm and unsubscribe POSTs without a lead cookie", async () => {
  for (const endpoint of ["newsletter/confirm", "newsletter/unsubscribe"]) {
    const req = new NextRequest(
      `http://localhost:3000/api/${defaultLocale}/${endpoint}`,
      {
        method: "POST",
        headers: {
          "sec-fetch-site": "same-origin",
          "sec-fetch-mode": "cors",
          "sec-fetch-dest": "empty",
        },
      },
    );
    const res = await middleware(req, options);
    expect(res.status).toBe(200);
  }
});

it("returns not found when a browser navigates to the unregistered thread files list", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const info = mock<EndpointLogger["info"]>();
  const warn = mock<EndpointLogger["warn"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    info,
    warn,
  });
  const threadId = crypto.randomUUID();
  const address = "198.51.100.238";
  const list = apiRequestFromAddress(
    `vibe/agent/chat/threads/${threadId}/files`,
    address,
  );
  list.headers.delete("cookie");
  list.headers.set("sec-fetch-site", "same-site");
  list.headers.set("sec-fetch-mode", "navigate");
  list.headers.set("sec-fetch-dest", "document");
  list.headers.set("accept", "text/html");
  const response = await middleware(list, options);
  expect(response.status).toBe(404);
  expect(response.headers.get("cache-control")).toBe("private, no-store");
  expect(response.headers.get("x-request-id")).toBe(requestId);
  expect(response.headers.has("location")).toBe(false);
  expect(errorResponseSchema.parse(await response.json())).toMatchObject({
    success: false,
    errorType: { errorCode: 404, errorKey: "errorTypes.not_found" },
  });
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.UNREGISTERED_THREAD_FILES_LIST,
    expect.objectContaining({ requestId, method: "GET" }),
  );
  expect(JSON.stringify(info.mock.calls)).not.toContain(threadId);
  expect(warn).not.toHaveBeenCalled();

  const file = apiRequestFromAddress(
    `vibe/agent/chat/threads/files/${threadId}/fixture.png`,
    address,
  );
  file.headers.delete("cookie");
  expect((await middleware(file, options)).status).toBe(401);
  expect(warn).toHaveBeenCalledTimes(1);
});

it("sends an anonymous attachment link navigation to sign-in with a safe return path", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const info = mock<EndpointLogger["info"]>();
  const warn = mock<EndpointLogger["warn"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    info,
    warn,
  });
  const path = `/api/${defaultLocale}/vibe/agent/chat/threads/files/${crypto.randomUUID()}/${crypto.randomUUID()}.webp`;
  const incoming = request(`${path}?download=Sample%20Name.webp&token=omitted`);
  incoming.headers.set("sec-fetch-mode", "navigate");
  incoming.headers.set("sec-fetch-dest", "document");
  incoming.headers.set("sec-fetch-user", "?1");
  const response = await middleware(incoming, options);
  const location = new URL(
    response.headers.get("location") ?? "",
    incoming.url,
  );
  expect(response.status).toBe(307);
  expect(response.headers.get("cache-control")).toBe("private, no-store");
  expect(response.headers.get("referrer-policy")).toBe("no-referrer");
  expect(response.headers.get("x-request-id")).toBe(requestId);
  expect(location.pathname).toBe(`/${defaultLocale}/user/login`);
  expect(location.searchParams.get("callbackUrl")).toBe(
    `${path}?download=sample-name.webp`,
  );
  expect(info).toHaveBeenCalledWith(
    "Attachment document redirected to sign in",
    { requestId },
  );
  expect(warn).not.toHaveBeenCalled();

  const direct = new NextRequest(incoming);
  direct.headers.delete("cookie");
  direct.headers.delete("sec-fetch-user");
  direct.headers.set("sec-fetch-site", "none");
  direct.headers.set("accept", "text/html,application/xhtml+xml,*/*;q=0.8");
  const directResponse = await middleware(direct, options);
  expect(directResponse.status).toBe(307);
  expect(directResponse.headers.get("location")).toBe(location.toString());

  const image = request(path);
  image.headers.set("sec-fetch-mode", "no-cors");
  image.headers.set("sec-fetch-dest", "image");
  const range = new NextRequest(incoming);
  range.headers.set("range", "bytes=0-31");
  const withoutActivation = new NextRequest(incoming);
  withoutActivation.headers.delete("sec-fetch-user");
  const json = new NextRequest(direct);
  json.headers.set("accept", "application/json");
  const frame = new NextRequest(direct);
  frame.headers.set("sec-fetch-dest", "iframe");
  const withReferer = new NextRequest(direct);
  withReferer.headers.set("referer", "https://example.net/");
  for (const other of [
    image,
    range,
    withoutActivation,
    json,
    frame,
    withReferer,
    request(path, "HEAD"),
  ]) {
    const refused = await middleware(other, options);
    expect(refused.status).toBe(401);
    expect(refused.headers.has("location")).toBe(false);
  }
  expect(warn).toHaveBeenCalledTimes(7);
  expect(warn).toHaveBeenCalledWith(
    "API identity rejected in middleware",
    expect.objectContaining({
      refusalDetail: expect.objectContaining({
        attachmentReferenceParsed: true,
        attachmentExtension: ".webp",
        fetchUserHeaderPresent: false,
        userActivatedNavigation: false,
      }),
    }),
  );
});

it("handles attested Google user-triggered fetchers on private thread attachments across extensions", async () => {
  useProxyAttestedCallers();
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const info = mock<EndpointLogger["info"]>();
  const warn = mock<EndpointLogger["warn"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    info,
    warn,
  });

  for (const [ip, ext] of [
    ["66.102.8.2", "webp"],
    ["66.102.8.4", "png"],
    ["142.250.32.2", "jpg"],
    ["2001:4860:4801:4004::1", "mp4"],
  ] as const) {
    const path = `/api/${defaultLocale}/vibe/agent/chat/threads/files/${crypto.randomUUID()}/${crypto.randomUUID()}.${ext}`;
    const incoming = new NextRequest(new URL(path, "https://example.test"), {
      method: "GET",
      headers: {
        "x-request-id": requestId,
        "x-forwarded-for": ip,
        [HTTP_CALLER_ADDRESS_HEADER]: `ha-edge:${ip}`,
        "user-agent":
          "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
        accept: "text/html,application/xhtml+xml,*/*;q=0.8",
      },
    });
    const response = await middleware(incoming, options);
    expect(response.status).toBe(401);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(response.headers.get("x-request-id")).toBe(requestId);
    const body = await response.json();
    expect(body).toMatchObject({
      success: false,
      error: "invalid_identity",
    });
  }
  expect(info).toHaveBeenCalledTimes(4);
  expect(info).toHaveBeenCalledWith(
    "External fetcher thread attachment read refused",
    expect.objectContaining({
      requestId,
      method: "GET",
      attachmentTargetTag: expect.stringMatching(/^[A-Za-z0-9_-]{12}$/),
    }),
  );
  expect(warn).not.toHaveBeenCalled();

  // Signed-out human clicking a .png attachment link now gets the login redirect.
  const pngNav = new NextRequest(
    new URL(
      `/api/${defaultLocale}/vibe/agent/chat/threads/files/${crypto.randomUUID()}/${crypto.randomUUID()}.png`,
      "https://example.test",
    ),
    {
      headers: {
        "x-request-id": requestId,
        "sec-fetch-mode": "navigate",
        "sec-fetch-dest": "document",
        "sec-fetch-user": "?1",
      },
    },
  );
  expect((await middleware(pngNav, options)).status).toBe(307);

  // A link followed from another app arrives cross-site without activation.
  const crossSiteNav = new NextRequest(
    new URL(
      `/api/${defaultLocale}/vibe/agent/chat/threads/files/${crypto.randomUUID()}/${crypto.randomUUID()}.webp`,
      "https://example.test",
    ),
    {
      headers: {
        "x-request-id": requestId,
        accept: "text/html,application/xhtml+xml",
        "sec-fetch-mode": "navigate",
        "sec-fetch-dest": "document",
        "sec-fetch-site": "cross-site",
      },
    },
  );
  expect((await middleware(crossSiteNav, options)).status).toBe(307);

  // Non-Google IP, unattested Google IP, or Google IP with referer still warn.
  const privatePath = `/api/${defaultLocale}/vibe/agent/chat/threads/files/${crypto.randomUUID()}/${crypto.randomUUID()}.png`;
  const nonGoogle = new NextRequest(
    new URL(privatePath, "https://example.test"),
    {
      headers: {
        "x-request-id": requestId,
        "x-forwarded-for": "198.51.100.12",
        [HTTP_CALLER_ADDRESS_HEADER]: "ha-edge:198.51.100.12",
      },
    },
  );
  const unattested = new NextRequest(
    new URL(privatePath, "https://example.test"),
    {
      headers: {
        "x-request-id": requestId,
        "x-forwarded-for": "66.102.8.2",
      },
    },
  );
  const withReferer = new NextRequest(
    new URL(privatePath, "https://example.test"),
    {
      headers: {
        "x-request-id": requestId,
        "x-forwarded-for": "66.102.8.2",
        [HTTP_CALLER_ADDRESS_HEADER]: "ha-edge:66.102.8.2",
        referer: "https://example.test/en-GLOBAL/threads",
      },
    },
  );
  for (const incoming of [nonGoogle, unattested, withReferer]) {
    expect((await middleware(incoming, options)).status).toBe(401);
  }
  expect(warn).toHaveBeenCalledTimes(3);
});

it("redirects user-activated anonymous Cortex download navigations to sign-in", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const info = mock<EndpointLogger["info"]>();
  const warn = mock<EndpointLogger["warn"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    info,
    warn,
  });

  const downloadPath = `${cortexDownloadUrl("", defaultLocale, "/notes/report.md")}&extra=omitted`;
  const incoming = request(downloadPath);
  incoming.headers.set("sec-fetch-mode", "navigate");
  incoming.headers.set("sec-fetch-dest", "document");
  incoming.headers.set("sec-fetch-user", "?1");
  const response = await middleware(incoming, options);
  const location = new URL(
    response.headers.get("location") ?? "",
    incoming.url,
  );
  expect(response.status).toBe(307);
  expect(response.headers.get("cache-control")).toBe("private, no-store");
  expect(response.headers.get("referrer-policy")).toBe("no-referrer");
  expect(response.headers.get("x-request-id")).toBe(requestId);
  expect(location.pathname).toBe(`/${defaultLocale}/user/login`);
  expect(location.searchParams.get("callbackUrl")).toBe(
    cortexDownloadUrl("", defaultLocale, "/notes/report.md"),
  );
  expect(info).toHaveBeenCalledWith("Cortex download redirected to sign in", {
    requestId,
  });
  expect(warn).not.toHaveBeenCalled();

  // Bare read, non-download navigation, or non-activated navigation still warn.
  const withoutDownload = request(
    `/api/${defaultLocale}/vibe/agent/cortex/read?path=%2Fnotes%2Freport.md`,
  );
  withoutDownload.headers.set("sec-fetch-mode", "navigate");
  withoutDownload.headers.set("sec-fetch-dest", "document");
  withoutDownload.headers.set("sec-fetch-user", "?1");
  const withoutActivation = new NextRequest(incoming);
  withoutActivation.headers.delete("sec-fetch-user");
  const bareRead = request(`/api/${defaultLocale}/vibe/agent/cortex/read`);
  for (const other of [withoutDownload, withoutActivation, bareRead]) {
    const refused = await middleware(other, options);
    expect(refused.status).toBe(401);
    expect(refused.headers.has("location")).toBe(false);
  }
  expect(warn).toHaveBeenCalledTimes(3);
});

it("throttles distinct API refusals at one address and still serves a second address", async () => {
  useProxyAttestedCallers();
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const warn = mock<EndpointLogger["warn"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    warn,
  });
  for (let i = 0; i < 20; i++) {
    expect(
      (await middleware(apiRequestFromAddress("repeated"), options)).status,
    ).toBe(401);
  }
  expect(warn.mock.calls[0]?.[1]).toMatchObject({
    refusalGuardEvidence: { priorDistinctRoutes: 0, repeatedRoute: false },
  });
  expect(warn.mock.calls[1]?.[1]).toMatchObject({
    refusalGuardEvidence: { priorDistinctRoutes: 1, repeatedRoute: true },
  });
  for (let i = 0; i < 15; i++) {
    expect(
      (
        await middleware(
          apiRequestFromAddress(`endpoint-${String(i)}`),
          options,
        )
      ).status,
    ).toBe(401);
  }
  const blocked = await middleware(apiRequestFromAddress("different"), options);
  expect(blocked.status).toBe(429);
  expect(Number(blocked.headers.get("retry-after"))).toBeGreaterThan(0);
  expect(blocked.headers.get("cache-control")).toBe("no-store");
  expect(blocked.headers.get("x-request-id")).toBe(requestId);
  const envelope = errorResponseSchema.safeParse(await blocked.json());
  expect(envelope.success && envelope.data.errorType.errorKey).toBe(
    "errorTypes.too_many_requests",
  );
  expect(
    (await middleware(apiRequestFromAddress("different"), options)).status,
  ).toBe(429);
  expect(
    (
      await middleware(
        apiRequestFromAddress("different", "198.51.100.231"),
        options,
      )
    ).status,
  ).toBe(401);
  expect(
    warn.mock.calls.filter(
      ([message]) =>
        message ===
        "API caller temporarily rate limited after repeated refusals",
    ),
  ).toHaveLength(1);
  expect(warn).toHaveBeenCalledWith(
    "API caller temporarily rate limited after repeated refusals",
    expect.objectContaining({ requestId, decisionScope: "local" }),
  );
});

it("identifies a leadless attachment retrieval without logging its file or range", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const warn = mock<EndpointLogger["warn"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    warn,
  });
  const download = request(
    `/api/${defaultLocale}/vibe/agent/chat/threads/files/example-token/example-file.webm?download=example-name.webm`,
  );
  download.headers.set("range", "bytes=123-456");
  download.headers.set("sec-fetch-dest", "video");
  download.headers.set("sec-fetch-user", "?1");
  download.headers.set("if-none-match", '"fixture-private-etag"');
  expect((await middleware(download, options)).status).toBe(401);
  expect(warn.mock.calls[0]?.[1]).toMatchObject({
    reason: "missing",
    path: `/api/${defaultLocale}/vibe/agent/chat/threads/files/:id/:id`,
    refusalDetail: {
      identityRequestContext: "thread-attachment",
      userAgentProduct: "none",
      fetchDestination: "video",
      rangeHeaderPresent: true,
      downloadRequested: true,
      userActivatedNavigation: true,
      attachmentTargetTag: expect.stringMatching(/^[A-Za-z0-9_-]{12}$/),
      conditionalAttachmentRequest: true,
      browserClientHintsPresent: false,
    },
  });
  const repeat = request(
    `/api/${defaultLocale}/vibe/agent/chat/threads/files/example-token/example-file.webm?download=other-name.webm`,
  );
  expect((await middleware(repeat, options)).status).toBe(401);
  expect(warn.mock.calls).toHaveLength(2);
  for (const [, detail] of warn.mock.calls) {
    expect(detail).toMatchObject({
      refusalDetail: { attachmentTargetTag: "qBYEGoEt-wFd" },
    });
  }
  const logged = JSON.stringify(warn.mock.calls);
  expect(logged).not.toContain("bytes=123-456");
  expect(logged).not.toContain("fixture-private-etag");
  expect(logged).not.toContain("other-name");
  expect(logged).not.toContain("example-file");
  expect(logged).not.toContain("example-token");
  expect(logged).not.toContain("example-name");
});

it("counts a link-preview bot opening a private thread file link instead of warning", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const warn = mock<EndpointLogger["warn"]>();
  const info = mock<EndpointLogger["info"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    warn,
    info,
  });
  // Prod j0n461orP0hAqWSU: Meta's link-preview fetcher navigating a thread
  // file link someone pasted elsewhere, no cookie at all.
  const preview = request(
    `/api/${defaultLocale}/vibe/agent/chat/threads/files/example-token/example-file.png`,
  );
  preview.headers.delete("cookie");
  preview.headers.set(
    "user-agent",
    "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
  );
  preview.headers.set("sec-fetch-mode", "navigate");
  preview.headers.set("sec-fetch-dest", "document");
  preview.headers.set("sec-fetch-site", "none");
  preview.headers.set("x-forwarded-for", "192.0.2.61");
  const refused = await middleware(preview, options);
  expect(refused.status).toBe(401);
  expect(refused.headers.get("cache-control")).toBe("private, no-store");
  expect(
    info.mock.calls.filter(
      ([message]) =>
        message === OperationalOutcome.EXTERNAL_FETCHER_ATTACHMENT_REFUSED,
    ),
  ).toEqual([
    [
      OperationalOutcome.EXTERNAL_FETCHER_ATTACHMENT_REFUSED,
      expect.objectContaining({ method: "GET", fetcher: "meta-crawler" }),
    ],
  ]);
  expect(
    warn.mock.calls.filter(
      ([message]) => message === "API identity rejected in middleware",
    ),
  ).toEqual([]);
  expect(JSON.stringify(info.mock.calls)).not.toContain("example-file");
});

it("counts cookie-less Android Dalvik attachment fetches instead of warning", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const warn = mock<EndpointLogger["warn"]>();
  const info = mock<EndpointLogger["info"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    warn,
    info,
  });
  const dalvik = request(
    `/api/${defaultLocale}/vibe/agent/chat/threads/files/example-token/example-file.mp4`,
  );
  dalvik.headers.delete("cookie");
  dalvik.headers.set(
    "user-agent",
    "Dalvik/2.1.0 (Linux; U; Android 14; Pixel 8 Build/UQ1A.240105.004)",
  );
  dalvik.headers.set("x-forwarded-for", "192.0.2.62");
  const refused = await middleware(dalvik, options);
  expect(refused.status).toBe(401);
  expect(refused.headers.get("cache-control")).toBe("private, no-store");
  expect(
    info.mock.calls.filter(
      ([message]) =>
        message === OperationalOutcome.EXTERNAL_FETCHER_ATTACHMENT_REFUSED,
    ),
  ).toEqual([
    [
      OperationalOutcome.EXTERNAL_FETCHER_ATTACHMENT_REFUSED,
      expect.objectContaining({ method: "GET", fetcher: "android-dalvik" }),
    ],
  ]);
  expect(
    warn.mock.calls.filter(
      ([message]) => message === "API identity rejected in middleware",
    ),
  ).toEqual([]);
});

it("counts cookie-less Google iOS app attachment fetches instead of warning", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const warn = mock<EndpointLogger["warn"]>();
  const info = mock<EndpointLogger["info"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    warn,
    info,
  });
  const googleMobile = request(
    `/api/${defaultLocale}/vibe/agent/chat/threads/files/example-token/example-file.webp`,
  );
  googleMobile.headers.delete("cookie");
  googleMobile.headers.set(
    "user-agent",
    "com.google.GoogleMobile/340.0.0 iPhone/18.1 hw/iPhone16_2",
  );
  googleMobile.headers.set("accept-language", "en-US,en;q=0.9");
  googleMobile.headers.set("x-forwarded-for", "192.0.2.72");
  const refused = await middleware(googleMobile, options);
  expect(refused.status).toBe(401);
  expect(refused.headers.get("cache-control")).toBe("private, no-store");
  expect(
    info.mock.calls.filter(
      ([message]) =>
        message === OperationalOutcome.EXTERNAL_FETCHER_ATTACHMENT_REFUSED,
    ),
  ).toEqual([
    [
      OperationalOutcome.EXTERNAL_FETCHER_ATTACHMENT_REFUSED,
      expect.objectContaining({ method: "GET", fetcher: "ios-google-app" }),
    ],
  ]);
  expect(
    warn.mock.calls.filter(
      ([message]) => message === "API identity rejected in middleware",
    ),
  ).toEqual([]);
});

it("lets a cookie-less player through to the file route with a signed link", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const warn = mock<EndpointLogger["warn"]>();
  const info = mock<EndpointLogger["info"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    warn,
    info,
  });
  const path = `/api/${defaultLocale}/vibe/agent/chat/threads/files/example-token/example-file.mp4`;
  const signed = request(
    `${path}?fileExpires=1766150000&fileSig=${"a".repeat(64)}`,
  );
  signed.headers.delete("cookie");
  signed.headers.set(
    "user-agent",
    "Dalvik/2.1.0 (Linux; U; Android 14; Pixel 8 Build/UQ1A.240105.004)",
  );
  signed.headers.set("range", "bytes=0-");
  const passed = await middleware(signed, options);
  expect(passed.status).toBe(200);
  expect(passed.headers.get("x-middleware-next")).toBe("1");
  expect(info.mock.calls).toEqual([]);
  expect(warn.mock.calls).toEqual([]);

  // A half or malformed signature is no credential: the usual refusal runs.
  const malformed = request(`${path}?fileExpires=soon&fileSig=abc`);
  malformed.headers.delete("cookie");
  malformed.headers.set(
    "user-agent",
    "Dalvik/2.1.0 (Linux; U; Android 14; Pixel 8 Build/UQ1A.240105.004)",
  );
  malformed.headers.set("x-forwarded-for", "192.0.2.63");
  expect((await middleware(malformed, options)).status).toBe(401);
});

it("counts cookie-less browser-internal attachment revalidations instead of warning", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const warn = mock<EndpointLogger["warn"]>();
  const info = mock<EndpointLogger["info"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    warn,
    info,
  });
  const internal = request(
    `/api/${defaultLocale}/vibe/agent/chat/threads/files/example-token/example-file.png`,
  );
  internal.headers.delete("cookie");
  internal.headers.set(
    "user-agent",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 OPR/116.0.0.0",
  );
  internal.headers.set("sec-fetch-site", "none");
  internal.headers.set("sec-fetch-mode", "no-cors");
  internal.headers.set("sec-fetch-dest", "empty");
  internal.headers.set("if-none-match", '"fixture-private-etag"');
  internal.headers.set("x-forwarded-for", "192.0.2.63");
  const refused = await middleware(internal, options);
  expect(refused.status).toBe(401);
  expect(refused.headers.get("cache-control")).toBe("private, no-store");
  expect(
    info.mock.calls.filter(
      ([message]) =>
        message === OperationalOutcome.EXTERNAL_FETCHER_ATTACHMENT_REFUSED,
    ),
  ).toEqual([
    [
      OperationalOutcome.EXTERNAL_FETCHER_ATTACHMENT_REFUSED,
      expect.objectContaining({ method: "GET", fetcher: "browser-internal" }),
    ],
  ]);
  expect(
    warn.mock.calls.filter(
      ([message]) => message === "API identity rejected in middleware",
    ),
  ).toEqual([]);

  // A person opening the link in a tab (navigate) keeps the warning.
  warn.mockClear();
  info.mockClear();
  const opened = request(
    `/api/${defaultLocale}/vibe/agent/chat/threads/files/example-token/example-file.png`,
  );
  opened.headers.delete("cookie");
  opened.headers.set("sec-fetch-site", "none");
  opened.headers.set("sec-fetch-mode", "navigate");
  opened.headers.set("sec-fetch-dest", "document");
  opened.headers.set("x-forwarded-for", "192.0.2.64");
  expect((await middleware(opened, options)).status).toBe(401);
  expect(
    info.mock.calls.filter(
      ([message]) =>
        message === OperationalOutcome.EXTERNAL_FETCHER_ATTACHMENT_REFUSED,
    ),
  ).toEqual([]);
});

it("keeps a document HEAD probe refused and preserves app-attributed failures", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const info = mock<EndpointLogger["info"]>();
  const error = mock<EndpointLogger["error"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    info,
    error,
  });
  const head = (ip: string): NextRequest => {
    const incoming = request(
      `/api/${defaultLocale}/vibe/agent/chat/threads/files/example-token/example-file.png`,
      "HEAD",
    );
    incoming.headers.delete("cookie");
    incoming.headers.set("sec-fetch-site", "none");
    incoming.headers.set("sec-fetch-mode", "navigate");
    incoming.headers.set("sec-fetch-dest", "document");
    incoming.headers.set("x-forwarded-for", ip);
    return incoming;
  };
  const external = await middleware(head("192.0.2.77"), options);
  expect(external.status).toBe(401);
  expect(external.headers.get("cache-control")).toBe("private, no-store");
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.EXTERNAL_FETCHER_ATTACHMENT_REFUSED,
    expect.objectContaining({ method: "HEAD", fetcher: "external-head-probe" }),
  );
  const app = head("192.0.2.78");
  app.headers.set(PAGE_BUILD_HEADER_NAME, "fixture-build");
  expect((await middleware(app, options)).status).toBe(401);
  expect(error).toHaveBeenCalledWith(
    "API identity rejected in middleware",
    expect.objectContaining({
      occurrenceEvidence: expect.objectContaining({
        attachmentMethod: "HEAD",
        attachmentLinkVia: null,
      }),
    }),
  );
});

it("names the in-app origin of a refused unsigned thread file link", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const warn = mock<EndpointLogger["warn"]>();
  const info = mock<EndpointLogger["info"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    warn,
    info,
  });
  const path = `/api/${defaultLocale}/vibe/agent/chat/threads/files/example-token/example-file.mp4`;
  // iOS's download/Quick Look fetcher: no cookies, no fetch metadata (prod
  // j0n461orP0hAqWSU 2026-12-19 23:31).
  const iosDownload = (url: string, ip: string): ReturnType<typeof request> => {
    const fetch = request(url);
    fetch.headers.delete("cookie");
    fetch.headers.set(
      "user-agent",
      "MobileSafari/8620.1.16.10.11 CFNetwork/3860.200.71 Darwin/25.1.0",
    );
    fetch.headers.set("accept-language", "en-GB,en;q=0.9");
    fetch.headers.set("x-forwarded-for", ip);
    return fetch;
  };
  const viaOf = (): (string | null | undefined)[] =>
    warn.mock.calls
      .filter(([message]) => message === "API identity rejected in middleware")
      .map(([, metadata]) => {
        const value =
          metadata && typeof metadata === "object" && !Array.isArray(metadata)
            ? Object.entries(metadata).find(
                ([key]) => key === "attachmentLinkVia",
              )?.[1]
            : undefined;
        return typeof value === "string" || value === null ? value : undefined;
      });

  for (const [via, ip] of [
    ["fallback", "192.0.2.64"],
    ["md", "192.0.2.65"],
    ["copy", "192.0.2.66"],
  ] as const) {
    expect(
      (await middleware(iosDownload(`${path}?via=${via}`, ip), options)).status,
    ).toBe(401);
  }
  expect(
    (await middleware(iosDownload(path, "192.0.2.67"), options)).status,
  ).toBe(401);
  expect(
    (
      await middleware(
        iosDownload(`${path}?via=elsewhere`, "192.0.2.68"),
        options,
      )
    ).status,
  ).toBe(401);
  expect(viaOf()).toEqual(["fallback", "md", "copy", null, "other"]);

  // The Dalvik refusal carries the marker too.
  const dalvik = request(`${path}?via=fallback`);
  dalvik.headers.delete("cookie");
  dalvik.headers.set(
    "user-agent",
    "Dalvik/2.1.0 (Linux; U; Android 14; Pixel 8 Build/UQ1A.240105.004)",
  );
  dalvik.headers.set("x-forwarded-for", "192.0.2.69");
  expect((await middleware(dalvik, options)).status).toBe(401);
  expect(
    info.mock.calls.filter(
      ([message]) =>
        message === OperationalOutcome.EXTERNAL_FETCHER_ATTACHMENT_REFUSED,
    ),
  ).toEqual([
    [
      OperationalOutcome.EXTERNAL_FETCHER_ATTACHMENT_REFUSED,
      expect.objectContaining({
        fetcher: "android-dalvik",
        attachmentLinkVia: "fallback",
      }),
    ],
  ]);
});

it("limits public fallback to anonymous read-only documents and keeps real DB errors visible", async () => {
  const report = captureErrors();
  const create = spyOn(leadOps, "createAnonymousLead");
  for (const [path, method, cookie, operation, reason, status] of [
    // Bare locale roots redirect guests to the story page before any lead
    // work (locale-redirect.test.ts), so the fallback is checked on pages.
    ["/en-US/models", "GET", "", "insert", "Query read timeout", 200],
    ["/en-US/media-studio", "GET", "", "insert", "Query read timeout", 200],
    [
      "/pl-PL/media-studio/video",
      "GET",
      "",
      "insert",
      "Query read timeout",
      200,
    ],
    [
      "/en-US/media-studio/unknown",
      "GET",
      "",
      "insert",
      "Query read timeout",
      503,
    ],
    [
      "/en-US/media-studio/video?et=fixture",
      "GET",
      "",
      "insert",
      "Query read timeout",
      503,
    ],
    ["/en-US/story/", "HEAD", "", "insert", "Query read timeout", 200],
    [
      "/en-US/story?ref=fixture",
      "GET",
      "",
      "insert",
      "Query read timeout",
      200,
    ],
    [
      "/en-US/tools?cat=ai",
      "GET",
      `${AUTH_TOKEN_COOKIE_NAME}=session`,
      "insert",
      "Query read timeout",
      503,
    ],
    [
      "/en-US",
      "GET",
      `${AUTH_TOKEN_COOKIE_NAME}=session`,
      "insert",
      "Query read timeout",
      503,
    ],
    ["/en-US/story", "GET", "", "insert", "Query read timeout", 200],
    [
      "/en-US/story/blog/uncensored-llm-api",
      "GET",
      "",
      "insert",
      "Query read timeout",
      200,
    ],
    [
      "/en-US/models/model",
      "HEAD",
      `${LEAD_ID_COOKIE_NAME}=invalid`,
      "select",
      "timeout exceeded when trying to connect",
      200,
    ],
    ["/en-US/skill/uncensored", "GET", "", "insert", "Query read timeout", 200],
    ["/en-US/story/security", "GET", "", "insert", "Query read timeout", 200],
    [
      "/en-US/story/build-a-skill",
      "GET",
      "",
      "insert",
      "Query read timeout",
      200,
    ],
    [
      "/en-US/story/self-host/use-your-ai-subscription",
      "GET",
      "",
      "insert",
      "Query read timeout",
      200,
    ],
    ["/en-US/docs/api", "GET", "", "insert", "constraint error", 500],
    [
      "/en-US/docs/api",
      "GET",
      `${AUTH_TOKEN_COOKIE_NAME}=session`,
      "select",
      "Query read timeout",
      503,
    ],
    ["/en-US/story", "POST", "", "insert", "Query read timeout", 503],
    ["/en-US/story?id=private", "GET", "", "insert", "Query read timeout", 503],
    ["/en-US/user/signup", "GET", "", "insert", "Query read timeout", 503],
    ["/en-US/subscription/buy", "GET", "", "insert", "Query read timeout", 503],
    [
      "/en-US/subscription/buy",
      "POST",
      "",
      "insert",
      "Query read timeout",
      503,
    ],
    [
      "/api/en-US/user/public/login",
      "POST",
      "",
      "insert",
      "Query read timeout",
      503,
    ],
  ] as const) {
    create.mockRejectedValueOnce(
      new DrizzleQueryError(
        `${operation} example`,
        ["private-input"],
        new Error(reason),
      ),
    );
    const incoming = request(path, method, cookie);
    // Pages that need a guest answer a browser with one that loads again.
    const isRetryPage =
      [
        "/en-US/tools?cat=ai",
        "/en-US/user/signup",
        "/en-US/subscription/buy",
      ].includes(path) && method === "GET";
    if (isRetryPage || method === "POST") {
      incoming.headers.set("Accept", "text/html");
    }
    const response = await middleware(incoming, {
      ...options,
      supportedLocales: ["en-US", "pl-PL"],
    });
    expect(response.status).toBe(status);
    expect(response.headers.has("x-middleware-next")).toBe(status === 200);
    expect(response.headers.has("set-cookie")).toBe(false);
    expect(response.headers.get("Retry-After")).toBe(
      status === 503 ? "5" : null,
    );
    expect(response.headers.get("X-HA-Lead-Failure")).toBe(
      status === 503 ? "provision:driver" : null,
    );
    expect(response.headers.get("Server-Timing")).toBe(
      status === 200 ? null : 'vibe-lead;desc="provision"',
    );
    if (status !== 200) {
      expect(response.headers.get("x-request-id")).toBe(requestId);
    }
    expect(response.headers.get("Cache-Control")).toBe(
      status === 200 ? "private, no-store" : "no-store",
    );
    if (path.startsWith("/api/")) {
      expect(response.headers.get("Content-Type")).toContain(
        "application/json",
      );
      expect(
        errorResponseSchema.parse(await response.json()).errorType,
      ).toEqual({
        errorKey: "errorTypes.database_error",
        errorCode: status,
      });
    } else if (isRetryPage) {
      expect(response.headers.get("Content-Type")).toBe(
        "text/html; charset=utf-8",
      );
      expect(response.headers.get("Content-Disposition")).toBeNull();
      expect(response.headers.get("Location")).toBeNull();
      const body = await response.text();
      expect(body).toContain("location.reload()");
      expect(body).toContain(
        path.startsWith("/en-US/tools")
          ? "<h1>Admin tools are temporarily unavailable</h1>"
          : "<h1>This page is taking longer than usual</h1>",
      );
      expect(body).toContain('<a href="">Load now</a>');
      expect(body).not.toContain("?cat=ai");
    }
    if (method === "POST") {
      // A submitted form or API call never gets a page that loads again.
      expect(response.headers.get("Content-Type") ?? "").not.toContain("html");
    }
    expect(report).toHaveBeenLastCalledWith(
      "Anonymous lead creation failed in middleware",
      expect.objectContaining({
        stage: operation === "select" ? "lookup" : "insert",
        creationStage: "provision",
        creationBudget: {
          entryRemainingMs: expect.any(Number),
          geoRemainingMs: expect.any(Number),
          provisionRemainingMs: expect.any(Number),
        },
        method,
        status,
        requestId,
        renderWithoutLead: status === 200,
        occurrenceEvidence: expect.objectContaining({
          requestId,
          status,
          creationStage: "provision",
          renderWithoutLead: status === 200,
        }),
      }),
    );
    expect(JSON.stringify(report.mock.lastCall)).not.toContain("private-input");
  }
});

it("forwards only the proxy's decision and preserves an unverified guest cookie", async () => {
  const report = captureErrors();
  const validate = spyOn(leadOps, "validateLeadIdExists").mockRejectedValue(
    new leadDatabase.GuestLeadDatabaseDeadlineError("lookup", null),
  );
  const create = spyOn(leadOps, "createAnonymousLead");
  const cookie = `${LEAD_ID_COOKIE_NAME}=${crypto.randomUUID()}`;
  for (const path of [
    "/en-US/story",
    "/en-US/user/signup",
    "/en-US/subscription/buy",
    "/api/en-US/user/public/signup",
    "/api/en-US/payment/create",
  ]) {
    const incoming = request(
      path,
      path.startsWith("/api/") ? "POST" : "GET",
      cookie,
    );
    incoming.headers.set("accept", "text/html");
    incoming.headers.set("sec-fetch-mode", "navigate");
    const response = await proxy(incoming);
    const headers = new Headers(incoming.headers);
    const degraded = path === "/en-US/story";
    expect(response.status).toBe(degraded ? 200 : 503);
    expect(forwardDegradedPublicDocument(headers, response)).toBe(degraded);
    expect(
      response.headers.get(
        `x-middleware-request-${DEGRADED_PUBLIC_DOCUMENT_HEADER}`,
      ),
    ).toBe(degraded ? "1" : null);
    expect(response.headers.has("set-cookie")).toBe(false);
    if (degraded) {
      expect(response.headers.get("Server-Timing")).toBe(
        'vibe-document-lead;desc="degraded"',
      );
    }
    expect(report).toHaveBeenLastCalledWith(
      "Anonymous lead lookup failed in middleware",
      expect.objectContaining({ path, databaseDeadlinePhase: "lookup" }),
    );
  }
  expect(create).not.toHaveBeenCalled();
  validate.mockResolvedValue(true);
  const incoming = request(
    "/en-US/story",
    "GET",
    `${cookie}; lead_locale=en-US`,
  );
  incoming.headers.set("accept", "text/html");
  incoming.headers.set("sec-fetch-mode", "navigate");
  incoming.headers.set("sec-fetch-site", "same-origin");
  const normal = await proxy(incoming);
  expect(normal.status).toBe(200);
  expect(
    normal.headers.has(
      `x-middleware-request-${DEGRADED_PUBLIC_DOCUMENT_HEADER}`,
    ),
  ).toBe(false);
  const headers = new Headers(incoming.headers);
  expect(forwardDegradedPublicDocument(headers, normal)).toBe(false);
  expect(headers.has(DEGRADED_PUBLIC_DOCUMENT_HEADER)).toBe(false);
  expect(normal.headers.get("Server-Timing")).toContain(
    'vibe-document-lead;desc="cookie-present"',
  );
});

it.each(["GET", "POST"])(
  "serves a %s guest lookup past its budget when the edge has no other lane",
  async (method) => {
    // Prod 2026-12-18 04:00 (r1218b): the peer was draining, so each guest
    // lookup refused during a renderer stall reached the user as a 503.
    const report = captureErrors();
    spyOn(leadOps, "validateLeadIdExists").mockRejectedValue(
      new leadDatabase.GuestLeadDatabaseDeadlineError("checkout", null),
    );
    const create = spyOn(leadOps, "createAnonymousLead");
    const cookie = `${LEAD_ID_COOKIE_NAME}=${crypto.randomUUID()}`;
    for (const lastLane of [false, true]) {
      const incoming = request(`/api/${defaultLocale}/credits`, method, cookie);
      if (lastLane) {
        incoming.headers.set(EDGE_LAST_LANE_HEADER, "1");
      }
      const response = await middleware(incoming, options);
      expect(response.status === 503).toBe(!lastLane);
      expect(response.headers.get("X-HA-Lead-Failure")).toBe(
        lastLane ? null : "lookup:checkout",
      );
      // The failure stays in the error log either way; the title says when the
      // visitor was served.
      expect(report).toHaveBeenLastCalledWith(
        lastLane
          ? "Anonymous lead lookup failed in middleware, request served with the lead it already had"
          : "Anonymous lead lookup failed in middleware",
        expect.objectContaining({
          databaseDeadlinePhase: "checkout",
          status: lastLane ? 200 : 503,
          servedOnLastLane: lastLane ? true : undefined,
        }),
      );
    }
    // Any other header value is no claim.
    const forged = request(`/api/${defaultLocale}/credits`, method, cookie);
    forged.headers.set(EDGE_LAST_LANE_HEADER, "true");
    expect((await middleware(forged, options)).status).toBe(503);
    expect(create).not.toHaveBeenCalled();
  },
);

it("gives a guest's page back the visitor cookies it came with", async () => {
  // Prod UUEGwfM1Cf3h-lgo 2026-12-30: the jar was emptied while the page
  // loaded, the answer set the CSRF cookie only and every call was refused.
  spyOn(leadOps, "validateLeadIdExists").mockResolvedValue(true);
  const leadId = crypto.randomUUID();
  const pass = signVisitorPass({ leadId, version: 1 });
  const visit = async (
    path: string,
    extra: string,
    mode: string | null = "navigate",
  ): Promise<NextResponse> => {
    const incoming = request(
      path,
      "GET",
      `${LEAD_ID_COOKIE_NAME}=${leadId}${extra}`,
    );
    incoming.headers.set("accept", "text/html,*/*;q=0.8");
    if (mode !== null) {
      incoming.headers.set("sec-fetch-mode", mode);
      incoming.headers.set("sec-fetch-site", "same-origin");
    }
    return proxy(incoming);
  };
  const page = "/en-US/threads/incognito/new";
  for (const [locale, mode] of [
    ["", "navigate"],
    ["; lead_locale=en-US", "navigate"],
    // Safari before 16.4 (prod eZPxUJCcicUB3oXL 2027-01-01).
    ["; lead_locale=en-US", null],
  ] as const) {
    const kept = await visit(
      page,
      `; ${VISITOR_PASS_COOKIE_NAME}=${pass}${locale}`,
      mode,
    );
    expect(kept.cookies.get(LEAD_ID_COOKIE_NAME)).toMatchObject({
      value: leadId,
      httpOnly: true,
    });
    expect(kept.cookies.get(VISITOR_PASS_COOKIE_NAME)?.value).toBe(pass);
    // Still the visitor it came with, not a new one.
    expect(kept.headers.get("Server-Timing")).toContain(
      'vibe-document-lead;desc="cookie-present"',
    );
  }
  // A late answer must not undo a sign-out, and an API answer names nobody.
  for (const other of [
    await visit(page, `; ${AUTH_TOKEN_COOKIE_NAME}=session; lead_locale=en-US`),
    await visit("/api/en-US/credits", "; lead_locale=en-US", "cors"),
  ]) {
    expect(other.cookies.get(LEAD_ID_COOKIE_NAME)).toBeUndefined();
  }
});

it("bootstraps the lead and CSRF cookies before the first document POST", async () => {
  const leadId = crypto.randomUUID();
  spyOn(geo, "geoCountryForIp").mockResolvedValue(null);
  spyOn(leadOps, "createAnonymousLead").mockResolvedValue(leadId);
  spyOn(leadOps, "validateLeadIdExists").mockResolvedValue(true);
  const incoming = request("/en-US/docs/api");
  incoming.headers.set("accept", "text/html");
  incoming.headers.set("sec-fetch-mode", "navigate");
  incoming.headers.set("sec-fetch-site", "same-origin");
  const response = await proxy(incoming);

  expect(response.cookies.get(LEAD_ID_COOKIE_NAME)?.value).toBe(leadId);
  const csrf = response.cookies.get(CSRF_TOKEN_COOKIE_NAME);
  expect(csrf).toMatchObject({
    value: expect.stringMatching(/^[a-f0-9]{32}$/),
    path: "/",
    sameSite: "strict",
  });
  expect(csrf?.httpOnly).not.toBe(true);
  expect(response.headers.get("Server-Timing")).toContain(
    'vibe-document-lead;desc="cookie-set"',
  );
  // One visitor's cookies: no shared cache may store this document, even when
  // Next.js serves it from the ISR cache with s-maxage (r1219e 2026-12-19).
  expect(response.headers.get("cache-control")).toBe("private, no-store");

  const telemetry = request(
    "/api/en-US/analytics/web-vitals",
    "POST",
    `${LEAD_ID_COOKIE_NAME}=${leadId}; ${CSRF_TOKEN_COOKIE_NAME}=${csrf?.value}; lead_locale=en-US`,
  );
  telemetry.headers.set("sec-fetch-site", "same-origin");
  telemetry.headers.set(CSRF_TOKEN_HEADER_NAME, csrf?.value ?? "");
  const forwarded = await proxy(telemetry);
  expect(forwarded.headers.get("x-middleware-next")).toBe("1");
  expect(validateCsrf(telemetry, Methods.POST)).toEqual({
    valid: true,
    checked: true,
  });
});

it("recovers a guest lead for the first web vitals POST from a degraded public document", async () => {
  const leadId = crypto.randomUUID();
  spyOn(geo, "geoCountryForIp").mockResolvedValue(null);
  const create = spyOn(leadOps, "createAnonymousLead").mockResolvedValue(
    leadId,
  );
  const path = `/api/${defaultLocale}/analytics/web-vitals`;
  const beacon = (route = path): NextRequest => {
    const incoming = request(route, "POST", "theme=dark");
    incoming.headers.set("origin", new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin);
    incoming.headers.set(
      "referer",
      new URL(`/${defaultLocale}/story`, coreEnv.NEXT_PUBLIC_APP_URL).href,
    );
    incoming.headers.set("sec-fetch-site", "same-origin");
    incoming.headers.set("sec-fetch-mode", "cors");
    incoming.headers.set("sec-fetch-dest", "empty");
    incoming.headers.set(DOCUMENT_LEAD_HEADER, "degraded");
    return incoming;
  };
  const recovered = await proxy(beacon());
  expect(recovered.headers.get("x-middleware-next")).toBe("1");
  expect(recovered.cookies.get(LEAD_ID_COOKIE_NAME)?.value).toBe(leadId);
  expect(recovered.cookies.has(CSRF_TOKEN_COOKIE_NAME)).toBe(true);
  expect(recovered.headers.get("x-middleware-request-cookie")).toContain(
    `${LEAD_ID_COOKIE_NAME}=${leadId}`,
  );

  const afterCookieLoss = beacon();
  afterCookieLoss.headers.set(DOCUMENT_LEAD_HEADER, "cookie-set");
  const crossOrigin = beacon();
  crossOrigin.headers.set("origin", "https://example.net");
  const otherTelemetry = beacon(`/api/${defaultLocale}/leads/tracking`);
  for (const other of [afterCookieLoss, crossOrigin, otherTelemetry]) {
    expect((await middleware(other, options)).status).toBe(401);
  }
  expect(create).toHaveBeenCalledTimes(1);
});

it("recovers a missing guest lead when same-origin vitals retain the CSRF token", async () => {
  const leadId = crypto.randomUUID();
  const csrf = crypto.randomUUID().replaceAll("-", "");
  spyOn(geo, "geoCountryForIp").mockResolvedValue(null);
  const create = spyOn(leadOps, "createAnonymousLead").mockResolvedValue(
    leadId,
  );
  const origin = new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin;
  const beacon = (token: string): NextRequest => {
    const incoming = request(
      `/api/${defaultLocale}/analytics/web-vitals`,
      "POST",
      `${CSRF_TOKEN_COOKIE_NAME}=${csrf}`,
    );
    incoming.headers.set("origin", origin);
    incoming.headers.set(
      "referer",
      `${origin}/${defaultLocale}/threads/incognito/new`,
    );
    incoming.headers.set("sec-fetch-site", "same-origin");
    incoming.headers.set("sec-fetch-mode", "cors");
    incoming.headers.set("sec-fetch-dest", "empty");
    incoming.headers.set(DOCUMENT_LEAD_HEADER, "cookie-set");
    incoming.headers.set(PAGE_BUILD_HEADER_NAME, "fixture-build");
    incoming.headers.set(CSRF_TOKEN_HEADER_NAME, token);
    return incoming;
  };

  expect((await middleware(beacon("wrong-token"), options)).status).toBe(401);
  const foreign = beacon(csrf);
  foreign.headers.set("origin", "https://example.net");
  expect((await middleware(foreign, options)).status).toBe(401);
  const crawler = beacon(csrf);
  crawler.headers.set("user-agent", "Googlebot");
  expect((await middleware(crawler, options)).status).toBe(401);
  expect(create).not.toHaveBeenCalled();

  const recovered = await proxy(beacon(csrf));
  expect(recovered.headers.get("x-middleware-next")).toBe("1");
  expect(recovered.cookies.get(LEAD_ID_COOKIE_NAME)?.value).toBe(leadId);
  expect(recovered.cookies.get(CSRF_TOKEN_COOKIE_NAME)?.value).toBe(csrf);
  expect(recovered.headers.get("x-middleware-request-cookie")).toContain(
    `${LEAD_ID_COOKIE_NAME}=${leadId}`,
  );
  expect(create).toHaveBeenCalledTimes(1);

  const returningDocument = beacon(csrf);
  returningDocument.headers.set(DOCUMENT_LEAD_HEADER, "cookie-present");
  expect((await middleware(returningDocument, options)).status).toBe(401);
  returningDocument.headers.set(DOCUMENT_EDGE_REQUEST_HEADER, "malformed");
  expect((await middleware(returningDocument, options)).status).toBe(401);
  expect(create).toHaveBeenCalledTimes(1);
  returningDocument.headers.set(
    DOCUMENT_EDGE_REQUEST_HEADER,
    crypto.randomUUID(),
  );
  const restored = await proxy(returningDocument);
  expect(restored.headers.get("x-middleware-next")).toBe("1");
  expect(restored.headers.get("server-timing")).toContain(
    GUEST_LEAD_RECOVERED_TIMING_METRIC,
  );
  expect(restored.cookies.get(LEAD_ID_COOKIE_NAME)?.value).toBe(leadId);
  expect(restored.cookies.get(CSRF_TOKEN_COOKIE_NAME)?.value).toBe(csrf);
  expect(create).toHaveBeenCalledTimes(2);

  returningDocument.headers.delete(DOCUMENT_LEAD_HEADER);
  expect(
    (await proxy(returningDocument)).cookies.get(LEAD_ID_COOKIE_NAME)?.value,
  ).toBe(leadId);
  for (const part of ["site", "mode", "dest"]) {
    returningDocument.headers.delete(`sec-fetch-${part}`);
  }
  expect(
    (await proxy(returningDocument)).cookies.get(LEAD_ID_COOKIE_NAME)?.value,
  ).toBe(leadId);
  returningDocument.headers.delete(CSRF_TOKEN_HEADER_NAME);
  expect((await middleware(returningDocument, options)).status).toBe(401);
  expect(create).toHaveBeenCalledTimes(4);
});

it.each(["story", "threads/incognito/new"])(
  "recovers both cookies after navigation to %s",
  async (path) => {
    const leadId = crypto.randomUUID();
    spyOn(geo, "geoCountryForIp").mockResolvedValue(null);
    const create = spyOn(leadOps, "createAnonymousLead").mockResolvedValue(
      leadId,
    );
    const documentPath = `/${defaultLocale}/${path}`;
    const origin = new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin;
    const document = request(documentPath);
    document.headers.set("sec-fetch-mode", "navigate");
    document.headers.set("accept", "text/html");
    const timing = (await proxy(document)).headers.get("server-timing");
    const proof =
      timing
        ?.split(/,\s*/)
        .find((entry) => entry.startsWith(GUEST_DOCUMENT_PROOF_TIMING_METRIC))
        ?.split('"')[1] ?? "";
    expect(proof).toMatch(/^\d{13}\.[\w-]{43}$/);

    const beacon = request(
      `/api/${defaultLocale}/analytics/web-vitals`,
      "POST",
      "theme=dark",
    );
    beacon.headers.set("origin", origin);
    beacon.headers.set("referer", `${origin}${documentPath}`);
    beacon.headers.set("sec-fetch-site", "same-origin");
    beacon.headers.set("sec-fetch-mode", "cors");
    beacon.headers.set("sec-fetch-dest", "empty");
    beacon.headers.set(GUEST_DOCUMENT_PROOF_HEADER, `0${proof.slice(1)}`);
    expect((await middleware(beacon, options)).status).toBe(401);
    const [issuedAt, signature = ""] = proof.split(".");
    const changedSignature = signature.startsWith("A") ? "B" : "A";
    beacon.headers.set(
      GUEST_DOCUMENT_PROOF_HEADER,
      `${issuedAt}.${changedSignature}${signature.slice(1)}`,
    );
    expect((await middleware(beacon, options)).status).toBe(401);
    beacon.headers.set(GUEST_DOCUMENT_PROOF_HEADER, proof);
    beacon.headers.set("referer", `${origin}/${defaultLocale}/models`);
    expect((await middleware(beacon, options)).status).toBe(401);
    expect(create).toHaveBeenCalledTimes(1);

    beacon.headers.set("referer", `${origin}${documentPath}`);
    const recovered = await proxy(beacon);
    expect(recovered.headers.get("x-middleware-next")).toBe("1");
    expect(recovered.headers.get("server-timing")).toContain(
      GUEST_LEAD_RECOVERED_TIMING_METRIC,
    );
    expect(recovered.cookies.get(LEAD_ID_COOKIE_NAME)?.value).toBe(leadId);
    expect(recovered.cookies.has(CSRF_TOKEN_COOKIE_NAME)).toBe(true);
    expect(create).toHaveBeenCalledTimes(2);

    const csrf = crypto.randomUUID().replaceAll("-", "");
    beacon.cookies.set(CSRF_TOKEN_COOKIE_NAME, csrf);
    beacon.headers.set(CSRF_TOKEN_HEADER_NAME, "wrong-token");
    expect((await middleware(beacon, options)).status).toBe(401);
    beacon.headers.set(CSRF_TOKEN_HEADER_NAME, csrf);
    const partialRecovery = await proxy(beacon);
    expect(partialRecovery.cookies.get(LEAD_ID_COOKIE_NAME)?.value).toBe(
      leadId,
    );
    expect(partialRecovery.cookies.get(CSRF_TOKEN_COOKIE_NAME)?.value).toBe(
      csrf,
    );
    expect(create).toHaveBeenCalledTimes(3);
  },
);

it("asks a stale chat document to refresh its identity without admitting the settings read", async () => {
  const origin = new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin;
  const settings = request(
    `/api/${defaultLocale}/vibe/agent/chat/settings`,
    "GET",
    `${CSRF_TOKEN_COOKIE_NAME}=${crypto.randomUUID().replaceAll("-", "")}`,
  );
  settings.headers.set(
    "referer",
    `${origin}/${defaultLocale}/threads/incognito/new`,
  );
  settings.headers.set("sec-fetch-site", "same-origin");
  settings.headers.set("sec-fetch-mode", "cors");
  settings.headers.set("sec-fetch-dest", "empty");
  settings.headers.set(PAGE_BUILD_HEADER_NAME, "fixture-build");
  settings.headers.set(DOCUMENT_EDGE_REQUEST_HEADER, crypto.randomUUID());

  const response = await middleware(settings, options);
  expect(response.status).toBe(401);
  expect(response.headers.get("server-timing")).toBe(
    CHAT_SETTINGS_IDENTITY_MISSING_METRIC,
  );
  expect(response.cookies.has(LEAD_ID_COOKIE_NAME)).toBe(false);

  settings.cookies.delete(CSRF_TOKEN_COOKIE_NAME);
  settings.headers.delete("cookie");
  const cookieless = await middleware(settings, options);
  expect(cookieless.status).toBe(401);
  expect(cookieless.headers.get("server-timing")).toBe(
    CHAT_SETTINGS_IDENTITY_MISSING_METRIC,
  );
  expect(cookieless.cookies.has(LEAD_ID_COOKIE_NAME)).toBe(false);

  settings.cookies.set("theme", "dark");
  const preferencesOnly = await middleware(settings, options);
  expect(preferencesOnly.status).toBe(401);
  expect(preferencesOnly.headers.get("server-timing")).toBe(
    CHAT_SETTINGS_IDENTITY_MISSING_METRIC,
  );
  expect(preferencesOnly.cookies.has(LEAD_ID_COOKIE_NAME)).toBe(false);

  settings.headers.delete(DOCUMENT_EDGE_REQUEST_HEADER);
  const uncorrelated = await middleware(settings, options);
  expect(uncorrelated.status).toBe(401);
  expect(uncorrelated.headers.get("server-timing")).toBeNull();
});

it("shares an ongoing lead lookup only with the same visitor", async () => {
  const guest = crypto.randomUUID();
  const anotherGuest = crypto.randomUUID();
  const firstLookup = Promise.withResolvers<boolean>();
  const lookup = spyOn(leadDatabase, "withLeadLookupDeadline")
    .mockReturnValueOnce(firstLookup.promise)
    .mockResolvedValue(false);
  const start = performance.now();
  const first = leadOps.validateLeadIdExists(guest, start + 1000);
  const second = leadOps.validateLeadIdExists(guest, start + 1200);
  const other = leadOps.validateLeadIdExists(anotherGuest, start + 1200);
  expect(lookup).toHaveBeenCalledTimes(2);

  firstLookup.resolve(true);
  expect(await Promise.all([first, second, other])).toEqual([
    true,
    true,
    false,
  ]);
  expect(await leadOps.validateLeadIdExists(guest, start + 1500)).toBe(false);
  expect(lookup).toHaveBeenCalledTimes(3);
});

it("skips a cold geo lookup when the guest budget is already spent", async () => {
  const report = captureErrors();
  const lookup = spyOn(geo, "geoCountryForIp");
  const create = spyOn(leadOps, "createAnonymousLead");
  const response = await createLeadId(
    request("/en-US/story"),
    defaultLocale,
    performance.now() - 1,
  );
  expect(response.status).toBe(200);
  expect(lookup).not.toHaveBeenCalled();
  expect(create).not.toHaveBeenCalled();
  expect(report).toHaveBeenLastCalledWith(
    "Anonymous lead creation failed in middleware",
    expect.objectContaining({ stage: "geo", requestId }),
  );
});

it("bounds a cold geo lookup before the insert starts", async () => {
  const report = captureErrors();
  spyOn(geo, "geoCountryForIp").mockReturnValue(
    Promise.withResolvers<null>().promise,
  );
  const create = spyOn(leadOps, "createAnonymousLead");
  const start = performance.now();
  const response = await createLeadId(
    request("/en-US/story"),
    defaultLocale,
    start + 30,
  );
  expect(response.status).toBe(200);
  expect(performance.now() - start).toBeLessThan(2_500);
  expect(create).not.toHaveBeenCalled();
  expect(report).toHaveBeenLastCalledWith(
    "Anonymous lead creation failed in middleware",
    expect.objectContaining({ stage: "geo", requestId }),
  );
});

it("preserves the guest cookie when optional geo work exceeds its budget", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const warn = mock<EndpointLogger["warn"]>();
  const leadLogger = { ...logger, warn };
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue(leadLogger);
  const lookup = spyOn(geo, "geoCountryForIp").mockReturnValue(
    Promise.withResolvers<null>().promise,
  );
  spyOn(geo, "geoRefreshDiagnostics").mockReturnValue({
    geoRefreshPhase: "version-query",
    elapsedMs: 151,
  });
  const leadId = crypto.randomUUID();
  const create = spyOn(leadOps, "createAnonymousLead").mockResolvedValue(
    leadId,
  );
  const ipAddress = "198.51.100.77";
  const incoming = request("/en-US/story?private=hidden", "POST");
  incoming.headers.set("x-real-ip", ipAddress);
  const response = await createLeadId(incoming, defaultLocale);

  expect(response.cookies.get(LEAD_ID_COOKIE_NAME)?.value).toBe(leadId);
  expect(lookup).toHaveBeenCalledWith(ipAddress, leadLogger, {
    allowStale: true,
  });
  expect(create).toHaveBeenCalledTimes(1);
  const [provisionCall] = create.mock.calls;
  expect(provisionCall?.[0]).toMatchObject({ geoCountry: null });
  expect(provisionCall?.[1]).toBe(defaultLocale);
  expect(provisionCall?.[3]).toBeGreaterThan(0);
  provisionCall?.[2].warn("Fixture provisioning warning");
  expect(warn).toHaveBeenCalledWith("Fixture provisioning warning", {
    requestId,
  });
  expect(warn).toHaveBeenCalledWith(
    "Guest geo lookup did not finish before lead provisioning",
    expect.objectContaining({
      requestId,
      path: "/en-US/story",
      method: "POST",
      geoRefreshPhase: "version-query",
      elapsedMs: 151,
    }),
  );
});

it("serves Chrome 131 crawler documents before guest provisioning", async () => {
  captureErrors();
  const create = spyOn(leadOps, "createAnonymousLead").mockRejectedValue(
    new Error("Lead provisioning attempted"),
  );
  const headers = {
    "user-agent": CHROME_131_CRAWLER_UA,
    accept: "text/html",
    "accept-language": "en-US,en;q=0.9",
    referer: "https://www.google.com/",
    "sec-fetch-site": "cross-site",
  };
  for (const path of [
    "/fr-FR/models/example",
    "/it-IT/models/compare/example/another",
    "/pl-PL/skill/uncensored",
    "/es-ES/story/blog/example",
  ]) {
    const incoming = new NextRequest(`https://example.test${path}`, {
      headers,
    });
    const response = await proxy(incoming);
    expect(response.status).toBe(200);
    expect(response.headers.has("set-cookie")).toBe(false);
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(forwardDegradedPublicDocument(new Headers(), response)).toBe(true);
  }
  expect(create).not.toHaveBeenCalled();

  for (const [path, extraHeaders] of [
    [
      "/en-US/models/example",
      {
        "sec-fetch-mode": "navigate",
        "sec-fetch-dest": "document",
        "sec-fetch-user": "?1",
        "sec-ch-ua": '"Chromium";v="131"',
      },
    ],
    ["/en-US/models/example", { "sec-fetch-mode": "navigate" }],
    ["/en-US/models/example", { "sec-fetch-dest": "document" }],
    ["/en-US/models/example", { "sec-fetch-user": "?1" }],
    ["/en-US/models/example", { "sec-ch-ua": '"Chromium";v="131"' }],
    ["/en-US/models/example", { referer: "https://www.google.com/search" }],
    ["/en-US/models/example", { referer: "https://google.com.example.test/" }],
    ["/en-US/models/example", { cookie: `${AUTH_TOKEN_COOKIE_NAME}=session` }],
    ["/en-US/models/example", { cookie: "theme=dark" }],
    ["/en-US/models/example?ref=partner", {}],
    ["/en-US/user/signup", {}],
  ] as const) {
    const incoming = new NextRequest(`https://example.test${path}`, {
      headers: { ...headers, ...extraHeaders },
    });
    expect((await proxy(incoming)).status).toBe(500);
  }
  expect(create).toHaveBeenCalledTimes(11);
});

it("renders direct model crawl requests without creating guest leads", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const info = mock<EndpointLogger["info"]>();
  const error = mock<EndpointLogger["error"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    info,
    error,
  });
  const guestId = crypto.randomUUID();
  const create = spyOn(leadOps, "createAnonymousLead").mockResolvedValue(
    guestId,
  );
  const path = "/en-US/models/example";
  const crawlerHeaders = {
    "user-agent":
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36",
    accept: "text/html",
    "sec-fetch-mode": "navigate",
    "sec-fetch-dest": "document",
  };
  const response = await createLeadId(
    new NextRequest(`https://example.test${path}`, { headers: crawlerHeaders }),
    defaultLocale,
  );
  expect(response.status).toBe(200);
  expect(response.cookies.has(LEAD_ID_COOKIE_NAME)).toBe(false);
  expect(response.headers.get("cache-control")).toBe("private, no-store");
  expect(forwardDegradedPublicDocument(new Headers(), response)).toBe(true);
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.PUBLIC_MODEL_CRAWL_WITHOUT_LEAD,
    expect.objectContaining({ method: "GET" }),
  );
  expect(create).not.toHaveBeenCalled();

  for (const [pathname, extraHeaders] of [
    [path, { "sec-fetch-user": "?1" }],
    [path, { "sec-ch-ua": '"Chromium";v="158"' }],
    [path, { referer: "https://example.test/en-US/models" }],
    [path, { cookie: "theme=dark" }],
    [path, { rsc: "1" }],
    [`${path}?ref=partner`, {}],
    ["/en-US/threads/private/new", {}],
  ] as const) {
    const navigation = await createLeadId(
      new NextRequest(`https://example.test${pathname}`, {
        headers: { ...crawlerHeaders, ...extraHeaders },
      }),
      defaultLocale,
    );
    expect(navigation.cookies.get(LEAD_ID_COOKIE_NAME)?.value).toBe(guestId);
  }
  expect(create).toHaveBeenCalledTimes(7);
  expect(error).not.toHaveBeenCalled();
});

it("renders public pages without a guest lead for unsolicited high-entropy client hints", async () => {
  // Prod 2026-12-19 02:01: a scraper sent the full client-hint set (this site
  // never sends Accept-CH) on cookieless /models/compare navigations.
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const info = mock<EndpointLogger["info"]>();
  const error = mock<EndpointLogger["error"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    info,
    error,
  });
  const guestId = crypto.randomUUID();
  const create = spyOn(leadOps, "createAnonymousLead").mockResolvedValue(
    guestId,
  );
  const scraper = {
    "user-agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36",
    accept: "text/html",
    "sec-fetch-mode": "navigate",
    "sec-fetch-dest": "document",
    "sec-fetch-user": "?1",
    "sec-ch-ua": '"Chromium";v="133"',
    "sec-ch-ua-arch": '"x86"',
    "sec-ch-ua-full-version-list": '"Chromium";v="133.0.6943.98"',
    "sec-ch-ua-platform-version": '"15.0.0"',
  };
  for (const pathname of [
    "/en-GB/models/compare/model-a/model-b",
    "/en-GB/skill/philosopher",
    "/en-GB/story/security",
  ]) {
    const page = await createLeadId(
      new NextRequest(`https://example.test${pathname}`, { headers: scraper }),
      defaultLocale,
    );
    expect(page.status).toBe(200);
    expect(page.cookies.has(LEAD_ID_COOKIE_NAME)).toBe(false);
    expect(forwardDegradedPublicDocument(new Headers(), page)).toBe(true);
  }
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.PUBLIC_DOCUMENT_WITHOUT_LEAD_UNSOLICITED_HINTS,
    expect.objectContaining({ method: "GET" }),
  );
  expect(create).not.toHaveBeenCalled();

  // A browser without those hints, a request carrying a cookie, and a page
  // that needs an identity provision as before.
  const {
    "sec-ch-ua-arch": _arch,
    "sec-ch-ua-full-version-list": _list,
    "sec-ch-ua-platform-version": _version,
    ...browser
  } = scraper;
  for (const [pathname, headers] of [
    ["/en-GB/models/compare/model-a/model-b", browser],
    [
      "/en-GB/models/compare/model-a/model-b",
      { ...scraper, cookie: "theme=dark" },
    ],
    ["/en-US/threads/private/new", scraper],
  ] as const) {
    const navigation = await createLeadId(
      new NextRequest(`https://example.test${pathname}`, { headers }),
      defaultLocale,
    );
    expect(navigation.cookies.get(LEAD_ID_COOKIE_NAME)?.value).toBe(guestId);
  }
  expect(create).toHaveBeenCalledTimes(3);
  expect(error).not.toHaveBeenCalled();
});

it("renders public pages without a guest lead while the lead pool is congested", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const info = mock<EndpointLogger["info"]>();
  const error = mock<EndpointLogger["error"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    info,
    error,
  });
  const guestId = crypto.randomUUID();
  const create = spyOn(leadOps, "createAnonymousLead").mockResolvedValue(
    guestId,
  );
  const delay = spyOn(leadDatabase, "guestLeadCheckoutDelayMs").mockReturnValue(
    LEAD_CONGESTION_DELAY_MS,
  );
  const browser = {
    "user-agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
    accept: "text/html",
    "sec-fetch-mode": "navigate",
    "sec-fetch-dest": "document",
  };
  for (const pathname of [
    "/en-US/story/uncensored-ai",
    "/en-US/skill/philosopher",
    "/en-US/story/security",
  ]) {
    const congested = await createLeadId(
      new NextRequest(`https://example.test${pathname}`, {
        headers: browser,
      }),
      defaultLocale,
    );
    expect(congested.status).toBe(200);
    expect(congested.cookies.has(LEAD_ID_COOKIE_NAME)).toBe(false);
    expect(forwardDegradedPublicDocument(new Headers(), congested)).toBe(true);
  }
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.PUBLIC_DOCUMENT_WITHOUT_LEAD_CONGESTED,
    expect.objectContaining({ method: "GET" }),
  );
  expect(create).not.toHaveBeenCalled();

  // Pages that need an identity, and a drained pool, provision as before.
  const chat = await createLeadId(
    new NextRequest("https://example.test/en-US/threads/private/new", {
      headers: browser,
    }),
    defaultLocale,
  );
  expect(chat.cookies.get(LEAD_ID_COOKIE_NAME)?.value).toBe(guestId);
  delay.mockReturnValue(LEAD_CONGESTION_DELAY_MS - 1);
  const drained = await createLeadId(
    new NextRequest("https://example.test/en-US/story/uncensored-ai", {
      headers: browser,
    }),
    defaultLocale,
  );
  expect(drained.cookies.get(LEAD_ID_COOKIE_NAME)?.value).toBe(guestId);
  expect(create).toHaveBeenCalledTimes(2);
  expect(error).not.toHaveBeenCalled();
});

it("counts a credentialless HTTP-library read and still warns for browser callers", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const warn = mock<EndpointLogger["warn"]>();
  const info = mock<EndpointLogger["info"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    warn,
    info,
  });

  const script = apiRequestFromAddress("credits/history", "198.51.100.231");
  script.headers.delete("cookie");
  script.headers.set("user-agent", "curl/8.11.1");
  const scriptResponse = await middleware(script, options);
  expect(scriptResponse.status).toBe(401);
  expect(scriptResponse.headers.get("cache-control")).toBe("private, no-store");
  expect(
    errorResponseSchema.safeParse(await scriptResponse.json()).success,
  ).toBe(true);

  const head = apiRequestFromAddress("credits/history", "198.51.100.231");
  head.headers.delete("cookie");
  head.headers.set("user-agent", "python-requests/2.32");
  const headRequest = new NextRequest(head.url, {
    method: "HEAD",
    headers: head.headers,
  });
  expect((await middleware(headRequest, options)).status).toBe(401);

  // A script that sets an Origin header itself: no fetch metadata, so no page.
  const withOrigin = apiRequestFromAddress("credits", "198.51.100.233");
  withOrigin.headers.delete("cookie");
  withOrigin.headers.set("user-agent", "curl/8.11.1");
  withOrigin.headers.set("origin", "https://example.com");
  expect((await middleware(withOrigin, options)).status).toBe(401);

  // Prod 2026-12-31 _tYrq77lkma1gUnS: an HTTP tool that sent a cookie which is
  // none of ours.
  const foreignCookie = apiRequestFromAddress("credits", "198.51.100.236");
  foreignCookie.headers.set("cookie", "other_site=1");
  foreignCookie.headers.set("user-agent", "curl/8.11.1");
  expect((await middleware(foreignCookie, options)).status).toBe(401);
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.CREDENTIALLESS_HTTP_TOOL_REQUEST,
    expect.objectContaining({
      httpCaller: expect.objectContaining({ ip: "198.51.100.236" }),
    }),
  );

  // Prod 2026-12-31 _tYrq77lkma1gUnS: curl with a key but without "Bearer".
  const bareKey = apiRequestFromAddress("credits", "198.51.100.237");
  bareKey.headers.delete("cookie");
  bareKey.headers.set("user-agent", "curl/8.11.1");
  bareKey.headers.set("authorization", "fixture-key");
  const bareKeyResponse = await middleware(bareKey, options);
  expect(bareKeyResponse.status).toBe(401);
  expect(JSON.stringify(await bareKeyResponse.json())).toContain("API key");
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.CREDENTIALLESS_HTTP_TOOL_REQUEST,
    expect.objectContaining({
      httpCaller: expect.objectContaining({ ip: "198.51.100.237" }),
    }),
  );

  const browser = apiRequestFromAddress("credits/history", "198.51.100.232");
  browser.headers.delete("cookie");
  browser.headers.set("user-agent", "curl/8.11.1");
  browser.headers.set("sec-fetch-site", "same-origin");
  expect((await middleware(browser, options)).status).toBe(401);

  // Prod 2026-12-09 j2vjoA_KH5zLqFn9: an HTTP tool POSTing signup with a
  // forged app Origin and no cookie. Writes are counted like reads.
  const scriptedWrite = (route: string, ip: string): NextRequest => {
    const base = apiRequestFromAddress(route, ip);
    base.headers.delete("cookie");
    base.headers.set("user-agent", "python-requests/2.32.3");
    base.headers.set("origin", "https://example.test");
    return new NextRequest(base.url, {
      method: "POST",
      headers: base.headers,
      body: "{}",
    });
  };
  expect(
    (
      await middleware(
        scriptedWrite("user/public/signup", "198.51.100.234"),
        options,
      )
    ).status,
  ).toBe(401);
  // Prod 2026-12-18 _tYrq77lkma1gUnS: a coding agent's HTTP client POSTing
  // api-keys with only `sec-fetch-mode: cors` (no Sec-Fetch-Site: no browser).
  const agentWrite = scriptedWrite("api-keys", "198.51.100.235");
  agentWrite.headers.set("user-agent", "codex_cli_rs/0.44.0");
  agentWrite.headers.set("sec-fetch-mode", "cors");
  expect((await middleware(agentWrite, options)).status).toBe(401);
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.CREDENTIALLESS_HTTP_TOOL_REQUEST,
    expect.objectContaining({
      route: "api-keys",
      httpCaller: expect.objectContaining({ ip: "198.51.100.235" }),
    }),
  );
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.CREDENTIALLESS_HTTP_TOOL_REQUEST,
    expect.objectContaining({
      route: "user/public/signup",
      method: "POST",
      httpCaller: expect.objectContaining({ ip: "198.51.100.234" }),
    }),
  );

  expect(
    info.mock.calls.filter(
      ([message]) => message === OperationalOutcome.CREDENTIALLESS_SCRIPT_READ,
    ),
  ).toEqual([
    [
      OperationalOutcome.CREDENTIALLESS_SCRIPT_READ,
      expect.objectContaining({
        route: "credits/history",
        method: "GET",
        httpCaller: expect.objectContaining({ userAgentFamily: "script" }),
      }),
    ],
    [
      OperationalOutcome.CREDENTIALLESS_SCRIPT_READ,
      expect.objectContaining({ method: "HEAD" }),
    ],
    [
      OperationalOutcome.CREDENTIALLESS_SCRIPT_READ,
      expect.objectContaining({
        route: "credits",
        httpCaller: expect.objectContaining({ ip: "198.51.100.233" }),
      }),
    ],
  ]);
  expect(warn.mock.calls).toEqual([
    [
      "API identity rejected in middleware",
      expect.objectContaining({
        httpCaller: expect.objectContaining({ ip: "198.51.100.232" }),
      }),
    ],
  ]);
});

it("counts a credentialless write posing as Chrome with a copied app Origin", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const warn = mock<EndpointLogger["warn"]>();
  const info = mock<EndpointLogger["info"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    warn,
    info,
  });
  const appOrigin = new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin;
  const chromeMobile =
    "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36";
  const post = (ip: string, extra: Record<string, string> = {}): NextRequest =>
    new NextRequest(
      new URL(
        `/api/${defaultLocale}/vibe/agent/ai-stream/stream`,
        "https://example.test",
      ),
      {
        method: "POST",
        headers: {
          "x-forwarded-for": ip,
          [HTTP_CALLER_ADDRESS_HEADER]: `ha-edge:${ip}`,
          "user-agent": chromeMobile,
          origin: appOrigin,
          referer: `${appOrigin}/en-GLOBAL/threads`,
          ...extra,
        },
        body: "{}",
      },
    );

  // Prod j2vjoA_KH5zLqFn9 2026-12-19 05:18: Chrome UA, app Origin and Referer,
  // no cookies, no Sec-Fetch-*, no client hints, no page build header.
  const forged = await middleware(post("198.51.100.241"), options);
  expect(forged.status).toBe(401);
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.CREDENTIALLESS_SCRIPT_WRITE,
    expect.objectContaining({
      route: "vibe/agent/ai-stream/stream",
      method: "POST",
      httpCaller: expect.objectContaining({ ip: "198.51.100.241" }),
    }),
  );

  // A real browser write carries fetch metadata, our page the build header:
  // without identity those stay visible.
  // (401, or 429 once the shared refusal guard of earlier cases trips.)
  for (const response of [
    await middleware(
      post("198.51.100.242", {
        "sec-fetch-site": "same-origin",
        "sec-fetch-mode": "cors",
        "sec-fetch-dest": "empty",
      }),
      options,
    ),
    await middleware(
      post("198.51.100.243", {
        [PAGE_BUILD_HEADER_NAME]: "51c025510e38b5c565cfef971c87abf3a9bd2736",
      }),
      options,
    ),
  ]) {
    expect([401, 429]).toContain(response.status);
  }
  expect(
    info.mock.calls.filter(
      ([message]) => message === OperationalOutcome.CREDENTIALLESS_SCRIPT_WRITE,
    ),
  ).toHaveLength(1);
  expect(
    warn.mock.calls
      .filter(([message]) => message === "API identity rejected in middleware")
      .map(([, meta]) => JSON.stringify(meta).includes("198.51.100.241")),
  ).not.toContain(true);
});

it("counts a credentialless write from a non-browser client and warns for our own stacks", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const warn = mock<EndpointLogger["warn"]>();
  const info = mock<EndpointLogger["info"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    warn,
    info,
  });
  const write = (userAgent: string, ip: string): NextRequest => {
    const base = apiRequestFromAddress("vibe/agent/ai-stream/stream", ip);
    base.headers.delete("cookie");
    base.headers.set("user-agent", userAgent);
    return new NextRequest(base.url, {
      method: "POST",
      headers: base.headers,
      body: "{}",
    });
  };

  // Prod 2026-12-11 03:16 j2vjoA_KH5zLqFn9: ai-stream POST from a datacenter
  // address, UA family "other", no cookie, Origin, Referer or fetch metadata.
  const scanner = await middleware(
    write("Mozilla/5.0", "198.51.100.151"),
    options,
  );
  expect(scanner.status).toBe(401);
  expect(errorResponseSchema.safeParse(await scanner.json()).success).toBe(
    true,
  );
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.CREDENTIALLESS_SCRIPT_WRITE,
    expect.objectContaining({
      route: "vibe/agent/ai-stream/stream",
      method: "POST",
      httpCaller: expect.objectContaining({ ip: "198.51.100.151" }),
    }),
  );

  // The native app and our Bun clients without identity stay visible.
  for (const [userAgent, ip] of [
    ["unbottled/12 CFNetwork/1490.0.4 Darwin/23.2.0", "198.51.100.152"],
    ["okhttp/4.12.0", "198.51.100.153"],
    ["Bun/1.3.4", "198.51.100.154"],
  ] as const) {
    expect((await middleware(write(userAgent, ip), options)).status).toBe(401);
  }
  // A browser user agent with Origin and fetch metadata is not this shape.
  const page = write(
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36",
    "198.51.100.155",
  );
  page.headers.set("origin", "https://example.test");
  page.headers.set("sec-fetch-site", "same-origin");
  page.headers.set("sec-fetch-mode", "cors");
  expect((await middleware(page, options)).status).toBe(401);

  expect(
    info.mock.calls.filter(
      ([message]) => message === OperationalOutcome.CREDENTIALLESS_SCRIPT_WRITE,
    ),
  ).toHaveLength(1);
  expect(
    warn.mock.calls.filter(
      ([message]) => message === "API identity rejected in middleware",
    ),
  ).toEqual(
    [
      "198.51.100.152",
      "198.51.100.153",
      "198.51.100.154",
      "198.51.100.155",
    ].map((ip) => [
      "API identity rejected in middleware",
      expect.objectContaining({
        httpCaller: expect.objectContaining({ ip }),
      }),
    ]),
  );
});

it("counts an API address opened in a browser tab without any cookie and still warns for a fetch", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const warn = mock<EndpointLogger["warn"]>();
  const info = mock<EndpointLogger["info"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    warn,
    info,
  });
  const firefox =
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0";
  const open = (ip: string, headers: Record<string, string>): NextRequest => {
    const base = apiRequestFromAddress("credits", ip);
    base.headers.delete("cookie");
    base.headers.set("user-agent", firefox);
    for (const [name, value] of Object.entries(headers)) {
      base.headers.set(name, value);
    }
    return base;
  };
  // Prod kocpdB: Firefox opening /api/en-GLOBAL/credits as a document.
  const tab = await middleware(
    open("198.51.100.241", {
      "sec-fetch-site": "none",
      "sec-fetch-mode": "navigate",
      "sec-fetch-dest": "document",
    }),
    options,
  );
  expect(tab.status).toBe(401);
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.API_ADDRESS_OPENED_WITHOUT_IDENTITY,
    expect.objectContaining({
      route: "credits",
      method: "GET",
      httpCaller: expect.objectContaining({ ip: "198.51.100.241" }),
    }),
  );
  expect(warn).not.toHaveBeenCalled();
  // The app's own fetch for the same address keeps its warning.
  const fetched = await middleware(
    open("198.51.100.242", {
      "sec-fetch-site": "same-origin",
      "sec-fetch-mode": "cors",
      "sec-fetch-dest": "empty",
    }),
    options,
  );
  expect(fetched.status).toBe(401);
  expect(warn).toHaveBeenCalledTimes(1);
  expect(warn).toHaveBeenCalledWith(
    "API identity rejected in middleware",
    expect.objectContaining({
      httpCaller: expect.objectContaining({ ip: "198.51.100.242" }),
    }),
  );
});

it("counts a browser-posing script replaying a session cookie that does not verify", async () => {
  useProxyAttestedCallers();
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const warn = mock<EndpointLogger["warn"]>();
  const info = mock<EndpointLogger["info"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    warn,
    info,
  });
  // Any key: the token state is read from the unverified payload.
  const expired = await new SignJWT({ id: crypto.randomUUID() })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt(Math.floor(Date.now() / 1000) - 7200)
    .setExpirationTime(Math.floor(Date.now() / 1000) - 3600)
    .sign(new TextEncoder().encode("not-the-session-secret-0123456789"));
  const chrome =
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";
  const withSessionCookie = (token: string, ip: string): NextRequest => {
    const incoming = request(
      `/api/${defaultLocale}/api-keys`,
      "GET",
      `${AUTH_TOKEN_COOKIE_NAME}=${token}`,
    );
    incoming.headers.set("x-forwarded-for", ip);
    incoming.headers.set(HTTP_CALLER_ADDRESS_HEADER, `ha-edge:${ip}`);
    return incoming;
  };
  // Prod _tYrq77lkma1gUnS 2026-12-07 22:39: Chrome user agent, a session
  // cookie and no lead cookie, no fetch metadata, accept-language or hints.
  const replay = withSessionCookie(expired, "198.51.100.234");
  replay.headers.set("user-agent", chrome);
  const replayResponse = await middleware(replay, options);
  expect(replayResponse.status).toBe(401);
  expect(
    errorResponseSchema.safeParse(await replayResponse.json()).success,
  ).toBe(true);

  // The same cookie from curl.
  const curl = withSessionCookie("not-a-token", "198.51.100.235");
  curl.headers.set("user-agent", "curl/8.11.1");
  expect((await middleware(curl, options)).status).toBe(401);

  // A browser sends fetch metadata: its refusal stays a warning.
  const browser = withSessionCookie(expired, "198.51.100.236");
  browser.headers.set("user-agent", chrome);
  browser.headers.set("sec-fetch-site", "same-origin");
  browser.headers.set("sec-fetch-mode", "cors");
  expect((await middleware(browser, options)).status).toBe(401);

  expect(
    info.mock.calls.filter(
      ([message]) =>
        message === OperationalOutcome.UNVERIFIED_SESSION_SCRIPT_READ,
    ),
  ).toEqual([
    [
      OperationalOutcome.UNVERIFIED_SESSION_SCRIPT_READ,
      expect.objectContaining({
        route: "api-keys",
        sessionTokenState: "expired",
        httpCaller: expect.objectContaining({ ip: "198.51.100.234" }),
      }),
    ],
    [
      OperationalOutcome.UNVERIFIED_SESSION_SCRIPT_READ,
      expect.objectContaining({
        sessionTokenState: "malformed",
        httpCaller: expect.objectContaining({ ip: "198.51.100.235" }),
      }),
    ],
  ]);
  expect(warn.mock.calls).toEqual([
    [
      "API identity rejected in middleware",
      expect.objectContaining({
        sessionTokenState: "expired",
        httpCaller: expect.objectContaining({ ip: "198.51.100.236" }),
      }),
    ],
  ]);
});

it("counts cookieless same-origin app reads after the browser cleared its cookies", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const warn = mock<EndpointLogger["warn"]>();
  const info = mock<EndpointLogger["info"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    warn,
    info,
  });
  const appPage = new URL(
    `/${defaultLocale}/threads/private`,
    coreEnv.NEXT_PUBLIC_APP_URL,
  ).href;
  function appRead(
    ip: string,
    withBuild: boolean,
    cookie?: string,
  ): NextRequest {
    const incoming = apiRequestFromAddress("credits", ip);
    incoming.headers.delete("cookie");
    if (cookie) {
      incoming.headers.set("cookie", cookie);
    }
    incoming.headers.set("user-agent", CHROME_131_CRAWLER_UA);
    incoming.headers.set("sec-fetch-site", "same-origin");
    incoming.headers.set("sec-fetch-mode", "cors");
    incoming.headers.set("sec-fetch-dest", "empty");
    incoming.headers.set("referer", appPage);
    if (withBuild) {
      incoming.headers.set(
        PAGE_BUILD_HEADER_NAME,
        "06b4ceccf8b30cf6f283225c40cafa5c8ff47234",
      );
    }
    return incoming;
  }

  const cleared = await middleware(appRead("203.0.113.141", true), options);
  expect(cleared.status).toBe(401);
  expect(cleared.headers.get("cache-control")).toBe("private, no-store");
  expect(errorResponseSchema.safeParse(await cleared.json()).success).toBe(
    true,
  );

  // Without the page build header the caller is not proven to be our page
  // after a cookie wipe: keep the warning.
  expect(
    (await middleware(appRead("203.0.113.142", false), options)).status,
  ).toBe(401);
  // A cookie the page writes from script (theme) without any of the lead,
  // auth or CSRF cookies is still our page without its identity (prod
  // CUkIka1o6I-MdYkE 2026-12-19 06:43: a mobile story page's client-log POST).
  expect(
    (await middleware(appRead("203.0.113.148", true, "theme=dark"), options))
      .status,
  ).toBe(401);

  // The same page's telemetry POST without any cookie (prod 2026-12-06 18:05,
  // CUkIka1o6I-MdYkE: Firefox web-vitals after the document set the cookie).
  const telemetry = new NextRequest(
    new URL(
      `/api/${defaultLocale}/analytics/web-vitals`,
      "https://example.test",
    ),
    { method: "POST", headers: appRead("203.0.113.144", true).headers },
  );
  expect((await middleware(telemetry, options)).status).toBe(401);

  // Same beacon when the page could not read its build id (prod 2026-12-09
  // 08:27, CUkIka1o6I: Edge): our document-lead header proves the client sent
  // it. Without either header it stays a warning.
  function beacon(ip: string, withDocumentLead: boolean): NextRequest {
    const headers = appRead(ip, false).headers;
    if (withDocumentLead) {
      headers.set(DOCUMENT_LEAD_HEADER, "cookie-set");
    }
    return new NextRequest(
      new URL(
        `/api/${defaultLocale}/analytics/web-vitals`,
        "https://example.test",
      ),
      { method: "POST", headers },
    );
  }
  expect(
    (await middleware(beacon("203.0.113.145", true), options)).status,
  ).toBe(401);
  expect(
    (await middleware(beacon("203.0.113.146", false), options)).status,
  ).toBe(401);

  // A client-log POST with the document receipt header alone (no build id,
  // no document-lead header, prod 2026-12-22 06:57 CUkIka1o6I-MdYkE) is also
  // proven to come from our own page after cookies were dropped.
  const receiptOnlyHeaders = appRead("203.0.113.149", false).headers;
  receiptOnlyHeaders.set(DOCUMENT_EDGE_REQUEST_HEADER, crypto.randomUUID());
  const receiptOnlyClientLog = new NextRequest(
    new URL(
      `/api/${defaultLocale}/vibe/logger/error-monitor/client-log`,
      "https://example.test",
    ),
    { method: "POST", headers: receiptOnlyHeaders },
  );
  expect((await middleware(receiptOnlyClientLog, options)).status).toBe(401);

  // Firefox reports mode "same-origin" for the page's lead-tracking beacon
  // (prod 2026-12-10 13:15, CUkIka1o6I-MdYkE): still our own page.
  const sameOriginModeHeaders = appRead("203.0.113.147", true).headers;
  sameOriginModeHeaders.set("sec-fetch-mode", "same-origin");
  sameOriginModeHeaders.set(DOCUMENT_LEAD_HEADER, "cookie-set");
  const sameOriginModeBeacon = new NextRequest(
    new URL(`/api/${defaultLocale}/leads/tracking`, "https://example.test"),
    { method: "POST", headers: sameOriginModeHeaders },
  );
  expect((await middleware(sameOriginModeBeacon, options)).status).toBe(401);

  expect(
    info.mock.calls.filter(
      ([message]) => message === OperationalOutcome.API_SESSION_COOKIES_CLEARED,
    ),
  ).toEqual([
    [
      OperationalOutcome.API_SESSION_COOKIES_CLEARED,
      expect.objectContaining({
        route: "credits",
        method: "GET",
        refererPage: "threads",
        telemetryEndpoint: null,
      }),
    ],
    [
      OperationalOutcome.API_SESSION_COOKIES_CLEARED,
      expect.objectContaining({
        route: "credits",
        httpCaller: expect.objectContaining({
          ip: "203.0.113.148",
          cookieHeaderPresent: true,
        }),
      }),
    ],
    [
      OperationalOutcome.API_SESSION_COOKIES_CLEARED,
      expect.objectContaining({
        method: "POST",
        telemetryEndpoint: "analytics/web-vitals",
      }),
    ],
    [
      OperationalOutcome.API_SESSION_COOKIES_CLEARED,
      expect.objectContaining({
        method: "POST",
        telemetryEndpoint: "analytics/web-vitals",
        httpCaller: expect.objectContaining({ ip: "203.0.113.145" }),
      }),
    ],
    [
      OperationalOutcome.API_SESSION_COOKIES_CLEARED,
      expect.objectContaining({
        method: "POST",
        telemetryEndpoint: "vibe/logger/error-monitor/client-log",
        httpCaller: expect.objectContaining({ ip: "203.0.113.149" }),
      }),
    ],
    [
      OperationalOutcome.API_SESSION_COOKIES_CLEARED,
      expect.objectContaining({
        method: "POST",
        telemetryEndpoint: "leads/tracking",
        httpCaller: expect.objectContaining({ ip: "203.0.113.147" }),
      }),
    ],
  ]);
  expect(warn.mock.calls).toEqual([
    [
      "API identity rejected in middleware",
      expect.objectContaining({
        httpCaller: expect.objectContaining({ ip: "203.0.113.142" }),
      }),
    ],
    [
      "API identity rejected in middleware",
      expect.objectContaining({
        httpCaller: expect.objectContaining({ ip: "203.0.113.146" }),
      }),
    ],
  ]);
});

it("counts a verified search crawler's leadless page reads instead of warning", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const info = mock<EndpointLogger["info"]>();
  const warn = mock<EndpointLogger["warn"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    info,
    warn,
  });
  // Prod reads the address the Bun proxy attested for the HA edge.
  const describe = httpRefusal.describeHttpCaller;
  spyOn(httpRefusal, "describeHttpCaller").mockImplementation(
    (incoming, identity) => ({
      ...describe(incoming, identity),
      ipSource: "ha-edge",
    }),
  );
  const googlebotUa =
    "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
  const renderRead = (ip: string): NextRequest => {
    const incoming = apiRequestFromAddress("credits", ip);
    incoming.headers.set("cookie", "consent=1");
    incoming.headers.set("user-agent", googlebotUa);
    incoming.headers.set("accept", "application/json");
    incoming.headers.set(PAGE_BUILD_HEADER_NAME, "rendered-page-build");
    incoming.headers.set(
      "referer",
      new URL(`/${defaultLocale}/story`, coreEnv.NEXT_PUBLIC_APP_URL).href,
    );
    return incoming;
  };
  // Google's published crawler range: verified without DNS.
  const verified = await middleware(renderRead("66.249.66.1"), options);
  expect(verified.status).toBe(401);
  expect(await verified.json()).toMatchObject({ error: "invalid_identity" });
  expect(
    info.mock.calls.filter(
      ([message]) => message === OperationalOutcome.VERIFIED_CRAWLER_API_READ,
    ),
  ).toEqual([
    [
      OperationalOutcome.VERIFIED_CRAWLER_API_READ,
      expect.objectContaining({
        route: "credits",
        method: "GET",
        crawler: "google",
        crawlerVerification: "cidr",
      }),
    ],
  ]);
  expect(warn).not.toHaveBeenCalled();

  // The same user agent from an address outside every crawler range is a
  // self-declared crawler: its page was served without a lead too.
  info.mockClear();
  expect((await middleware(renderRead("198.51.100.247"), options)).status).toBe(
    401,
  );
  expect(
    info.mock.calls.filter(
      ([message]) => message === OperationalOutcome.DECLARED_CRAWLER_API_READ,
    ),
  ).toEqual([
    [
      OperationalOutcome.DECLARED_CRAWLER_API_READ,
      expect.objectContaining({ route: "credits", crawler: "google" }),
    ],
  ]);
  expect(warn).not.toHaveBeenCalled();

  // A direct API hit without our page build id still warns.
  const direct = renderRead("198.51.100.248");
  direct.headers.delete(PAGE_BUILD_HEADER_NAME);
  expect((await middleware(direct, options)).status).toBe(401);
  expect(warn.mock.calls.map(([message]) => message)).toEqual([
    "API identity rejected in middleware",
  ]);
});

it("counts self-declared crawler page reads and keeps browsers as error rows", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const info = mock<EndpointLogger["info"]>();
  const warn = mock<EndpointLogger["warn"]>();
  const error = mock<EndpointLogger["error"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    info,
    warn,
    error,
  });
  const pageRead = (ip: string, userAgent: string): NextRequest => {
    const incoming = apiRequestFromAddress("credits", ip);
    incoming.headers.set("user-agent", userAgent);
    incoming.headers.set("accept", "application/json");
    incoming.headers.set(PAGE_BUILD_HEADER_NAME, "rendered-page-build");
    return incoming;
  };
  const crawler = await middleware(
    pageRead(
      "198.51.100.249",
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36",
    ),
    options,
  );
  expect(crawler.status).toBe(401);
  expect(
    info.mock.calls.filter(
      ([message]) => message === OperationalOutcome.DECLARED_CRAWLER_API_READ,
    ),
  ).toEqual([
    [
      OperationalOutcome.DECLARED_CRAWLER_API_READ,
      expect.objectContaining({ crawler: "headlesschrome" }),
    ],
  ]);
  expect(warn).not.toHaveBeenCalled();

  const browser = await middleware(
    pageRead(
      "198.51.100.250",
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    ),
    options,
  );
  expect(browser.status).toBe(401);
  expect(error.mock.calls.map(([message]) => message)).toEqual([
    "API identity rejected in middleware",
  ]);
});

it("classifies credentialless Chrome-Mobile reads carrying a forged app Referer without Sec-Fetch headers as scripts", async () => {
  useProxyAttestedCallers();
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const info = mock<EndpointLogger["info"]>();
  const warn = mock<EndpointLogger["warn"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    info,
    warn,
  });
  const appOrigin = new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin;
  const chromeMobileUa =
    "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";

  // Prod j2vjoA_KH5zLqFn9: GET analytics/web-vitals with forged app Referer,
  // chrome-mobile UA, no cookie, no Sec-Fetch-* metadata, no page build header.
  const webVitalsProbe = apiRequestFromAddress(
    "analytics/web-vitals",
    "198.51.100.251",
  );
  webVitalsProbe.headers.delete("cookie");
  webVitalsProbe.headers.set("user-agent", chromeMobileUa);
  webVitalsProbe.headers.set("referer", `${appOrigin}/en-GLOBAL/story`);
  expect((await middleware(webVitalsProbe, options)).status).toBe(401);

  // Prod j0n461orP0hAqWSU: GET private thread file with forged app Referer,
  // chrome-mobile UA, no cookie, no Sec-Fetch-* metadata, no page build header.
  const attachmentProbe = apiRequestFromAddress(
    `vibe/agent/chat/threads/files/${crypto.randomUUID()}/${crypto.randomUUID()}.png`,
    "198.51.100.252",
  );
  attachmentProbe.headers.delete("cookie");
  attachmentProbe.headers.set("user-agent", chromeMobileUa);
  attachmentProbe.headers.set("referer", `${appOrigin}/en-GLOBAL/threads`);
  expect((await middleware(attachmentProbe, options)).status).toBe(401);

  expect(warn).not.toHaveBeenCalled();
  expect(
    info.mock.calls.filter(
      ([message]) => message === OperationalOutcome.CREDENTIALLESS_SCRIPT_READ,
    ),
  ).toHaveLength(2);
});

it("classifies cookieless same-origin SPA POSTs carrying page build and app Origin/Referer as API_SESSION_COOKIES_CLEARED", async () => {
  useProxyAttestedCallers();
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const info = mock<EndpointLogger["info"]>();
  const warn = mock<EndpointLogger["warn"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    info,
    warn,
  });
  const appOrigin = new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin;
  const operaMobileUa =
    "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 OPR/86.0.0.0";

  // Prod 2026-12-14 uY7z3JUZO2vRi-a2: Opera Mobile tab with cookies blocked
  // submitted POST ai-stream/stream carrying our page build header and app Origin/Referer.
  const cookielessPost = new NextRequest(
    new URL(
      `/api/${defaultLocale}/vibe/agent/ai-stream/stream`,
      "https://example.test",
    ),
    {
      method: "POST",
      headers: {
        "x-request-id": "aeb56452-1916-4536-a390-45c93d87ad15",
        "x-forwarded-for": "198.51.100.253",
        [HTTP_CALLER_ADDRESS_HEADER]: "ha-edge:198.51.100.253",
        "user-agent": operaMobileUa,
        origin: appOrigin,
        referer: `${appOrigin}/en-GLOBAL/threads`,
        "sec-fetch-site": "same-origin",
        "sec-fetch-mode": "cors",
        "sec-fetch-dest": "empty",
        [PAGE_BUILD_HEADER_NAME]: "51c025510e38b5c565cfef971c87abf3a9bd2736",
      },
    },
  );
  const response = await middleware(cookielessPost, options);
  expect(response.status).toBe(401);
  expect(warn).not.toHaveBeenCalled();
  expect(
    info.mock.calls.filter(
      ([message]) => message === OperationalOutcome.API_SESSION_COOKIES_CLEARED,
    ),
  ).toEqual([
    [
      OperationalOutcome.API_SESSION_COOKIES_CLEARED,
      expect.objectContaining({
        route: "vibe/agent/ai-stream/stream",
        method: "POST",
        refererPage: "threads",
        userAgentShell: "browser",
        reportedDocumentLeadState: null,
        proxyCookieState: null,
      }),
    ],
  ]);
});

it("names the shell and the /track page on a cookieless referral redirect read (prod 12-19)", async () => {
  useProxyAttestedCallers();
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const info = mock<EndpointLogger["info"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    info,
  });
  const appOrigin = new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin;
  // An Android WebView opened a /track link; its leads/tracking GET and
  // web-vitals came back without any Cookie header.
  const trackRead = new NextRequest(
    new URL(
      `/api/${defaultLocale}/leads/tracking?ref=X`,
      "https://example.test",
    ),
    {
      method: "GET",
      headers: {
        "x-request-id": "36ab174a-68ae-48f0-ba30-023abf163c89",
        "x-forwarded-for": "198.51.100.254",
        [HTTP_CALLER_ADDRESS_HEADER]: "ha-edge:198.51.100.254",
        "user-agent":
          "Mozilla/5.0 (Linux; Android 14; K; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36",
        referer: `${appOrigin}/en-IN/track?ref=X`,
        "sec-fetch-site": "same-origin",
        "sec-fetch-mode": "cors",
        "sec-fetch-dest": "empty",
        [PAGE_BUILD_HEADER_NAME]: "51c025510e38b5c565cfef971c87abf3a9bd2736",
      },
    },
  );
  expect((await middleware(trackRead, options)).status).toBe(401);
  expect(
    info.mock.calls.filter(
      ([message]) => message === OperationalOutcome.API_SESSION_COOKIES_CLEARED,
    ),
  ).toEqual([
    [
      OperationalOutcome.API_SESSION_COOKIES_CLEARED,
      expect.objectContaining({
        route: "leads/tracking",
        refererPage: "track",
        userAgentShell: "android-webview",
      }),
    ],
  ]);
});

it("counts a Chrome-posing fetch with a lone Sec-Fetch-Mode as a script write", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const warn = mock<EndpointLogger["warn"]>();
  const info = mock<EndpointLogger["info"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    warn,
    info,
  });
  // Prod j2vjoA_KH5zLqFn9 2026-12-19 17:48: Node/undici fetch with a Chrome
  // user agent and a copied app Origin/Referer; undici adds
  // `sec-fetch-mode: cors` alone, which no browser sends without
  // Sec-Fetch-Site and client hints.
  const scripted = apiRequestFromAddress(
    "vibe/agent/models/uncensored-consent",
    "198.51.100.231",
  );
  const post = new NextRequest(scripted.url, {
    method: "POST",
    headers: scripted.headers,
    body: "{}",
  });
  post.headers.delete("cookie");
  post.headers.set(
    "user-agent",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  );
  post.headers.set("origin", "https://example.test");
  post.headers.set("referer", "https://example.test/en-GLOBAL/threads");
  post.headers.set("accept-language", "en-US,en;q=0.9");
  post.headers.set("sec-fetch-mode", "cors");
  const refused = await middleware(post, options);
  expect(refused.status).toBe(401);
  expect(
    info.mock.calls.filter(
      ([message]) => message === OperationalOutcome.CREDENTIALLESS_SCRIPT_WRITE,
    ),
  ).toHaveLength(1);
  expect(
    warn.mock.calls.filter(
      ([message]) => message === "API identity rejected in middleware",
    ),
  ).toEqual([]);
});

it("counts a Safari-posing read without Accept-Language as a script and keeps old Safari a browser", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const warn = mock<EndpointLogger["warn"]>();
  const info = mock<EndpointLogger["info"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    warn,
    info,
  });
  const iphoneSafari15 =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 15_8 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6.6 Mobile/15E148 Safari/604.1";
  const read = (ip: string, acceptLanguage: string | null): NextRequest => {
    const incoming = apiRequestFromAddress(
      "vibe/agent/models/uncensored-consent",
      ip,
    );
    incoming.headers.delete("cookie");
    incoming.headers.set("user-agent", iphoneSafari15);
    incoming.headers.set("accept", "*/*");
    if (acceptLanguage) {
      incoming.headers.set("accept-language", acceptLanguage);
    }
    return incoming;
  };
  const scriptReads = (): number =>
    info.mock.calls.filter(
      ([message]) => message === OperationalOutcome.CREDENTIALLESS_SCRIPT_READ,
    ).length;
  // Prod j2vjoA_KH5zLqFn9 2026-12-19 18:57: iPhone Safari user agent, no
  // Accept-Language, Origin, Referer, cookies or page build header.
  expect((await middleware(read("198.51.100.232", null), options)).status).toBe(
    401,
  );
  expect(scriptReads()).toBe(1);
  expect(
    warn.mock.calls.filter(
      ([message]) => message === "API identity rejected in middleware",
    ),
  ).toEqual([]);
  // Safari 15 sends no fetch metadata either, but always Accept-Language:
  // it stays on the browser path.
  await middleware(read("198.51.100.233", "de-DE,de;q=0.9"), options);
  expect(scriptReads()).toBe(1);
});

it("counts a cookieless navigation POST that carries our Origin as a script", async () => {
  useProxyAttestedCallers();
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const warn = mock<EndpointLogger["warn"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    warn,
  });
  // Prod kocpdBQHdS7wnHlw 2027-01-02: "opened from the address bar" with our
  // Origin and no Referer, which no browser sends.
  const post = apiRequestFromAddress(
    "vibe/agent/ai-stream/stream",
    "198.51.100.235",
  );
  post.headers.delete("cookie");
  post.headers.set(
    "user-agent",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36",
  );
  post.headers.set("accept", "application/json");
  post.headers.set("accept-language", "en-US,en;q=0.9");
  post.headers.set("sec-ch-ua", '"Chromium";v="141"');
  post.headers.set("origin", coreEnv.NEXT_PUBLIC_APP_URL);
  post.headers.set("sec-fetch-site", "none");
  post.headers.set("sec-fetch-mode", "navigate");
  post.headers.set("sec-fetch-dest", "document");
  const response = await middleware(
    new NextRequest(post.url, {
      method: "POST",
      headers: post.headers,
      body: "{}",
    }),
    options,
  );
  expect(response.status).toBe(401);
  expect(
    warn.mock.calls.filter(
      ([message]) => message === "API identity rejected in middleware",
    ),
  ).toEqual([]);
});

it("answers a script-shaped signup refusal with the public API and records its signals", async () => {
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const warn = mock<EndpointLogger["warn"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    warn,
  });
  // prod uY7z3JUZO2vRi-a2: Chrome UA, full Sec-Fetch and Origin, but no
  // client hints, Accept-Language, cookie or build header.
  const signup = (acceptLanguage: boolean): ReturnType<typeof request> => {
    const post = apiRequestFromAddress("user/public/signup", "198.51.100.231");
    post.headers.delete("cookie");
    post.headers.set(
      "user-agent",
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36",
    );
    post.headers.set("origin", "https://example.test");
    post.headers.set("referer", "https://example.test/en-GLOBAL/signup");
    post.headers.set("sec-fetch-site", "same-origin");
    post.headers.set("sec-fetch-mode", "cors");
    post.headers.set("sec-fetch-dest", "empty");
    if (acceptLanguage) {
      post.headers.set("accept-language", "en-US,en;q=0.9");
      post.headers.set("sec-ch-ua", '"Chromium";v="141"');
    }
    return new NextRequest(post.url, {
      method: "POST",
      headers: post.headers,
      body: "{}",
    });
  };

  const scripted = await middleware(signup(false), options);
  expect(scripted.status).toBe(401);
  const scriptedBody = JSON.stringify(await scripted.json());
  expect(scriptedBody).toContain("/docs/api");
  expect(scriptedBody).not.toContain("/tools");

  // Every browser signal present: the plain auth answer stays.
  const browserShaped = await middleware(signup(true), options);
  expect(browserShaped.status).toBe(401);
  expect(JSON.stringify(await browserShaped.json())).not.toContain("/docs/api");

  const evidence = warn.mock.calls
    .filter(([message]) => message === "API identity rejected in middleware")
    .map(([, metadata]) =>
      metadata && typeof metadata === "object" && !Array.isArray(metadata)
        ? Object.entries(metadata).find(
            ([key]) => key === "occurrenceEvidence",
          )?.[1]
        : undefined,
    );
  expect(evidence).toEqual([
    expect.objectContaining({
      fetch: "same-origin/cors/empty",
      acceptLanguage: false,
      clientHints: false,
      buildHeader: false,
      cookie: false,
    }),
    expect.objectContaining({ acceptLanguage: true, clientHints: true }),
  ]);
  expect(JSON.stringify(evidence)).not.toContain("198.51.100.231");
});

it("logs an error when a page is still refused after it asked for a new identity", async () => {
  useProxyAttestedCallers();
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const info = mock<EndpointLogger["info"]>();
  const error = mock<EndpointLogger["error"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    info,
    error,
  });
  const appOrigin = new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin;
  const pageCall = (renewed: boolean): NextRequest => {
    const call = apiRequestFromAddress("credits", "192.0.2.201");
    call.headers.delete("cookie");
    call.headers.set(
      "user-agent",
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36",
    );
    call.headers.set("accept", "application/json");
    call.headers.set("sec-fetch-site", "same-origin");
    call.headers.set("sec-fetch-mode", "cors");
    call.headers.set("referer", `${appOrigin}/${defaultLocale}/threads`);
    call.headers.set(PAGE_BUILD_HEADER_NAME, "rendered-page-build");
    if (renewed) {
      call.headers.set(IDENTITY_RENEWED_HEADER, "1");
    }
    return call;
  };

  expect((await middleware(pageCall(false), options)).status).toBe(401);
  // The visitor cookie alone is gone and the CSRF cookie still arrives: the
  // page heals itself the same way (prod 2027-01-01 18:37, a new visitor
  // 200 ms after the refusals).
  const csrfOnly = pageCall(false);
  csrfOnly.headers.set(
    "cookie",
    `${CSRF_TOKEN_COOKIE_NAME}=${"a".repeat(32)}`,
  );
  expect((await middleware(csrfOnly, options)).status).toBe(401);
  expect(info).toHaveBeenCalledTimes(2);
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.API_SESSION_COOKIES_CLEARED,
    expect.anything(),
  );
  expect(error).not.toHaveBeenCalled();

  expect((await middleware(pageCall(true), options)).status).toBe(401);
  expect(error).toHaveBeenCalledWith(
    "API identity rejected in middleware",
    expect.objectContaining({
      refusalDetail: expect.objectContaining({
        ownClientRefused: true,
        identityRenewed: true,
      }),
    }),
  );
});

it("counts identity refusals of foreign documents and keeps those of our own page as error rows", async () => {
  useProxyAttestedCallers();
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const info = mock<EndpointLogger["info"]>();
  const warn = mock<EndpointLogger["warn"]>();
  const error = mock<EndpointLogger["error"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    info,
    warn,
    error,
  });
  const appOrigin = new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin;
  const chrome =
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36";
  const send = async (
    ip: string,
    method: string,
    route: string,
    headers: Record<string, string>,
  ): Promise<number> =>
    (
      await middleware(
        new NextRequest(
          new URL(`/api/${defaultLocale}/${route}`, "https://example.test"),
          {
            method,
            headers: {
              "x-request-id": crypto.randomUUID(),
              "x-forwarded-for": ip,
              [HTTP_CALLER_ADDRESS_HEADER]: `ha-edge:${ip}`,
              "user-agent": chrome,
              "accept-language": "en-US",
              ...headers,
            },
          },
        ),
        options,
      )
    ).status;
  const foreignDocument = {
    origin: "null",
    "sec-fetch-site": "cross-site",
    "sec-fetch-mode": "cors",
    "sec-fetch-dest": "empty",
  };
  // Prod j2vjoA_KH5zLqFn9 and j0n461orP0hAqWSU 2026-12-25.
  expect(
    await send("203.0.113.201", "POST", "credits/purchase", foreignDocument),
  ).toBe(401);
  expect(
    await send(
      "203.0.113.202",
      "GET",
      "vibe/agent/chat/threads/files/00000000-0000-4000-8000-000000000001/00000000-0000-4000-8000-000000000002.jpeg",
      foreignDocument,
    ),
  ).toBe(401);
  // Prod uY7z3JUZO2vRi-a2 2026-12-22: the document receipt, no build id.
  expect(
    await send("203.0.113.203", "POST", "vibe/agent/ai-stream/stream", {
      origin: appOrigin,
      referer: `${appOrigin}/en-GLOBAL/threads`,
      "sec-ch-ua": '"Chromium";v="158"',
      "sec-fetch-site": "same-origin",
      "sec-fetch-mode": "cors",
      "sec-fetch-dest": "empty",
      [DOCUMENT_EDGE_REQUEST_HEADER]: crypto.randomUUID(),
    }),
  ).toBe(401);
  // Prod j2vjoA_KH5zLqFn9 2026-12-25 02:41: Sec-Fetch headers stripped.
  expect(
    await send("203.0.113.204", "POST", "vibe/agent/ai-stream/stream", {
      origin: appOrigin,
      referer: `${appOrigin}/en-GLOBAL/threads`,
      "sec-ch-ua": '"Chromium";v="158"',
      [PAGE_BUILD_HEADER_NAME]: "51c025510e38b5c565cfef971c87abf3a9bd2736",
    }),
  ).toBe(401);
  expect(warn).not.toHaveBeenCalled();
  const outcomes = info.mock.calls.map(([message]) => message);
  expect(outcomes).toContain(
    OperationalOutcome.FOREIGN_DOCUMENT_SCRIPT_REJECTED,
  );
  expect(outcomes).toContain(
    OperationalOutcome.EXTERNAL_FETCHER_ATTACHMENT_REFUSED,
  );
  expect(outcomes).not.toContain(
    OperationalOutcome.API_SESSION_COOKIES_CLEARED,
  );
  // Who was turned away is part of the counted refusal.
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.FOREIGN_DOCUMENT_SCRIPT_REJECTED,
    expect.objectContaining({
      [OUTCOME_DIMENSION_KEY]: "refused: chrome, foreign-document",
    }),
  );
  // Both requests of our own page stay errors that explain themselves.
  expect(error).toHaveBeenCalledTimes(2);
  for (const signals of [
    { documentReceiptPresent: true, pageBuildPresent: false },
    { documentReceiptPresent: false, pageBuildPresent: true },
  ]) {
    expect(error).toHaveBeenCalledWith(
      "API identity rejected in middleware",
      expect.objectContaining({
        reason: "missing",
        path: expect.stringContaining("ai-stream/stream"),
        refusalDetail: expect.objectContaining({
          ownClientRefused: true,
          userAgentShell: "browser",
          requestSignals: expect.objectContaining(signals),
        }),
      }),
    );
  }
});

it("counts a preview bot opening a shared Cortex download link", async () => {
  useProxyAttestedCallers();
  const logger = serverLogger.createEndpointLogger(false, defaultLocale);
  const warn = mock<EndpointLogger["warn"]>();
  const info = mock<EndpointLogger["info"]>();
  spyOn(serverLogger, "createEndpointLogger").mockReturnValue({
    ...logger,
    warn,
    info,
  });
  // Prod j2vjoA 2027-01-02: a messenger fetching a shared file link.
  const preview = request(
    `/api/${defaultLocale}/vibe/agent/cortex/read?path=%2Fdocuments%2Fa.pdf&download=true`,
    "GET",
    "consent=1",
  );
  preview.headers.set("user-agent", "TelegramBot (like TwitterBot)");
  preview.headers.set(HTTP_CALLER_ADDRESS_HEADER, "ha-edge:192.0.2.231");
  preview.headers.set("x-forwarded-for", "192.0.2.231");

  expect((await middleware(preview, options)).status).toBe(401);
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.EXTERNAL_FETCHER_ATTACHMENT_REFUSED,
    expect.objectContaining({ method: "GET" }),
  );
  expect(warn).not.toHaveBeenCalled();
});

it("serves a page to curl or wget without creating a visitor", async () => {
  const provision = spyOn(leadOps, "createAnonymousLead");
  for (const userAgent of ["curl/8.14.1", "Wget/1.21.4"]) {
    const request = new NextRequest(
      `${coreEnv.NEXT_PUBLIC_APP_URL}/en-US/threads/public`,
      { headers: { "user-agent": userAgent, accept: "*/*" } },
    );
    const response = await createLeadId(request, defaultLocale);
    expect(response.cookies.get(LEAD_ID_COOKIE_NAME)).toBeUndefined();
    expect(response.status).toBe(200);
  }
  expect(provision).not.toHaveBeenCalled();
});
