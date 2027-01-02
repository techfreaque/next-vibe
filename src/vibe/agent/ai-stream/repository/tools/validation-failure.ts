/** Which mistake a model made in a tool call, logged without its values. */

import "server-only";

import { createHash } from "node:crypto";

import type { ErrorResponseType } from "next-vibe/core/route/response.schema";
import type { WidgetData } from "next-vibe/core/utils/json";
import { parseError } from "next-vibe/core/utils/parse-error";
import {
  CallbackMode,
  EXECUTE_TOOL_ALIAS,
} from "next-vibe/execute-tool/constants";
import {
  failureMessageForLog,
  httpFailureSource,
} from "next-vibe/logger/security-event";
import {
  EXECUTE_TOOL_ENVELOPE_HINT,
  INVALID_CALLBACK_MODE_HINT,
  loggedToolName,
  safeToolIssues,
  toolArgsForLog,
} from "next-vibe/platforms/ai/tool-arguments";
import { z } from "zod";

import type { ToolCall } from "../../../chat/db";
import { chatMediaNames } from "../../../chat/storage/chat-media-names";
import { IMAGE_CONCAT_ALIAS } from "../../../media/image-concat/constants";
import { IMAGE_CROP_ALIAS } from "../../../media/image-crop/constants";
import { parseAspectRatio } from "../../../media/image-generation/aspect-ratio";
import { IMAGE_GEN_ALIAS } from "../../../media/image-generation/constants";
import { IMAGE_ASPECT_RATIO_CHOICES } from "../../../media/image-generation/models";
import { imageBackgroundStringFormat } from "../../../media/shared/image-format";
import { VIDEO_GEN_ALIAS } from "../../../media/video-generation/constants";
import {
  FETCH_URL_ALIAS,
  FETCH_URL_SHORT_ALIAS,
} from "../../../tools/fetch-url-content/constants";
import { fetchUrlRejection } from "../../../tools/fetch-url-content/public-url";
import { WEB_SEARCH_ALIAS } from "../../../tools/web-search/constants";
import { takeToolCallWireEvidence } from "../../providers/wire/tool-call-delta-buffer";
import { modelFamily } from "../attachments/vision-fallback";
import type { StreamLoopState } from "../loop/state";
import {
  describeCallbackMode,
  describeExecuteToolInputEncoding,
  describeExecuteToolValidationStage,
  describeMalformedToolJson,
  describeNestedExecuteToolArgs,
  describeToolArgShape,
  describeToolArgStructure,
  describeWrappedJsonFailure,
  modelDispatchControls,
  normalizeExecuteToolArgs,
} from "./execute-tool-args";
import {
  mediaInputReferenceFormat,
  mediaReferenceFormat,
} from "./media-reference-format";
import { isPlainRecord } from "./plain-record";
import { referenceLinkSource } from "./reference-link-source";
import { markToolFailureLogged } from "./tool-failure-log";
import {
  isSdkToolValidationMessage,
  toolValidationReceipt,
} from "./tool-validation-delivery";
import { reportOnDelivery } from "./tool-validation-outcome";
import {
  toolValidationNote,
  truncatedCallTarget,
  truncatedToolCallNote,
} from "./truncated-tool-calls";

/**
 * Locale-independent class of a rejected tool call, from the raw arguments.
 * The localized validation text lives in the turn evidence, so one class is
 * one error_logs row instead of one per UI language and argument variant
 * (2026-11-27: 47 rows for a handful of classes).
 */
function validationIssueKind(toolName: string, raw: WidgetData): string {
  if (!isPlainRecord(raw)) {
    return "arguments-not-object";
  }
  if (toolName !== EXECUTE_TOOL_ALIAS) {
    return Object.keys(raw).length === 0
      ? "arguments-empty"
      : "arguments-rejected";
  }
  const normalized = normalizeExecuteToolArgs(raw);
  const target = normalized["toolName"];
  if (typeof target !== "string" || target.length === 0) {
    return "wrapper-target-missing";
  }
  if (
    Object.keys(normalized).some(
      (key) =>
        !["toolName", "input", "instanceId", "callbackMode"].includes(key),
    )
  ) {
    return "wrapper-unknown-field";
  }
  const input = normalized["input"];
  if (
    target !== EXECUTE_TOOL_ALIAS &&
    !target.endsWith(`__${EXECUTE_TOOL_ALIAS}`) &&
    isPlainRecord(input) &&
    Object.hasOwn(input, "callbackMode")
  ) {
    return "wrapper-callback-inside-input";
  }
  if (input === undefined) {
    return Object.keys(raw).length === 1
      ? "wrapper-only-target"
      : "wrapper-input-missing";
  }
  if (!isPlainRecord(input)) {
    return "wrapper-input-not-object";
  }
  return Object.keys(input).length === 0
    ? "wrapper-input-empty"
    : "target-input-rejected";
}

const mediaRefusalEvidence = z
  .object({
    status: z.number().nullable().optional(),
    publicHttpStatus: z.number().nullable().optional(),
    htmlResponse: z.boolean().optional(),
    redirectHops: z.number().optional(),
    transportStage: z.enum(["url-check", "headers", "body"]).optional(),
    deadlineFired: z.boolean().optional(),
    probeStage: z
      .enum([
        "fetch-error",
        "public-url-guard",
        "http-status",
        "content-type",
        "body",
        "magic-bytes",
      ])
      .optional(),
    deadlineExceeded: z.boolean().optional(),
    storedFilesShown: z.number().optional(),
    sourceWidth: z.number().optional(),
    sourceHeight: z.number().optional(),
    cropX: z.number().optional(),
    cropY: z.number().optional(),
    cropWidth: z.number().optional(),
    cropHeight: z.number().optional(),
    targetWidth: z.number().optional(),
    targetHeight: z.number().optional(),
    byteLength: z.number().optional(),
    maxBytes: z.number().optional(),
  })
  .refine((value) => Object.values(value).some((entry) => entry !== undefined));

/** Distinguish an unsupported ratio from prose or a malformed field, without storing it. */
function imageAspectRatioFormat(input: WidgetData): string | undefined {
  if (!isPlainRecord(input) || !Object.hasOwn(input, "aspectRatio")) {
    return undefined;
  }
  const ratio = input["aspectRatio"];
  if (typeof ratio !== "string") {
    return describeToolArgShape(ratio);
  }
  if (IMAGE_ASPECT_RATIO_CHOICES.some((option) => option === ratio)) {
    return "listed";
  }
  if (IMAGE_ASPECT_RATIO_CHOICES.some((option) => option === ratio.trim())) {
    return "listed-with-whitespace";
  }
  // Two numbers and what stands between them hold nothing private, and they
  // are what says which ratio is missing from the list (prod zyn4TM-q).
  return /^\s*[\d.]{1,6}\s*[^\w\s]?\s*[\d.]{1,6}\s*$/.test(ratio) ||
    parseAspectRatio(ratio) !== null
    ? `unlisted-ratio ${ratio.trim().slice(0, 16)}`
    : "non-ratio-text";
}

/** Record frame structure and registered roles without recording media URLs. */
function videoFrameReferenceEvidence(input: WidgetData): {
  frameReferencesShape: string;
  frameReferenceCount?: number;
  frameReferenceEntries?: {
    shape: string;
    role: string;
    urlFormat: string | undefined;
  }[];
} {
  const frames = isPlainRecord(input) ? input["frameReferences"] : undefined;
  return {
    frameReferencesShape: describeToolArgShape(frames),
    ...(Array.isArray(frames) && {
      frameReferenceCount: frames.length,
      frameReferenceEntries: frames.slice(0, 4).map((frame) => {
        const role = isPlainRecord(frame) ? frame["role"] : undefined;
        return {
          shape: describeToolArgShape(frame),
          role:
            role === "first" || role === "last" || role === "reference"
              ? role
              : describeToolArgShape(role),
          urlFormat: mediaReferenceFormat(frame, "url"),
        };
      }),
    }),
  };
}

/** Retain the shape of a rejected color without recording its value. */
function imageBackgroundFormat(input: WidgetData): string | undefined {
  if (!isPlainRecord(input) || !Object.hasOwn(input, "background")) {
    return undefined;
  }
  const value = input["background"];
  return typeof value === "string"
    ? imageBackgroundStringFormat(value)
    : describeToolArgShape(value);
}

/** Issue kinds where the target's own fields were rejected. */
const FIELD_LEVEL_ISSUE_KINDS: ReadonlySet<string> = new Set([
  "target-input-rejected",
  "arguments-rejected",
]);

/**
 * The top-level field of `• fieldPath: message` (route validator) or
 * `input.fieldPath: message` lines, also behind the envelope's own `input: `.
 * Nested segments can be record keys the
 * model chose, so they stay out of the class.
 */
const ISSUE_FIELD_PATH =
  /^\s*(?:input:\s+)?(?:•\s*|input\.)([A-Za-z_$][\w$]*)(?:\.[\w$]+|\[\d*\])*:\s/gm;
const MAX_CAUSE_FIELDS = 3;

/**
 * The rejected field class of a target-level failure: unknown fields, the
 * missing required fields, the fields with rejected values, or a handler
 * refusal. Built from schema field names only, never from values or the
 * localized message text, so one schema mismatch is one error_logs row across
 * models, languages and argument values (2026-12-04: 30 open rows, 21 opened
 * in one day, keyed by tool x model family). Envelope-level kinds return
 * undefined: the same envelope mistake on any target is one cause.
 */
export function toolValidationCause(
  issueKind: string,
  targetFields:
    | {
        missingRequiredFields: readonly string[];
        unrecognizedFieldCount: number;
      }
    | undefined,
  issues: string,
): string | undefined {
  if (!FIELD_LEVEL_ISSUE_KINDS.has(issueKind)) {
    return undefined;
  }
  if (
    /\bUnknown keys? '/.test(issues) ||
    (targetFields?.unrecognizedFieldCount ?? 0) > 0
  ) {
    const missing = targetFields?.missingRequiredFields ?? [];
    return missing.length === 0
      ? "unknown-field"
      : `unknown-field+missing:${missing.toSorted().slice(0, MAX_CAUSE_FIELDS).join(",")}`;
  }
  if (targetFields && targetFields.missingRequiredFields.length > 0) {
    return `missing:${targetFields.missingRequiredFields
      .toSorted()
      .slice(0, MAX_CAUSE_FIELDS)
      .join(",")}`;
  }
  const paths = new Set<string>();
  for (const match of issues.matchAll(ISSUE_FIELD_PATH)) {
    const field = match[1];
    if (field && field !== "input" && field !== "arguments") {
      paths.add(field);
    }
  }
  return paths.size > 0
    ? `invalid:${[...paths].toSorted().slice(0, MAX_CAUSE_FIELDS).join(",")}`
    : "refused";
}

/** Values models may put in the `scope` field web-search does not have. */
const SEARCH_SCOPE_WORDS = [
  "web",
  "news",
  "images",
  "videos",
  "academic",
  "social",
  "all",
  "general",
  "global",
  "local",
] as const;

export async function logValidationFailure(
  state: StreamLoopState,
  call: ToolCall,
  issues: string,
  evidence: {
    toolMessageId: string;
    source:
      | "recorded-input"
      | "provider-input"
      | "tool-result"
      | "fallback-result";
    response?: ErrorResponseType;
    modelError?: string;
    validatedInput?: Record<string, WidgetData>;
    validationIssues?: readonly string[];
  },
): Promise<string> {
  const raw = call.rawArgs ?? call.args;
  const { wrappedToolName } = modelDispatchControls(call.toolName, raw);
  state.p.ctx.consumerEndLoop.rejectCall(call.toolCallId);
  const wire = takeToolCallWireEvidence(
    call.toolCallId.split("::dup")[0] ?? "",
  );
  const argumentsEncoding = describeExecuteToolInputEncoding(raw);
  // Prompt-engineered calls carry a wire receipt, but it does not contain
  // the JSON failure detail recorded by native tool-call deltas.
  const invalidWireJson = wire?.repair === "unparsable";
  const invalidJson = invalidWireJson || argumentsEncoding === "malformed-json";
  // The wire names the failure, only this has the shape to replay it from: a
  // turn that stores no messages leaves nothing else (prod 35b4mJKB).
  const argumentsJson = describeMalformedToolJson(raw, argumentsEncoding);
  const jsonFailure = wire?.jsonFailure ?? argumentsJson?.reason;
  const jsonCorrection =
    jsonFailure === "trailing-content"
      ? " Remove everything after the object's closing brace."
      : jsonFailure === "unterminated-string"
        ? " Close every string with a double quote. Escape embedded double quotes and line breaks in string values."
        : "";
  // The output limit cut the arguments: say so, not "invalid JSON", or the
  // model re-sends the same long call (truncated-tool-calls.ts).
  const cutAtOutputLimit = invalidWireJson && wire.streamBoundary === "length";
  const detail = cutAtOutputLimit
    ? truncatedToolCallNote(truncatedCallTarget(call.toolName, raw), null)
    : invalidJson
      ? `Tool arguments arrived as invalid JSON. Send one complete JSON object matching the tool argument schema.${jsonCorrection}`
      : issues;
  const target = invalidJson ? undefined : wrappedToolName;
  const input = isPlainRecord(raw) ? raw["input"] : undefined;
  const isExecuteWrapper = call.toolName === EXECUTE_TOOL_ALIAS;
  const normalized =
    isExecuteWrapper && isPlainRecord(raw)
      ? normalizeExecuteToolArgs(raw)
      : undefined;
  const sentTargetInput = isExecuteWrapper ? normalized?.["input"] : raw;
  // A fallback can lift the raw envelope before validation. Diagnose the
  // fields that actually reached the validator and keep the original shape.
  const targetInput = evidence.validatedInput ?? sentTargetInput;
  const schemaTarget = isExecuteWrapper ? target : call.toolName;
  const localSelfTarget =
    isExecuteWrapper &&
    target === EXECUTE_TOOL_ALIAS &&
    !normalized?.["instanceId"] &&
    detail.includes(EXECUTE_TOOL_ENVELOPE_HINT);
  const schemaInput =
    !isExecuteWrapper && isPlainRecord(targetInput)
      ? Object.fromEntries(
          Object.entries(targetInput).filter(([key]) => key !== "callbackMode"),
        )
      : targetInput;
  const argumentStructure = describeToolArgStructure(
    sentTargetInput === undefined ? raw : sentTargetInput,
  );
  const targetFields =
    !invalidJson &&
    !localSelfTarget &&
    schemaTarget &&
    !schemaTarget.includes("__") &&
    !normalized?.["instanceId"]
      ? await import("next-vibe/platforms/ai/tools-loader")
          .then(({ modelTargetFieldEvidence }) =>
            modelTargetFieldEvidence(schemaTarget, schemaInput, state.p.user),
          )
          .catch((error: Error) => {
            state.p.logger.warn("[AI Stream] Target field evidence failed", {
              toolName: call.toolName,
              message: parseError(error).message,
            });
            return undefined;
          })
      : undefined;
  const arrayInput =
    isPlainRecord(input) && typeof input["toolName"] === "string"
      ? input["input"]
      : input;
  const issueKind = invalidJson
    ? "arguments-invalid-json"
    : localSelfTarget
      ? "wrapper-target-self"
      : isExecuteWrapper &&
          detail.includes(`callbackMode: ${INVALID_CALLBACK_MODE_HINT}`)
        ? "wrapper-callback-invalid"
        : validationIssueKind(call.toolName, raw);
  const fieldCause = toolValidationCause(
    issueKind,
    targetFields,
    evidence.validationIssues?.join("\n") ?? detail,
  );
  const routeFailure =
    evidence.response && httpFailureSource(evidence.response);
  // A handler can identify a failure that its translated reply describes
  // without a field path. Keep its code instead of mixing these as refusals.
  const validationCause =
    fieldCause === "refused" &&
    routeFailure?.stage === "handler-result" &&
    routeFailure.denialCode
      ? `handler:${routeFailure.denialCode}`
      : fieldCause;
  const wrapperInputEncoding = isExecuteWrapper
    ? describeExecuteToolInputEncoding(input)
    : undefined;
  const wrapperInputShape = isExecuteWrapper
    ? describeToolArgShape(input)
    : undefined;
  const wrappedJsonFailure = describeWrappedJsonFailure(
    input,
    wrapperInputEncoding,
  );
  const videoFrames =
    schemaTarget === VIDEO_GEN_ALIAS
      ? videoFrameReferenceEvidence(targetInput)
      : undefined;
  const referenceFormat = invalidJson
    ? undefined
    : mediaInputReferenceFormat(
        targetInput,
        fieldCause?.startsWith("invalid:")
          ? fieldCause.slice("invalid:".length)
          : undefined,
      );
  const aspectRatioFormat =
    schemaTarget === IMAGE_GEN_ALIAS
      ? imageAspectRatioFormat(targetInput)
      : undefined;
  // Whether a refused prompt gets shorter from call to call.
  const promptChars =
    validationCause === "invalid:prompt" &&
    isPlainRecord(targetInput) &&
    typeof targetInput["prompt"] === "string"
      ? targetInput["prompt"].length
      : undefined;
  // Which rule the address broke, never the address (prod 76DRRjE3).
  const fetchUrlProblem =
    (schemaTarget === FETCH_URL_SHORT_ALIAS ||
      schemaTarget === FETCH_URL_ALIAS) &&
    isPlainRecord(targetInput) &&
    typeof targetInput["url"] === "string"
      ? (fetchUrlRejection(targetInput["url"]) ?? undefined)
      : undefined;
  const callbackModeSent =
    isPlainRecord(raw) && raw["callbackMode"] !== undefined
      ? describeCallbackMode(raw["callbackMode"])
      : undefined;
  // Which kind of search was meant, never its text (prod I0cQevpi).
  const searchScope =
    schemaTarget === WEB_SEARCH_ALIAS &&
    isPlainRecord(targetInput) &&
    targetInput["scope"] !== undefined
      ? (SEARCH_SCOPE_WORDS.find((word) => word === targetInput["scope"]) ??
        `other-${describeToolArgShape(targetInput["scope"])}`)
      : undefined;
  const wrappedTargetOffered = target
    ? Object.hasOwn(state.p.tools ?? {}, target)
    : null;
  const toolName = loggedToolName(call.toolName);
  const targetToolName = target ? loggedToolName(target) : undefined;
  const toolMessageTag = createHash("sha256")
    .update(evidence.toolMessageId)
    .digest("base64url")
    .slice(0, 12);
  const wireHost = wire?.host?.trim();
  const chatMedia = chatMediaNames(state.p.toolExecutionContext);
  const metadata = {
    model: state.p.model,
    modelFamily: modelFamily(state.p.model),
    toolName,
    targetToolName,
    issueKind,
    validationCause,
    callbackMode: call.callbackMode ?? CallbackMode.WAIT,
    args: toolArgsForLog(raw),
    // The fingerprint covers more than one model and metadata is replaced on
    // every hit. Retain the schema/route signals with no argument values.
    occurrenceEvidence: {
      model: state.p.model,
      provider: state.p.modelConfig.apiProvider,
      providerModel: state.p.modelConfig.providerModel,
      toolName,
      targetToolName,
      toolMessageTag,
      issueKind,
      validationCause,
      validationSource: evidence.source,
      argumentStructure,
      wrapperInputShape,
      wrapperInputEncoding,
      wrapperInputJsonFailure: wrappedJsonFailure.wrapperInputJsonFailure,
      // The nested wire receipt is overwritten on the next hit to this fingerprint.
      wireHost:
        wireHost &&
        wireHost.length <= 80 &&
        /^[\w.-]+(?:[:/][\w.-]+)*$/.test(wireHost)
          ? wireHost
          : undefined,
      wireSource: wire ? (wire.promptSource ?? "native") : undefined,
      wireBoundary: wire?.streamBoundary,
      wireMarkupChars: wire?.markupChars,
      wireArgumentChars: wire?.finalChars,
      // A structure like record(3)[string,string,string] cannot be replayed.
      wireArgumentKeys: wire?.argumentKeyPaths?.join(", ") || undefined,
      wrappedTargetOffered,
      referenceFormat,
      referenceLinkSource:
        referenceFormat === undefined
          ? undefined
          : referenceLinkSource(targetInput, state.p.messages),
      frameReferenceFormats: videoFrames?.frameReferenceEntries
        ?.map(({ role, urlFormat }) => `${role}=${urlFormat ?? "missing"}`)
        .join(", "),
      aspectRatioFormat,
      promptChars,
      // Whether a refused file name had any file to mean (prod FOfRQ-4I:
      // incognito turns are not stored, so nothing else says it).
      chatFileCount: chatMedia?.files().length,
      unreadableAttachmentCount: chatMedia?.unreadableAttachmentCount,
      historyExpected: !state.p.isIncognito,
      mediaModelArgument: targetFields?.mediaModelArgument,
      unknownFieldCount: targetFields?.unrecognizedFieldCount,
      // The evidence ring keeps primitives. Retain the scrubbed field names
      // and value shapes so distinct mistakes sharing a fingerprint stay visible.
      unknownFields: targetFields
        ? Object.entries(targetFields.unrecognizedFields)
            .map(([field, shape]) => `${field}=${shape}`)
            .join(", ") || undefined
        : undefined,
      fetchUrlProblem,
      searchScope,
      callbackModeSent,
      missingRequiredCount: targetFields?.missingRequiredFields.length,
      jsonFailure,
    },
    toolValidationTurnEvidence: {
      turnTag: createHash("sha256")
        .update(state.p.ctx.sequenceId)
        .digest("base64url")
        .slice(0, 12),
      // Join this rejection to its persisted call before assessing later calls.
      toolMessageTag,
      historyExpected: !state.p.isIncognito,
      source: evidence.source,
      responseErrorKey: evidence.response?.errorType.errorKey,
      causeErrorKey: evidence.response?.cause?.errorType.errorKey,
      offeredTool: Object.hasOwn(state.p.tools ?? {}, call.toolName),
      wrappedTargetOffered,
      wrappedTargetRemote: Boolean(normalized?.["instanceId"]),
      inspectedTargetSchema: targetFields !== undefined,
      argumentStructure,
      issues: invalidJson
        ? detail
        : safeToolIssues(
            evidence.response
              ? failureMessageForLog(evidence.response, detail)
              : detail,
            raw,
          ),
      mediaReferenceFormat: referenceFormat,
      mediaRefusal:
        routeFailure?.stage === "handler-result" && routeFailure.evidence
          ? mediaRefusalEvidence.safeParse(routeFailure.evidence).data
          : undefined,
      saveDestination:
        routeFailure?.denialCode === "fetch-save-destination-not-writable"
          ? routeFailure.evidence
          : undefined,
      imageBackgroundFormat:
        schemaTarget === IMAGE_CONCAT_ALIAS || schemaTarget === IMAGE_CROP_ALIAS
          ? imageBackgroundFormat(targetInput)
          : undefined,
      imageAspectRatioFormat: aspectRatioFormat,
      imagePromptLimit:
        routeFailure?.denialCode === "image-prompt-too-long-for-model"
          ? z
              .object({
                model: z.string(),
                promptLength: z.number(),
                promptLimit: z.number(),
              })
              .safeParse(routeFailure.evidence).data
          : undefined,
      ...videoFrames,
      targetFields,
      wrapperInputEncoding,
      wrapperInputShape,
      ...(isExecuteWrapper ? describeNestedExecuteToolArgs(input) : {}),
      // The arguments are redacted, so this alone tells a mode this chat does
      // not offer from an invented one (prod 9F7vgmv3).
      callbackModeSent,
      ...wrappedJsonFailure,
      ...(!isExecuteWrapper &&
        isPlainRecord(raw) &&
        Object.hasOwn(raw, "input") && {
          nativeNestedInputShape: describeToolArgShape(input),
          nativeNestedInputEncoding: describeExecuteToolInputEncoding(input),
          nativeNestedTargetMatches:
            typeof raw["toolName"] === "string" &&
            raw["toolName"] === call.toolName,
        }),
      ...(isExecuteWrapper && Array.isArray(arrayInput)
        ? {
            wrapperInputArrayLength: arrayInput.length,
            wrapperInputArrayElements: arrayInput.slice(0, 4).map((value) => ({
              shape: describeToolArgShape(value),
              encoding: describeExecuteToolInputEncoding(value),
            })),
            wrapperInputSingletonShape:
              arrayInput.length === 1
                ? describeToolArgShape(arrayInput[0])
                : undefined,
            wrapperInputSingletonEncoding:
              arrayInput.length === 1
                ? describeExecuteToolInputEncoding(arrayInput[0])
                : undefined,
          }
        : {}),
      normalizedWrapperValidationStage: normalized
        ? issueKind === "wrapper-callback-invalid" ||
          issueKind === "wrapper-callback-inside-input"
          ? "wrapper-callback-mode"
          : describeExecuteToolValidationStage(normalized)
        : undefined,
      normalizedWrapperInputShape: normalized
        ? describeToolArgShape(normalized["input"])
        : undefined,
      wrapperFieldsMovedIntoInput:
        normalized && isPlainRecord(raw) && isPlainRecord(targetInput)
          ? Object.keys(raw).filter(
              (key) =>
                !Object.hasOwn(normalized, key) &&
                Object.hasOwn(targetInput, key),
            ).length
          : undefined,
      apiProvider: state.p.modelConfig.apiProvider,
      providerModel: state.p.modelConfig.providerModel,
      offeredToolCount: Object.keys(state.p.tools ?? {}).length,
      answerVisible: state.p.ctx.turnHasAnswerText,
      completedSteps: state.p.ctx.tokenStepCount,
      forcedAnswerStep: state.p.ctx.forcedAnswerStepUsed,
      // How the call arrived on the wire (delta count, where its arguments
      // first parsed, final size, repair): separates a model that really
      // sent these arguments from a host that split or truncated them.
      wire: wire ? { ...wire } : null,
      // Arguments that are not an object (prod 2026-12-19 -130bhSZC,
      // uncensored-lm): their shape and text encoding, never the value.
      ...(isPlainRecord(raw)
        ? {}
        : {
            argumentsShape: describeToolArgShape(raw),
            argumentsEncoding,
            argumentsJson,
          }),
    },
  };
  const { logger } = state.p;
  if (cutAtOutputLimit) {
    // A limit, not a model mistake: the loop already replaces the SDK's
    // parse error with the note and pauses on a second cut (turn-stop.ts
    // noteTruncatedToolCalls), so no delivery receipt applies.
    logger.info(
      "[AI Stream] Tool arguments cut off at the output limit",
      metadata,
    );
    return detail;
  }
  // A model mistake is a hard error to fix at the root (Max 2026-12-19),
  // grouped per tool + field (fingerprint-evidence). The shared failure row
  // (emitToolResult) skips this call so it is counted once.
  logger.error("[AI Stream] Invalid model tool arguments", metadata);
  markToolFailureLogged(call.toolCallId);
  // A clean call, or JSON the model left unfinished: either way the model gets
  // the error back (corrective SDK notice or tool result). Repaired arguments are
  // ours, not the model's. The silent rename counts the same way: a rejected
  // rename never ends the loop (end-loop.ts), so
  // its error rides the next request. Prod 12-04..12-07 (EIiTX, jY786d,
  // l13mPh): excluding it logged every repaired rename as unexplained.
  if (
    (wire === undefined ||
      wire.repair === "none" ||
      wire.repair === "unparsable") &&
    !call.toolCallId.includes("::dup")
  ) {
    const sdkError = evidence.modelError;
    const resultError =
      evidence.source === "tool-result" || evidence.source === "fallback-result"
        ? evidence.response?.message
        : undefined;
    const receipt =
      sdkError && isSdkToolValidationMessage(sdkError, call.toolName)
        ? toolValidationReceipt(
            call.toolCallId,
            "sdk",
            evidence.source === "recorded-input"
              ? toolValidationNote(call.toolName, issues)
              : sdkError,
          )
        : resultError !== undefined
          ? toolValidationReceipt(call.toolCallId, "result", resultError)
          : undefined;
    if (receipt) {
      reportOnDelivery(
        state,
        receipt,
        "[AI Stream] Invalid model tool arguments",
        metadata,
      );
    }
  }
  return detail;
}
