import { isIP } from "node:net";

import type { NextRequest } from "next-vibe/ui/lib/request";

import type { CountryLanguage } from "../core/i18n/core/config";
import type { ErrorResponseType } from "../core/route/response.schema";
import { copyToolRefusalEvidence } from "../core/route/tool-refusal-evidence";
import { forwardedHttpClientIp } from "./http-client-address";
import {
  describeHttpCaller,
  type HttpCaller,
  type HttpRefusalLog,
  httpRefusalMetadata,
  refusalOccurrenceEvidence,
  verifyHttpCallerSession,
} from "./http-refusal";
import {
  refusedDimension,
  setRefusedDimensionSource,
} from "./outcome-dimension";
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
  return (
    forwardedHttpClientIp(headers) ??
    (peerAddress && isIP(peerAddress) !== 0 ? peerAddress : null)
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
    inputSource?: "query-string" | "request-body" | "schema";
    unsafeKeyCount?: number;
    authorityKeyCount?: number;
    frameValidation?: "json" | "schema" | "unsafe-key";
    channelKeyMismatch?: "endpoint" | "path-params" | "request-data";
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
    ...httpRefusalForLogger(logger, detail.reason),
    [SECURITY_REJECTION_DETAIL_KEY]: { ...detail, keys },
  });
}

type HttpRequestBodyEvidence = {
  contentTypeFamily: "multipart" | "urlencoded" | "json" | "other" | "none";
  contentLength: number | null;
  bodyStreamPresent: boolean;
  receivedBytes: number | null;
  receivedCharacters: number | null;
  parsedShape: "empty" | "record" | "array" | "null" | "primitive";
};

type HttpGuestAuthReason =
  | "no-session-token"
  | "token-verification-failed"
  | "web-session-invalid"
  | "web-session-unavailable"
  | "suspended-account"
  | "authentication-failed";

const httpRejectionContext = new WeakMap<
  EndpointLogger,
  {
    headers: Headers;
    request?: NextRequest;
    describeRequest?: () => LoggerMetadata;
    bodyEvidence?: HttpRequestBodyEvidence;
    identity?: { userId: string | null; leadId: string | null };
    identityResolved?: boolean;
    guestAuthReason?: HttpGuestAuthReason;
  }
>();
interface HttpFailureSource {
  stage:
    | "authentication"
    | "endpoint-access"
    | "credit-precheck"
    | "request-validation"
    | "handler-result"
    | "handler-deadline"
    | "handler-exception"
    | "response-validation"
    | "credit-settlement";
  denialCode?: string;
  evidence?: LoggerMetadata;
}

declare global {
  var __vibeHttpFailureSources: WeakMap<WeakKey, HttpFailureSource> | undefined;
  var __vibeFailureQuotes: WeakMap<WeakKey, readonly string[]> | undefined;
  var __vibeReportedHttpRefusals: WeakSet<WeakKey> | undefined;
}

// Endpoint handlers and the AI loop can load different bundles in the same
// process. They must resolve the same private source for the returned error.
const httpFailureSources = (globalThis.__vibeHttpFailureSources ??= new WeakMap<
  WeakKey,
  HttpFailureSource
>());
// Apart from the source, which callers log as a whole.
const failureQuotes = (globalThis.__vibeFailureQuotes ??= new WeakMap<
  WeakKey,
  readonly string[]
>());
const reportedRefusals = (globalThis.__vibeReportedHttpRefusals ??=
  new WeakSet());

/**
 * Preserve private failure evidence for an HTTP or in-process tool call.
 * `quotedTexts`: what the message quotes from the person's own files, so that
 * the caller can read it and no log keeps it.
 */
export function withRouteFailureSource(
  error: ErrorResponseType,
  stage: HttpFailureSource["stage"],
  denialCode?: string,
  evidence?: LoggerMetadata,
  quotedTexts?: readonly string[],
): ErrorResponseType {
  if (httpFailureSources.has(error)) {
    return error;
  }
  // Copy the result so two requests can safely return the same error.
  const result = { ...error };
  copyToolRefusalEvidence(error, result);
  httpFailureSources.set(result, {
    stage,
    denialCode,
    ...(evidence ? { evidence } : {}),
  });
  if (quotedTexts) {
    failureQuotes.set(result, quotedTexts);
  }
  if (reportedRefusals.has(error)) {
    reportedRefusals.add(result);
  }
  return result;
}

export function httpFailureSource(
  error: WeakKey,
): HttpFailureSource | undefined {
  return httpFailureSources.get(error);
}

/** The message of a failure as a log may keep it: without quoted private text. */
export function failureMessageForLog(error: WeakKey, message: string): string {
  // Longest first: a short quote can be a part of a longer one.
  return [...(failureQuotes.get(error) ?? [])]
    .filter((quoted) => quoted !== "")
    .toSorted((a, b) => b.length - a.length)
    .reduce((text, quoted) => text.replaceAll(quoted, "[redacted]"), message);
}

/** Preserve route evidence when an in-process validator copies the result. */
export function copyHttpFailureSource(from: WeakKey, to: WeakKey): void {
  copyToolRefusalEvidence(from, to);
  if (reportedRefusals.has(from)) {
    reportedRefusals.add(to);
  }
  const source = httpFailureSources.get(from);
  if (source && !httpFailureSources.has(to)) {
    httpFailureSources.set(to, source);
    const quotes = failureQuotes.get(from);
    if (quotes) {
      failureQuotes.set(to, quotes);
    }
  }
}

export function setHttpSecurityContext(
  logger: EndpointLogger,
  headers: Headers,
  describeRequest?: () => LoggerMetadata,
  request?: NextRequest,
): void {
  httpRejectionContext.set(logger, {
    headers,
    describeRequest,
    request,
  });
  setRefusedDimensionSource(logger, () => {
    const caller = httpCallerForLogger(logger);
    return caller ? refusedDimension(caller) : undefined;
  });
}

export function setHttpRefusalIdentity(
  logger: EndpointLogger,
  identity: { userId: string | null; leadId: string | null },
): void {
  const context = httpRejectionContext.get(logger);
  if (context) {
    context.identity = identity;
    context.identityResolved = true;
  }
}

export function setHttpRequestBodyEvidence(
  logger: EndpointLogger,
  evidence: HttpRequestBodyEvidence,
): void {
  const context = httpRejectionContext.get(logger);
  if (context) {
    context.bodyEvidence = evidence;
  }
}

/** Record the stage that produced a guest identity, without credential data. */
export function setHttpGuestAuthReason(
  logger: EndpointLogger,
  reason: HttpGuestAuthReason,
): void {
  const context = httpRejectionContext.get(logger);
  if (context?.request) {
    context.guestAuthReason = reason;
  }
}

export async function resolveHttpRefusalIdentity(
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<void> {
  const context = httpRejectionContext.get(logger);
  if (context?.request && !context.identityResolved) {
    context.identityResolved = true;
    context.identity = await verifyHttpCallerSession(
      context.request,
      logger,
      locale,
    );
  }
}

export function httpCallerForLogger(
  logger: EndpointLogger,
): HttpCaller | undefined {
  const context = httpRejectionContext.get(logger);
  return context?.request
    ? describeHttpCaller(context.request, context.identity)
    : undefined;
}

export function httpRefusalOccurrenceForLogger(
  logger: EndpointLogger,
  caller: HttpCaller,
  failure: {
    stage: string | null;
    endpointPath?: string;
    method?: string;
    source?: HttpFailureSource;
  },
  headers?: Headers,
): Record<string, string | number | boolean | null> {
  const context = httpRejectionContext.get(logger);
  const body = context?.bodyEvidence;
  const rawEvidence = failure.source?.evidence;
  const evidence =
    rawEvidence !== null && typeof rawEvidence === "object"
      ? rawEvidence
      : undefined;
  const reason =
    failure.source?.denialCode === "cortex-read-target-not-found" &&
    evidence &&
    "reason" in evidence
      ? evidence.reason
      : undefined;
  const workspaceLink =
    failure.source?.denialCode === "cortex-read-target-not-found" &&
    evidence &&
    "workspaceLink" in evidence
      ? evidence.workspaceLink
      : undefined;
  const threadTargetTag =
    evidence && "threadTargetTag" in evidence
      ? evidence.threadTargetTag
      : undefined;
  const recordTargetTag =
    evidence && "recordTargetTag" in evidence
      ? evidence.recordTargetTag
      : undefined;
  return {
    ...refusalOccurrenceEvidence(caller, headers ?? context?.headers),
    stage: failure.stage,
    endpointPath: failure.endpointPath ?? null,
    method: context?.request?.method ?? failure.method ?? null,
    denialCode: failure.source?.denialCode ?? null,
    queryParamCount: context?.request?.nextUrl.searchParams.size ?? null,
    ...(typeof reason === "string" && { decisionReason: reason }),
    ...((workspaceLink === "matches" ||
      workspaceLink === "differs" ||
      workspaceLink === "absent") && { workspaceLink }),
    ...(typeof threadTargetTag === "string" &&
      /^[0-9a-f]{16}$/u.test(threadTargetTag) && { threadTargetTag }),
    ...(typeof recordTargetTag === "string" &&
      /^[A-Za-z0-9_-]{16}$/u.test(recordTargetTag) && { recordTargetTag }),
    ...catalogMissOccurrenceEvidence(failure.source),
    ...(body && {
      bodyType: body.contentTypeFamily,
      bodyShape: body.parsedShape,
      bodyStreamPresent: body.bodyStreamPresent,
      declaredBodyBytes: body.contentLength,
      receivedBodyBytes: body.receivedBytes,
    }),
  };
}

/** Keep the lookup and syntax evidence for each miss without the submitted name. */
export function catalogMissOccurrenceEvidence(
  source: HttpFailureSource | undefined,
): Record<string, string | number | boolean> {
  const evidence = source?.evidence;
  if (
    source?.denialCode !== "tool-route-not-in-local-catalog" ||
    evidence === null ||
    typeof evidence !== "object" ||
    Array.isArray(evidence)
  ) {
    return {};
  }
  const receipt: Record<string, string | number | boolean> = {};
  const fields = new Map<string, LoggerMetadata>(Object.entries(evidence));
  const requestedToolTag = fields.get("requestedToolTag");
  const requestedToolLength = fields.get("requestedToolLength");
  const lookupSource = fields.get("lookupSource");
  const closestTools = fields.get("closestTools");
  if (
    typeof requestedToolTag === "string" &&
    /^[0-9a-f]{16}$/u.test(requestedToolTag)
  ) {
    receipt.requestedToolTag = requestedToolTag;
  }
  if (
    typeof requestedToolLength === "number" &&
    Number.isSafeInteger(requestedToolLength) &&
    requestedToolLength >= 0
  ) {
    receipt.requestedToolLength = requestedToolLength;
  }
  if (
    lookupSource === "preloaded-miss" ||
    lookupSource === "generated-registry"
  ) {
    receipt.lookupSource = lookupSource;
  }
  const namesInName = fields.get("registeredNamesInName");
  if (typeof namesInName === "string" && namesInName) {
    receipt.registeredNamesInName = namesInName;
  }
  if (Array.isArray(closestTools)) {
    receipt.catalogCandidateCount = closestTools.length;
  }
  for (const key of [
    "requestedToolHadOuterSpace",
    "requestedToolHasWhitespace",
    "requestedToolHasBrace",
    "requestedToolHasAngleBracket",
    "requestedToolHasSlash",
  ]) {
    const value = fields.get(key);
    if (typeof value === "boolean") {
      receipt[key] = value;
    }
  }
  return receipt;
}

export function httpRefusalForLogger(
  logger: EndpointLogger,
  refusalClass: string,
  shape?: Parameters<typeof httpRefusalMetadata>[3],
): HttpRefusalLog | undefined {
  const caller = httpCallerForLogger(logger);
  return caller
    ? httpRefusalMetadata(refusalClass, caller, undefined, shape)
    : undefined;
}

export function httpValidationEvidence(
  logger: EndpointLogger,
  disposition?: "rejected" | "forwarded",
): {
  [HTTP_VALIDATION_DETAIL_KEY]?: LoggerMetadata;
  httpRequestBody?: HttpRequestBodyEvidence;
  httpGuestAuthReason?: HttpGuestAuthReason;
} {
  const context = httpRejectionContext.get(logger);
  if (!context?.describeRequest) {
    return {};
  }
  const request = context.describeRequest();
  return {
    ...callerEvidence(logger),
    ...(context.guestAuthReason && {
      httpGuestAuthReason: context.guestAuthReason,
    }),
    ...(context.bodyEvidence && { httpRequestBody: context.bodyEvidence }),
    [HTTP_VALIDATION_DETAIL_KEY]: disposition
      ? { request, disposition }
      : request,
  };
}

function callerEvidence(
  logger: EndpointLogger,
): Record<string, LoggerMetadata> {
  const caller = httpCallerForLogger(logger);
  return caller ? { httpCaller: caller } : {};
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
  const authorityKeys = unknownKeys.filter(isAuthorityKey);
  if (!context || authorityKeys.length === 0) {
    return null;
  }

  logSecurityRejection(logger, {
    endpoint,
    reason: "unexpected-authority-keys",
    keys: authorityKeys,
    inputSource: "schema",
    authorityKeyCount: authorityKeys.length,
    ip: context.request
      ? (httpCallerForLogger(logger)?.ip ?? null)
      : securityClientIp(context.headers),
  });
  markHttpRefusalReported(error);
  return error;
}

/**
 * The one row of a refused request. A path with its own row writes it here and
 * returns the result, so that the HTTP layer adds no second row. The row names
 * the caller and the request, as the HTTP row would.
 */
export function reportRefusal(
  logger: EndpointLogger,
  level: "info" | "warn" | "error",
  message: string,
  metadata: Record<string, LoggerMetadata>,
  refusal: ErrorResponseType,
): ErrorResponseType {
  const describeRequest = httpRejectionContext.get(logger)?.describeRequest;
  logger[level](message, {
    ...metadata,
    ...callerEvidence(logger),
    ...(describeRequest && {
      [HTTP_VALIDATION_DETAIL_KEY]: describeRequest(),
    }),
  });
  markHttpRefusalReported(refusal);
  return refusal;
}

/** The one row of a caught failure, with its stack, and the answer for it. */
export function reportFailure(
  logger: EndpointLogger,
  message: string,
  cause: Error,
  metadata: Record<string, LoggerMetadata>,
  failure: ErrorResponseType,
): ErrorResponseType {
  logger.error(message, cause, { ...metadata, ...callerEvidence(logger) });
  markHttpRefusalReported(failure);
  return failure;
}

/** For a refusal whose row cannot be written in one step with its answer. */
export function markHttpRefusalReported(error: ErrorResponseType): void {
  reportedRefusals.add(error);
}

export function hasReportedHttpRefusal(error: ErrorResponseType): boolean {
  return reportedRefusals.has(error);
}
