import { isIP } from "node:net";

import type { ErrorResponseType } from "../core/route/response.schema";
import type { EndpointLogger, LoggerMetadata } from "./types";

export const SECURITY_REJECTION_DETAIL_KEY = "securityRejectionDetail";
export const HTTP_VALIDATION_DETAIL_KEY = "httpValidationDetail";
export const SECURITY_REJECTION_MESSAGE =
  "[Security] Malformed or unauthorized input rejected";

/** Prefer the edge's forwarded client address. Never accept header text as an IP. */
export function securityClientIp(
  headers: Headers,
  peerAddress?: string,
): string | null {
  const candidates = [
    headers.get("x-forwarded-for")?.split(",", 1)[0]?.trim(),
    headers.get("x-real-ip")?.trim(),
    peerAddress,
  ];
  return (
    candidates.find((candidate) => candidate && isIP(candidate) !== 0) ?? null
  );
}

/** Log names of rejected inputs, never the submitted values. */
export function logSecurityRejection(
  logger: EndpointLogger,
  detail: {
    endpoint: string;
    reason: string;
    keys: readonly string[];
    ip: string | null;
    requestId?: string;
  },
): void {
  const keys = [
    ...new Set(
      detail.keys
        .slice(0, 20)
        .map((key) =>
          /^[a-z\d_.[\]-]{1,96}$/i.test(key) ? key : "[invalid-key]",
        ),
    ),
  ];
  logger.warn(SECURITY_REJECTION_MESSAGE, {
    [SECURITY_REJECTION_DETAIL_KEY]: { ...detail, keys },
  });
}

const httpRejectionContext = new WeakMap<
  EndpointLogger,
  { ip: string | null; describeRequest?: () => LoggerMetadata }
>();
const loggedRejections = new WeakSet<ErrorResponseType>();

export function setHttpSecurityContext(
  logger: EndpointLogger,
  headers: Headers,
  describeRequest?: () => LoggerMetadata,
): void {
  httpRejectionContext.set(logger, {
    ip: securityClientIp(headers),
    describeRequest,
  });
}

export function httpValidationEvidence(
  logger: EndpointLogger,
  disposition?: "rejected" | "forwarded",
): {
  [HTTP_VALIDATION_DETAIL_KEY]?: LoggerMetadata;
} {
  const describeRequest = httpRejectionContext.get(logger)?.describeRequest;
  if (!describeRequest) {
    return {};
  }
  const request = describeRequest();
  return {
    [HTTP_VALIDATION_DETAIL_KEY]: disposition
      ? { request, disposition }
      : request,
  };
}

/** These are internal authorization fields. A route can explicitly declare one. */
export function isAuthorityKey(key: string): boolean {
  return /^(?:providedUser|isAdmin|superAdmin|__proto__)$/i.test(key);
}

export function logRejectedAuthorityKeys(
  logger: EndpointLogger,
  endpoint: string,
  unknownKeys: readonly string[],
  error: ErrorResponseType,
): ErrorResponseType | null {
  const context = httpRejectionContext.get(logger);
  if (!context || !unknownKeys.some(isAuthorityKey)) {
    return null;
  }

  logSecurityRejection(logger, {
    endpoint,
    reason: "unexpected-authority-keys",
    keys: unknownKeys.filter(isAuthorityKey),
    ip: context.ip,
  });
  loggedRejections.add(error);
  return error;
}

export function hasLoggedSecurityRejection(error: ErrorResponseType): boolean {
  return loggedRejections.has(error);
}
