/**
 * Failed AI tool calls become error_logs entries, except for preflight credit
 * refusals, which are counted as outcomes. Group errors by tool and class so
 * both model argument mistakes and handler failures can be diagnosed.
 *
 * logToolCallFailure is the only writer of that row. Every place a tool call
 * ends calls it: emitToolResult and settleInterruptedToolMessages (db-writer
 * tools.ts) for calls the loop answers, ConfirmedExecution for approved calls,
 * TaskCompletion.logFailedOutcome for calls that settle after the turn
 * (DETACH, WAKE_UP, parked WAIT, remote results) and the MCP registry.
 *
 * Only the argument validator (which writes the same evidence for this exact
 * call) and the skipped repeat of a credit refusal mark the call id. An error
 * a handler or provider logged while the tool ran never counts as the call's
 * row: that left media provider outages without a row naming the tool, model
 * and mode (prod 2026-12-24).
 *
 * Groups: tool + error key + field (validation) or denial code. Never values,
 * user text or ids, so one schema or description gap is one row.
 */

import { createHash } from "node:crypto";

import { errorResponseSchema } from "next-vibe/core/route/error-response.schema";
import type { ErrorResponseType } from "next-vibe/core/route/response.schema";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { getToolRefusalEvidence } from "next-vibe/core/route/tool-refusal-evidence";
import { type WidgetData, WidgetDataSchema } from "next-vibe/core/utils/json";
import { TOOL_CALL_FAILED } from "next-vibe/logger/fingerprint-evidence";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  catalogMissOccurrenceEvidence,
  copyHttpFailureSource,
  hasReportedHttpRefusal,
  httpFailureSource,
} from "next-vibe/logger/security-event";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";
import { loggedToolName } from "next-vibe/platforms/ai/tool-arguments";

import {
  CallbackMode,
  type CallbackModeValue,
  EXECUTE_TOOL_ALIAS,
} from "../../../../execute-tool/constants";
import { isToolCancellation } from "../../../../execute-tool/tool-cancel";
import { AbortReason, isStreamAbort } from "../run-state/constants";
import {
  describeToolArgStructure,
  normalizeExecuteToolArgs,
} from "./execute-tool-args";
import { mediaInputReferenceFormat } from "./media-reference-format";

export { TOOL_CALL_FAILED };

export function parseToolResultOutput(
  output: Parameters<typeof WidgetDataSchema.safeParse>[0],
): WidgetData | undefined {
  const parsed = WidgetDataSchema.safeParse(output).data;
  if (
    output &&
    typeof output === "object" &&
    parsed &&
    typeof parsed === "object"
  ) {
    copyHttpFailureSource(output, parsed);
  }
  return parsed;
}

/** Preserve in-process refusal metadata when the schema copies the result. */
export function parseToolFailureOutput(
  output: WeakKey,
): ErrorResponseType | undefined {
  const parsed = errorResponseSchema.safeParse(output).data;
  if (parsed) {
    copyHttpFailureSource(output, parsed);
  }
  return parsed;
}

/** Who has to act on a failed tool call. */
export type ToolFailureClass =
  /** The model sent wrong input: fix the tool's schema/description/examples. */
  | "model-input"
  /** The user's credits or allowance refused it. */
  | "credits"
  /** Permission, consent or account state refused it. */
  | "access"
  /** A third-party provider failed. */
  | "provider"
  /** Our own failure. */
  | "system";

const MODEL_INPUT_KEYS: ReadonlySet<string> = new Set([
  ErrorResponseTypes.VALIDATION_ERROR.errorKey,
  ErrorResponseTypes.INVALID_REQUEST_ERROR.errorKey,
  ErrorResponseTypes.BAD_REQUEST.errorKey,
  ErrorResponseTypes.NOT_FOUND.errorKey,
  ErrorResponseTypes.CONFLICT.errorKey,
  ErrorResponseTypes.INVALID_DATA_ERROR.errorKey,
  ErrorResponseTypes.INVALID_INPUT_ERROR.errorKey,
  ErrorResponseTypes.INVALID_PAYLOAD_ERROR.errorKey,
  ErrorResponseTypes.INVALID_FORMAT_ERROR.errorKey,
  ErrorResponseTypes.INVALID_PARAMETER_ERROR.errorKey,
  ErrorResponseTypes.INVALID_QUERY_ERROR.errorKey,
  ErrorResponseTypes.INVALID_URL_ERROR.errorKey,
  ErrorResponseTypes.INVALID_PATH_ERROR.errorKey,
]);
const CREDIT_KEYS: ReadonlySet<string> = new Set([
  ErrorResponseTypes.PAYMENT_REQUIRED.errorKey,
  ErrorResponseTypes.SHARED_ALLOWANCE_REACHED.errorKey,
  ErrorResponseTypes.PURCHASED_MODEL_REQUIRED.errorKey,
  ErrorResponseTypes.SPEND_LIMIT_REACHED.errorKey,
]);
const ACCESS_KEYS: ReadonlySet<string> = new Set([
  ErrorResponseTypes.FORBIDDEN.errorKey,
  ErrorResponseTypes.APPROVAL_REQUIRED.errorKey,
  ErrorResponseTypes.UNAUTHORIZED.errorKey,
  ErrorResponseTypes.CONSENT_REQUIRED.errorKey,
  ErrorResponseTypes.PUBLIC_RULES_CONSENT_REQUIRED.errorKey,
  ErrorResponseTypes.EMAIL_CONFIRMATION_REQUIRED.errorKey,
  ErrorResponseTypes.TWO_FACTOR_REQUIRED.errorKey,
  ErrorResponseTypes.PERMISSION_DENIED.errorKey,
  ErrorResponseTypes.PERMISSION_ERROR.errorKey,
  ErrorResponseTypes.AUTH_ERROR.errorKey,
]);
const PROVIDER_KEYS: ReadonlySet<string> = new Set([
  ErrorResponseTypes.EXTERNAL_SERVICE_ERROR.errorKey,
  ErrorResponseTypes.TOO_MANY_REQUESTS.errorKey,
]);
const PROVIDER_FAILURE_DENIALS: ReadonlySet<string> = new Set([
  "image-provider-content-rejected",
  "music-provider-content-rejected",
  "sound-effect-provider-content-rejected",
  "video-provider-content-rejected",
  // The target returned an empty body after a valid download request.
  "fetch-save-empty",
]);

export function toolFailureClass(errorKey: string): ToolFailureClass {
  if (MODEL_INPUT_KEYS.has(errorKey)) {
    return "model-input";
  }
  if (CREDIT_KEYS.has(errorKey)) {
    return "credits";
  }
  if (ACCESS_KEYS.has(errorKey)) {
    return "access";
  }
  if (PROVIDER_KEYS.has(errorKey)) {
    return "provider";
  }
  return "system";
}

/**
 * Field names a validation message names (`• fileUrl: ...`,
 * `input.url: required`). Schema names only: the value after the colon is
 * never read. An unknown key the model invented groups as "unknown-field".
 */
const ISSUE_FIELD =
  /(?:•\s*|\binput\.)([A-Za-z_$][\w$]*)(?:\.[\w$]+|\[\d*\])*:\s/g;
const UNKNOWN_KEY = /\bUnknown keys? '/;
/** tools-loader emptyInputIssue: the target arrived without any field. */
const EMPTY_INPUT = /\binput is empty\. /;
const MAX_FIELDS = 3;

export function toolFailureField(message: string): string | undefined {
  if (UNKNOWN_KEY.test(message)) {
    return "unknown-field";
  }
  if (EMPTY_INPUT.test(message)) {
    return "empty-input";
  }
  const fields = new Set<string>();
  for (const match of message.matchAll(ISSUE_FIELD)) {
    const field = match[1];
    if (field && field !== "input" && field !== "arguments") {
      fields.add(field);
    }
  }
  return fields.size > 0
    ? [...fields].toSorted().slice(0, MAX_FIELDS).join(",")
    : undefined;
}

const LOGGED_TTL_MS = 30 * 60 * 1000;
const MAX_LOGGED = 5000;
const logged = new Map<string, number>();

function baseCallId(toolCallId: string): string {
  return toolCallId.split("::dup")[0] ?? toolCallId;
}

/** This exact call's failure already has its own row (argument validator). */
export function markToolFailureLogged(toolCallId: string): void {
  if (logged.size >= MAX_LOGGED) {
    // Map keeps insertion order: drop the oldest mark.
    const oldest = logged.keys().next().value;
    if (oldest !== undefined) {
      logged.delete(oldest);
    }
  }
  logged.set(baseCallId(toolCallId), Date.now());
}

function takeLogged(toolCallId: string): boolean {
  const id = baseCallId(toolCallId);
  const at = logged.get(id);
  logged.delete(id);
  return at !== undefined && Date.now() - at <= LOGGED_TTL_MS;
}

/** Local wallet 402s stop before dispatch, except a marked settlement failure. */
export function isToolCreditRefusal(error: ErrorResponseType): boolean {
  return (
    error.errorType.errorKey === ErrorResponseTypes.PAYMENT_REQUIRED.errorKey &&
    error.errorType.errorCode ===
      ErrorResponseTypes.PAYMENT_REQUIRED.errorCode &&
    httpFailureSource(error)?.stage !== "credit-settlement" &&
    error.cause?.errorType.errorKey !==
      ErrorResponseTypes.PAYMENT_ERROR.errorKey
  );
}

/** Expected 403 consent gates show an interactive consent card in the chat UI. */
export function isToolConsentRefusal(error: ErrorResponseType): boolean {
  return (
    (error.errorType.errorKey ===
      ErrorResponseTypes.CONSENT_REQUIRED.errorKey &&
      error.errorType.errorCode ===
        ErrorResponseTypes.CONSENT_REQUIRED.errorCode) ||
    (error.errorType.errorKey ===
      ErrorResponseTypes.PUBLIC_RULES_CONSENT_REQUIRED.errorKey &&
      error.errorType.errorCode ===
        ErrorResponseTypes.PUBLIC_RULES_CONSENT_REQUIRED.errorCode)
  );
}

/** The target an execute-tool call names, after unwrapping a redundant envelope. */
export function toolCallTarget(
  toolName: string,
  args: WidgetData | undefined,
): string | undefined {
  if (!isToolInputRecord(args)) {
    return undefined;
  }
  // Prod 12-19 mz0WenjvU5: run_code was logged as target "execute-tool".
  const target = (
    toolName === EXECUTE_TOOL_ALIAS ? normalizeExecuteToolArgs(args) : args
  )["toolName"];
  return typeof target === "string" ? target : undefined;
}

/**
 * The person ended the turn (Stop, a closed tab, a newer message of theirs):
 * the calls it cut off did not fail.
 */
export function isTurnEndedByUser(
  abortReason: Error | null | undefined,
): boolean {
  return (
    abortReason !== null &&
    abortReason !== undefined &&
    isStreamAbort(abortReason) &&
    (abortReason.reason === AbortReason.USER_CANCELLED ||
      abortReason.reason === AbortReason.CLIENT_DISCONNECTED ||
      abortReason.reason === AbortReason.SUPERSEDED)
  );
}

/**
 * The failure a tool reports after the person ended its turn: the request it
 * was waiting for was cut by that stop. Wrong input, missing credits and
 * missing access were decided before it and stay what they are.
 */
export function isStoppedToolResult(
  result: ErrorResponseType,
  signal: AbortSignal,
): boolean {
  const failureClass = toolFailureClass(result.errorType.errorKey);
  return (
    signal.aborted &&
    signal.reason instanceof Error &&
    isTurnEndedByUser(signal.reason) &&
    (failureClass === "provider" || failureClass === "system")
  );
}

export function logToolCallFailure(params: {
  logger: EndpointLogger;
  toolCallId: string;
  /** The tool the model called (execute-tool for the wrapper). */
  toolName: string;
  /** The tool execute-tool ran, when wrapped. */
  targetToolName: string | undefined;
  error: ErrorResponseType;
  model: string;
  /** How the call was dispatched; unset = the default inline wait. */
  callbackMode?: CallbackModeValue | null;
  /** The call's arguments, used only to describe their structure. */
  args?: WidgetData;
}): void {
  const { logger, error } = params;
  // A stop the user (or the watchdog) asked for, or a declined approval, is
  // no failure.
  if (isToolCancellation(error)) {
    return;
  }
  if (takeLogged(params.toolCallId)) {
    return;
  }
  const errorKey = error.errorType.errorKey;
  const source = httpFailureSource(error);
  // Structured media policy decisions already have a provider-owned outcome
  // (hold-opening provider error or OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL).
  if (
    (source?.denialCode === "video-provider-content-rejected" ||
      source?.denialCode === "image-provider-content-rejected" ||
      source?.denialCode === "music-provider-content-rejected" ||
      source?.denialCode === "sound-effect-provider-content-rejected" ||
      source?.denialCode === "aimlapi-video-account-policy" ||
      source?.denialCode === "aimlapi-image-account-policy") &&
    hasReportedHttpRefusal(error)
  ) {
    return;
  }
  const dispatchStage = getToolRefusalEvidence(error)?.dispatch;
  const failureClass =
    source?.denialCode && PROVIDER_FAILURE_DENIALS.has(source.denialCode)
      ? "provider"
      : toolFailureClass(errorKey);
  const denialCode =
    source?.denialCode ?? error.cause?.errorType.errorKey ?? null;
  // Only the format of a media reference (markdown link, bare name, Cortex
  // path, ...), never its text: prod ppGRcW_HcEjOCyNW / Z9E2f4hgQ4pRn3rM
  // showed "not found" with no sign of what the model had passed.
  const wrapped =
    params.toolName === EXECUTE_TOOL_ALIAS && isToolInputRecord(params.args)
      ? normalizeExecuteToolArgs(params.args)
      : undefined;
  // A wrapper call that names no tool has no target input: its envelope is
  // what went wrong (3xIRSPq7: the row told neither).
  const input =
    typeof wrapped?.["toolName"] === "string" ? wrapped["input"] : params.args;
  const field =
    failureClass === "model-input"
      ? toolFailureField(error.message)
      : undefined;
  const referenceFormat = mediaInputReferenceFormat(input, field);
  const argumentStructure = describeToolArgStructure(input);
  const evidence = {
    // Catalog names only: a name the model invented is "[unrecognized]".
    toolName: loggedToolName(params.toolName),
    targetToolName: params.targetToolName
      ? loggedToolName(params.targetToolName)
      : null,
    errorKey,
    errorCode: error.errorType.errorCode,
    failureClass,
    field: field ?? null,
    denialCode,
    // The deciding layer's own evidence (e.g. why a reference file was not
    // readable), so the row explains itself. Not part of the fingerprint.
    denialEvidence: source?.evidence ?? null,
    ...(referenceFormat && { referenceFormat }),
    argumentStructure,
    ...(dispatchStage && { dispatchStage }),
    // Which refusal text the model read, without the text (it can carry
    // user values): a handler with several refusals under one error key is
    // told apart by hashing its candidate texts in the row's locale (prod
    // 12-19 5VYJha7Y: rename-thread has three BAD_REQUEST refusals).
    messageDigest: messageDigest(error.message),
    model: params.model,
    callbackMode: params.callbackMode ?? CallbackMode.WAIT,
  };
  if (isToolCreditRefusal(error)) {
    logger.info(OperationalOutcome.TOOL_OUT_OF_CREDITS_REFUSED, evidence);
  } else if (isToolConsentRefusal(error)) {
    logger.info(OperationalOutcome.TOOL_CONSENT_REFUSED, evidence);
  } else if (denialCode === "fetch-save-robots-disallowed") {
    // Same site robots.txt policy read-mode fetch-url counts as operational.
    logger.info(OperationalOutcome.FETCH_ROBOTS_DISALLOWED, evidence);
  } else {
    // The row's metadata is replaced on every hit. Retain the deciding stage
    // and refusal digest for individual calls in the existing evidence ring.
    logger.error(TOOL_CALL_FAILED, {
      ...evidence,
      occurrenceEvidence: {
        ...measuredOccurrenceEvidence(source?.evidence),
        toolCallTag: toolCallLogTag(params.toolCallId),
        toolName: evidence.toolName,
        targetToolName: evidence.targetToolName,
        errorKey,
        denialCode,
        failureClass,
        model: evidence.model,
        callbackMode: evidence.callbackMode,
        messageDigest: evidence.messageDigest,
        routeStage: source?.stage,
        dispatchStage,
        argumentStructure,
        field,
        referenceFormat,
        ...catalogMissOccurrenceEvidence(source),
        ...peerOccurrenceEvidence(source?.evidence),
      },
    });
  }
}

/**
 * What the deciding layer measured on this call: its counts, its yes or no
 * answers and its reason code. The row's own evidence is only the latest
 * call's, so one refusal with several causes could not be split. Other text
 * stays out: it can carry user values.
 */
function measuredOccurrenceEvidence(
  evidence: LoggerMetadata | undefined,
): Record<string, LoggerMetadata> {
  if (typeof evidence !== "object" || evidence === null) {
    return {};
  }
  return Object.fromEntries(
    [...new Map<string, LoggerMetadata>(Object.entries(evidence))].filter(
      ([key, value]) =>
        typeof value === "number" ||
        typeof value === "boolean" ||
        ((key === "reason" || key === "pathCategory") &&
          typeof value === "string" &&
          /^[a-z0-9-]{1,60}$/.test(value)),
    ),
  );
}

const PEER_EVIDENCE_KEYS = [
  "peerErrorKey",
  "peerStage",
  "peerDenialCode",
  "peerMessageDigest",
  "peerToolDigest",
] as const;

/** What a connected instance said about this very call (remote-failure.ts). */
function peerOccurrenceEvidence(
  evidence: LoggerMetadata | undefined,
): Record<string, LoggerMetadata> {
  if (typeof evidence !== "object" || evidence === null) {
    return {};
  }
  const fields = new Map<string, LoggerMetadata>(Object.entries(evidence));
  return Object.fromEntries(
    PEER_EVIDENCE_KEYS.flatMap((key) => {
      const value = fields.get(key);
      return value === undefined ? [] : [[key, value]];
    }),
  );
}

function isToolInputRecord(
  args: WidgetData,
): args is Record<string, WidgetData> {
  return (
    typeof args === "object" &&
    args !== null &&
    !Array.isArray(args) &&
    !(args instanceof Date)
  );
}

/** Join receipts for the same tool call without retaining the call ID. */
export function toolCallLogTag(toolCallId: string): string {
  return createHash("sha256")
    .update(toolCallId)
    .digest("base64url")
    .slice(0, 12);
}

/** First 8 hex chars of the refusal text's SHA-256. */
export function messageDigest(message: string): string {
  return createHash("sha256").update(message).digest("hex").slice(0, 8);
}
