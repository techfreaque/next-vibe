import { createHash } from "node:crypto";

import type { NextRequest } from "next-vibe/ui/lib/request";

import {
  AUTH_TOKEN_COOKIE_NAME,
  BEARER_LEAD_ID_SEPARATOR,
  LEAD_ID_COOKIE_NAME,
} from "@/env/constants";

import type { CountryLanguage } from "../core/i18n/core/config";
import { serverSystemEnv } from "../platforms/web/env";
import { userAgentFamily } from "./client-context";
import {
  forwardedHttpClientIp,
  readProxyCallerAddress,
} from "./http-client-address";
import { PAGE_BUILD_HEADER_NAME, readPageBuildId } from "./page-build-header";
import type { EndpointLogger, LoggerMetadata } from "./types";

const ID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const SESSION_JWT = /^[\w-]+\.[\w-]+\.[\w-]+$/;
const SERVER_GROUP = Symbol.for("next-vibe.logger.http-refusal-group");

type CallerIdentity = { userId: string | null; leadId: string | null };
export type HttpCaller = CallerIdentity & {
  ip: string | null;
  ipSource: "ha-edge" | "proxy-peer" | "unavailable" | "forwarded";
  presentedLeadId: string | null;
  userAgentFamily: string;
  cookieHeaderPresent: boolean;
  sessionCookiePresent: boolean;
  leadCookiePresent: boolean;
  authorizationPresent: boolean;
  reportedPageBuildId: string | null;
};
export type HttpRefusalLog = {
  [SERVER_GROUP]: string;
  httpRefusalGroup: string;
  httpRefusalClass: string;
  httpCaller: HttpCaller;
};

function loggableId(value: string | undefined | null): string | null {
  return value && ID.test(value) ? value.toLowerCase() : null;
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
  return {
    ip: address.ip,
    ipSource: address.ipSource,
    userId: loggableId(identity?.userId),
    leadId: loggableId(identity?.leadId),
    // A cookie alone is an assertion, even if its format is valid.
    presentedLeadId: loggableId(leadCookie),
    userAgentFamily: userAgentFamily(request.headers.get("user-agent")),
    cookieHeaderPresent: request.headers.has("cookie"),
    sessionCookiePresent: request.cookies.has(AUTH_TOKEN_COOKIE_NAME),
    leadCookiePresent: request.cookies.has(LEAD_ID_COOKIE_NAME),
    authorizationPresent: request.headers.has("authorization"),
    reportedPageBuildId: readPageBuildId(
      request.headers.get(PAGE_BUILD_HEADER_NAME),
    ),
  };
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
  cohort?: "bot-telemetry" | "source-ip",
  /**
   * Stable request shape (route, reason, client family). When given it
   * replaces the caller in the group, so one refusal class on one route is one
   * row however many callers hit it. The caller stays in the stored sample.
   */
  shape?: readonly (string | number | boolean | null)[],
): HttpRefusalLog {
  const callerKey =
    shape !== undefined && cohort === undefined
      ? ["shape", ...shape]
      : cohort === "bot-telemetry"
      ? ["bot-telemetry"]
      : cohort === "source-ip"
        ? ["ip", caller.ip]
        : caller.userId
          ? ["user", caller.userId]
          : caller.leadId
            ? ["lead", caller.leadId]
            : caller.ip
              ? ["ip", caller.ip]
              : ["unattributed", caller.userAgentFamily];
  const group = createHash("sha256")
    .update(JSON.stringify(["http-refusal", refusalClass, callerKey]))
    .digest("base64url")
    .slice(0, 16);
  return {
    [SERVER_GROUP]: group,
    httpRefusalGroup: group,
    httpRefusalClass: refusalClass,
    httpCaller: caller,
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
