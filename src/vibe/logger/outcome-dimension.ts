/**
 * A bounded breakdown of an operational outcome count. The hourly outcome
 * table stores names and counts only (no request or user data), so a
 * breakdown is part of the name: `<outcome> [busy: ai-stream+media-playing]`.
 *
 * Only outcomes listed here take a breakdown, and only from a fixed enum,
 * deduplicated and in enum order for busy reasons. Anything
 * else is dropped on the client and rejected again on the server. Refused API
 * callers are counted by client family and reason. Cookie loss also has a
 * bounded request purpose so telemetry can be counted separately.
 *
 * First use: the stale-tab reload outcomes (stale-build.ts) name what kept a
 * tab from reloading itself (page-busy.ts), so the counts show whether the
 * busy guard holds tabs back and why.
 */

import { isWsDropCause, type WsDropCause } from "../realtime/core/drop-side";
import {
  OperationalOutcome,
  type OperationalOutcomeName,
} from "./operational-outcomes";
import { PAGE_BUSY_REASONS, type PageBusyReason } from "./page-busy";
import type { LoggerMetadata } from "./types";

/** Metadata key a reporter sets on the outcome's first metadata object. */
export const OUTCOME_DIMENSION_KEY = "outcomeDimension";

const BUSY_PREFIX = "busy: ";
const NONE = "none";
const FETCH_SITE_REFUSAL_CAUSES: ReadonlySet<string> = new Set([
  "blocked-after-refusal",
  "dns",
  "reset",
  "robots-no-response",
  "robots-server-error",
  "timeout",
  "tls",
]);

function isFetchSiteRefusalDimension(dimension: string): boolean {
  return (
    /^http-[45]\d{2}$/.test(dimension) ||
    FETCH_SITE_REFUSAL_CAUSES.has(dimension)
  );
}

const BUSY_DIMENSION_OUTCOMES: ReadonlySet<string> = new Set<string>([
  OperationalOutcome.STALE_TAB_RELOADED,
  OperationalOutcome.STALE_TAB_UPDATE_PROMPTED,
]);

/** Refusals of callers: their counts name who was turned away and why. */
const REFUSED_PREFIX = "refused: ";
const COOKIELESS_REQUEST_PURPOSES = [
  "telemetry",
  "endpoint-read",
  "endpoint-write",
] as const;

const REFUSED_DIMENSION_OUTCOMES: ReadonlySet<string> = new Set<string>([
  OperationalOutcome.API_SESSION_COOKIES_CLEARED,
  OperationalOutcome.BROWSER_IMPERSONATING_SCRIPT_REJECTED,
  OperationalOutcome.CREDENTIALLESS_HTTP_TOOL_REQUEST,
  OperationalOutcome.CREDENTIALLESS_SCRIPT_READ,
  OperationalOutcome.CREDENTIALLESS_SCRIPT_WRITE,
  OperationalOutcome.FOREIGN_DOCUMENT_SCRIPT_REJECTED,
  OperationalOutcome.GUEST_COOKIES_NOT_SENT,
  OperationalOutcome.HTTP_TOOL_REQUEST_REJECTED,
  OperationalOutcome.UNVERIFIED_SESSION_SCRIPT_READ,
]);

const REFUSED_FAMILIES = [
  "bot",
  "script",
  "edge",
  "opera",
  "firefox",
  "chrome",
  "safari",
  "other",
  "none",
] as const;

const REFUSED_REASONS = [
  "own-page",
  "signed-in",
  "http-tool",
  "foreign-document",
  "partial-fetch-metadata",
  "copied-page-headers",
  "no-page-build",
  "no-page-evidence",
] as const;
type RefusedReason = (typeof REFUSED_REASONS)[number];

const REALTIME_RECOVERY_PREFIX = "recovery: ";
/** A transport switch, an identity change or a return to a parked page. */
const RECOVERY_WITHOUT_INTERRUPTION = "no recorded interruption";
const REALTIME_RECOVERY_CAUSES = [
  "planned restart",
  "interrupted connection",
  RECOVERY_WITHOUT_INTERRUPTION,
] as const;
const REALTIME_RECOVERY_TRANSPORTS = ["websocket", "event-stream"] as const;
const REALTIME_DEVICES = ["phone", "desktop"] as const;
/** "again": the same page lost its connection before. */
const REALTIME_TURNS = ["first", "again"] as const;

/** The part of an HTTP caller description the breakdown reads. */
export interface RefusedCaller {
  userAgentFamily: string;
  userId: string | null;
  reportedPageBuildId: string | null;
  requestContext?: {
    origin: string | null;
    referer: string | null;
    fetchSite: string | null;
    fetchMode: string | null;
    httpToolUserAgent?: boolean;
    documentReceiptPresent?: boolean;
  };
}

function refusedReason(caller: RefusedCaller): RefusedReason {
  const context = caller.requestContext;
  if (
    caller.reportedPageBuildId !== null ||
    context?.documentReceiptPresent === true
  ) {
    return "own-page";
  }
  if (caller.userId !== null) {
    return "signed-in";
  }
  if (context?.httpToolUserAgent === true) {
    return "http-tool";
  }
  if (context?.fetchSite === "cross-site") {
    return "foreign-document";
  }
  if (context?.fetchSite === "same-origin") {
    return "no-page-build";
  }
  if (context && context.fetchMode !== null) {
    return "partial-fetch-metadata";
  }
  return context?.origin === "app" || context?.referer === "app"
    ? "copied-page-headers"
    : "no-page-evidence";
}

/** `refused: chrome-mobile, foreign-document`: who was turned away, and why. */
export function refusedDimension(caller: RefusedCaller): string {
  return `${REFUSED_PREFIX}${caller.userAgentFamily}, ${refusedReason(caller)}`;
}

/**
 * Who a request's logger speaks for, so every place that counts a refusal
 * names the caller without passing it along. Set by security-event.ts.
 */
const refusedDimensionSources = new WeakMap<
  WeakKey,
  () => string | undefined
>();

export function setRefusedDimensionSource(
  logger: WeakKey,
  read: () => string | undefined,
): void {
  refusedDimensionSources.set(logger, read);
}

export function refusedDimensionOf(logger: WeakKey): string | undefined {
  return refusedDimensionSources.get(logger)?.();
}

function isRefusedDimension(
  dimension: string,
  includesRequestPurpose: boolean,
): boolean {
  if (!dimension.startsWith(REFUSED_PREFIX)) {
    return false;
  }
  const [client, reason, purpose, ...rest] = dimension
    .slice(REFUSED_PREFIX.length)
    .split(", ");
  const family = client?.replace(/-mobile$/, "");
  return (
    rest.length === 0 &&
    (purpose === undefined ||
      (includesRequestPurpose &&
        COOKIELESS_REQUEST_PURPOSES.some((known) => known === purpose))) &&
    REFUSED_FAMILIES.some((known) => known === family) &&
    REFUSED_REASONS.some((known) => known === reason)
  );
}

export function outcomeDimensionForSample(
  outcome: OperationalOutcomeName,
  sample: LoggerMetadata,
): string | undefined {
  if (sample === null || typeof sample !== "object") {
    return undefined;
  }
  if (outcome === OperationalOutcome.FETCH_SITE_REFUSAL) {
    const cause = "failureKind" in sample ? sample.failureKind : undefined;
    return typeof cause === "string" && isFetchSiteRefusalDimension(cause)
      ? cause
      : undefined;
  }
  if (outcome === OperationalOutcome.HTTP_RESPONSE_BUILD_SKEW) {
    return "endpoint" in sample && typeof sample.endpoint === "string"
      ? `${ENDPOINT_PREFIX}${sample.endpoint}`
      : undefined;
  }
  if (outcome === OperationalOutcome.WS_REPLAY_RESTORED) {
    const transport =
      "realtimeTransport" in sample ? sample.realtimeTransport : undefined;
    if (transport !== "websocket" && transport !== "event-stream") {
      return undefined;
    }
    const cause =
      "plannedRestart" in sample && sample.plannedRestart === true
        ? "planned restart"
        : "reconnectHandshakeMs" in sample &&
            typeof sample.reconnectHandshakeMs === "number"
          ? "interrupted connection"
          : RECOVERY_WITHOUT_INTERRUPTION;
    const recovery = `${REALTIME_RECOVERY_PREFIX}${cause}, ${transport}`;
    if (
      cause !== "interrupted connection" ||
      !("dropCause" in sample) ||
      typeof sample.dropCause !== "string" ||
      !isWsDropCause(sample.dropCause)
    ) {
      return recovery;
    }
    const device =
      "device" in sample && sample.device === "phone" ? "phone" : "desktop";
    const turn =
      "firstInterruption" in sample && sample.firstInterruption === false
        ? "again"
        : "first";
    return `${recovery}, ${sample.dropCause}, ${device}, ${turn}`;
  }
  if (
    !(OUTCOME_DIMENSION_KEY in sample) ||
    typeof sample[OUTCOME_DIMENSION_KEY] !== "string"
  ) {
    return undefined;
  }
  const dimension = sample[OUTCOME_DIMENSION_KEY];
  if (
    outcome !== OperationalOutcome.API_SESSION_COOKIES_CLEARED ||
    !("telemetryEndpoint" in sample) ||
    !("method" in sample) ||
    typeof sample.method !== "string"
  ) {
    return dimension;
  }
  // Beacons never renew the guest identity. Keep their counts apart from
  // endpoint calls when measuring how often the renewal path is needed.
  const purpose =
    typeof sample.telemetryEndpoint === "string"
      ? "telemetry"
      : sample.method === "GET" || sample.method === "HEAD"
        ? "endpoint-read"
        : "endpoint-write";
  return `${dimension}, ${purpose}`;
}

/** True for an outcome whose count names the refused caller. */
export function countsRefusedCaller(outcome: string): boolean {
  return REFUSED_DIMENSION_OUTCOMES.has(outcome);
}

const SCRIPT_PREFIX = "script: ";
const SCRIPT_CAUSES = [
  "assertion",
  "syntax",
  "file-not-found",
  "sandbox",
  "raised",
] as const;
export type ScriptCause = (typeof SCRIPT_CAUSES)[number];
/** A model id of our catalog. Only the server counts this outcome. */
const MODEL_ID = /^[a-z0-9][\w.-]{0,79}$/i;

/** `script: assertion, <model id>`: why run_code raised, and whose code it was. */
export function scriptDimension(cause: ScriptCause, model: string): string {
  return `${SCRIPT_PREFIX}${cause}, ${model}`;
}

function isScriptDimension(dimension: string): boolean {
  if (!dimension.startsWith(SCRIPT_PREFIX)) {
    return false;
  }
  const [cause, model, ...rest] = dimension
    .slice(SCRIPT_PREFIX.length)
    .split(", ");
  return (
    rest.length === 0 &&
    SCRIPT_CAUSES.some((known) => known === cause) &&
    model !== undefined &&
    MODEL_ID.test(model)
  );
}

const SEARCH_SOURCE_PREFIX = "source: ";
export const SEARCH_SOURCES = ["brave", "mojeek", "yep"] as const;
const SEARCH_SOURCE_RESULTS = [
  "delivered",
  "no-results",
  "failed",
  "left-behind",
] as const;
export type SearchSourceResult = (typeof SEARCH_SOURCE_RESULTS)[number];

/** `source: mojeek, left-behind`: the source, and what became of its request. */
export function searchSourceDimension(
  source: string,
  result: SearchSourceResult,
): string {
  return `${SEARCH_SOURCE_PREFIX}${source}, ${result}`;
}

function isSearchSourceDimension(dimension: string): boolean {
  return SEARCH_SOURCES.some((source) =>
    SEARCH_SOURCE_RESULTS.some(
      (result) => searchSourceDimension(source, result) === dimension,
    ),
  );
}

const ENDPOINT_PREFIX = "endpoint: ";
/** `agent/chat/threads/[threadId]/messages/GET`: the route, never a real id. */
const ENDPOINT_NAME =
  /^(?:(?:[A-Za-z0-9.-]+|\[[A-Za-z]+\])\/){1,12}(?:GET|POST|PUT|PATCH|DELETE)$/;

/**
 * The endpoint an outcome was counted for, else null. The shape alone does not
 * prove that it exists: the server asks its registry before it counts one.
 */
export function endpointOfDimension(dimension: string): string | null {
  const name = dimension.startsWith(ENDPOINT_PREFIX)
    ? dimension.slice(ENDPOINT_PREFIX.length)
    : "";
  return name.length <= 160 && ENDPOINT_NAME.test(name) ? name : null;
}

export type DimensionedOutcomeKey = `${OperationalOutcomeName} [${string}]`;

function isBusyReason(value: string): value is PageBusyReason {
  return PAGE_BUSY_REASONS.some((reason) => reason === value);
}

/** `busy: none` or `busy: a+b`, enum values only, in enum order. */
export function busyDimension(reasons: readonly string[]): string {
  const present = PAGE_BUSY_REASONS.filter((reason) =>
    reasons.includes(reason),
  );
  return `${BUSY_PREFIX}${present.length === 0 ? NONE : present.join("+")}`;
}

/** The dimension exactly as busyDimension writes it, else null. */
function canonicalBusyDimension(dimension: string): string | null {
  if (!dimension.startsWith(BUSY_PREFIX)) {
    return null;
  }
  const body = dimension.slice(BUSY_PREFIX.length);
  if (body === NONE) {
    return dimension;
  }
  const parts = body.split("+");
  if (parts.length > PAGE_BUSY_REASONS.length || !parts.every(isBusyReason)) {
    return null;
  }
  const canonical = busyDimension(parts);
  return canonical === dimension ? canonical : null;
}

interface RealtimeRecovery {
  kind: (typeof REALTIME_RECOVERY_CAUSES)[number];
  /** Null on a planned restart or a return, and from pages before 2027-01-02. */
  cause: WsDropCause | null;
  first: boolean;
}

function parseRecoveryDimension(dimension: string): RealtimeRecovery | null {
  if (!dimension.startsWith(REALTIME_RECOVERY_PREFIX)) {
    return null;
  }
  const [kindName, transport, cause, device, turn, ...rest] = dimension
    .slice(REALTIME_RECOVERY_PREFIX.length)
    .split(", ");
  const kind = REALTIME_RECOVERY_CAUSES.find((known) => known === kindName);
  if (
    kind === undefined ||
    !REALTIME_RECOVERY_TRANSPORTS.some((known) => known === transport)
  ) {
    return null;
  }
  if (cause === undefined) {
    return { kind, cause: null, first: true };
  }
  return kind === "interrupted connection" &&
    isWsDropCause(cause) &&
    REALTIME_DEVICES.some((known) => known === device) &&
    REALTIME_TURNS.some((known) => known === turn) &&
    rest.length === 0
    ? { kind, cause, first: turn === "first" }
    : null;
}

/**
 * A lost connection that came back, read from its counter key. Null for every
 * other key, also for a page that reopened its connection on purpose.
 */
export function readLostConnection(
  key: string,
): { cause: WsDropCause | null; first: boolean } | null {
  const open = `${OperationalOutcome.WS_REPLAY_RESTORED} [`;
  const recovery = key.startsWith(open)
    ? parseRecoveryDimension(key.slice(open.length, -1))
    : null;
  if (recovery === null || recovery.kind === RECOVERY_WITHOUT_INTERRUPTION) {
    return null;
  }
  return recovery.kind === "planned restart"
    ? { cause: "server-restart", first: recovery.first }
    : { cause: recovery.cause, first: recovery.first };
}

/** The counter key for an outcome with a breakdown; null when not allowed. */
export function dimensionedOutcomeKey(
  outcome: OperationalOutcomeName,
  dimension: string,
): DimensionedOutcomeKey | null {
  if (outcome === OperationalOutcome.FETCH_SITE_REFUSAL) {
    return isFetchSiteRefusalDimension(dimension)
      ? `${outcome} [${dimension}]`
      : null;
  }
  if (outcome === OperationalOutcome.HTTP_RESPONSE_BUILD_SKEW) {
    return endpointOfDimension(dimension) === null
      ? null
      : `${outcome} [${dimension}]`;
  }
  if (outcome === OperationalOutcome.WS_REPLAY_RESTORED) {
    return parseRecoveryDimension(dimension) === null
      ? null
      : `${outcome} [${dimension}]`;
  }
  if (countsRefusedCaller(outcome)) {
    return isRefusedDimension(
      dimension,
      outcome === OperationalOutcome.API_SESSION_COOKIES_CLEARED,
    )
      ? `${outcome} [${dimension}]`
      : null;
  }
  if (outcome === OperationalOutcome.RUN_CODE_SCRIPT_EXCEPTION) {
    return isScriptDimension(dimension) ? `${outcome} [${dimension}]` : null;
  }
  if (outcome === OperationalOutcome.SEARCH_SOURCE_ASKED) {
    return isSearchSourceDimension(dimension)
      ? `${outcome} [${dimension}]`
      : null;
  }
  if (!BUSY_DIMENSION_OUTCOMES.has(outcome)) {
    return null;
  }
  const canonical = canonicalBusyDimension(dimension);
  return canonical === null ? null : `${outcome} [${canonical}]`;
}

/**
 * A key a client sent: accepted only when it is exactly what
 * dimensionedOutcomeKey builds for an allowed outcome.
 */
export function parseDimensionedOutcome(
  key: string,
  isOutcome: (name: string) => name is OperationalOutcomeName,
): DimensionedOutcomeKey | null {
  const open = key.lastIndexOf(" [");
  if (open < 0 || !key.endsWith("]")) {
    return null;
  }
  const outcome = key.slice(0, open);
  if (!isOutcome(outcome)) {
    return null;
  }
  const built = dimensionedOutcomeKey(outcome, key.slice(open + 2, -1));
  return built === key ? built : null;
}
