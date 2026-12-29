/**
 * Tool-call / tool-result / tool-error part handlers for the StreamLoop.
 */

import "server-only";

import { createHash } from "node:crypto";

import { getErrorMessage } from "@ai-sdk/provider";
import { errorResponseSchema } from "next-vibe/core/route/error-response.schema";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { type WidgetData, WidgetDataSchema } from "next-vibe/core/utils/json";
import { parseError } from "next-vibe/core/utils/parse-error";
import {
  CallbackMode,
  EXECUTE_TOOL_ALIAS,
} from "next-vibe/execute-tool/constants";
import { isToolCancellation } from "next-vibe/execute-tool/tool-cancel";
import {
  OperationalOutcome,
  type OperationalOutcomeName,
} from "next-vibe/logger/operational-outcomes";
import {
  httpFailureSource,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import type { LoggerMetadata } from "next-vibe/logger/types";
import {
  EXECUTE_TOOL_ENVELOPE_HINT,
  INVALID_CALLBACK_MODE_HINT,
  loggedToolName,
  safeToolIssues,
  toolArgsForLog,
} from "next-vibe/platforms/ai/tool-arguments";
import { Platform } from "next-vibe/platforms/platforms";
import { z } from "zod";

import { getEndpoint } from "@/generated/endpoints/endpoint";

import type { ToolCall } from "../../../chat/db";
import {
  chatMediaNames,
  inheritChatMediaNames,
} from "../../../chat/storage/chat-media-names";
import { withMediaMarkdownLink } from "../../../chat/storage/storage-url";
import { IMAGE_CONCAT_ALIAS } from "../../../media/image-concat/constants";
import { IMAGE_CROP_ALIAS } from "../../../media/image-crop/constants";
import { parseAspectRatio } from "../../../media/image-generation/aspect-ratio";
import { IMAGE_GEN_ALIAS } from "../../../media/image-generation/constants";
import { IMAGE_ASPECT_RATIO_CHOICES } from "../../../media/image-generation/models";
import { imageBackgroundStringFormat } from "../../../media/shared/image-format";
import { VIDEO_GEN_ALIAS } from "../../../media/video-generation/constants";
import { ApiProvider } from "../../../models/models";
import {
  FETCH_URL_ALIAS,
  FETCH_URL_SHORT_ALIAS,
} from "../../../tools/fetch-url-content/constants";
import { fetchUrlRejection } from "../../../tools/fetch-url-content/public-url";
import { WEB_SEARCH_ALIAS } from "../../../tools/web-search/constants";
import { parseNativeToolName } from "../../providers/native-agent/tool-name";
import { takeToolCallWireEvidence } from "../../providers/wire/tool-call-delta-buffer";
import { createFixtureFetch } from "../../testing/fetch-cache";
import { modelFamily } from "../attachments/vision-fallback";
import {
  liveExecuteToolOutput,
  toolOutputForModel,
} from "../context/tool-output";
import { isValidToolResult, sortObjectKeys } from "../loop/helpers";
import { mediaReferenceFormat } from "../loop/media-reference-format";
import type { StreamLoopState } from "../loop/state";
import { AbortReason, isStreamAbort } from "../run-state/constants";
import type { PendingToolData } from "../run-state/stream";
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
  normalizeWaitingExecuteToolCall,
} from "./execute-tool-args";
import {
  isTurnEndedByUser,
  logToolCallFailure,
  markToolFailureLogged,
  parseToolFailureOutput,
} from "./tool-failure-log";
import {
  isSdkToolValidationMessage,
  toolValidationReceipt,
} from "./tool-validation-delivery";
import {
  toolValidationNote,
  truncatedCallTarget,
  truncatedToolCallNote,
} from "./truncated-tool-calls";

function isPlainRecord(
  v: WidgetData | undefined,
): v is { [key: string]: WidgetData } {
  return (
    typeof v === "object" &&
    v !== null &&
    !Array.isArray(v) &&
    !(v instanceof Date)
  );
}

/**
 * Run the TARGET tool's `requestDefaults` on the args the AI emitted and fold the
 * server-authoritative fields it resolves (e.g. a media-gen `model` from the
 * favorite/skill cascade) back into the recorded args — so the tool message shows
 * what actually ran, not just the AI's partial input. For `execute-tool` the
 * target is the WRAPPED tool and its input is nested under `input`. Never fatal:
 * a resolver hiccup just leaves the recorded args as the AI sent them.
 */
async function enrichToolArgsWithRequestDefaults(
  outerToolName: string,
  toolCallArgs: WidgetData,
  state: StreamLoopState,
  logger: StreamLoopState["p"]["logger"],
): Promise<WidgetData> {
  if (!isPlainRecord(toolCallArgs)) {
    return toolCallArgs;
  }
  const isExecuteWrapper = outerToolName === "execute-tool";
  const targetToolName = isExecuteWrapper
    ? typeof toolCallArgs["toolName"] === "string"
      ? toolCallArgs["toolName"]
      : null
    : outerToolName;
  const targetInput = isExecuteWrapper ? toolCallArgs["input"] : toolCallArgs;
  if (!targetToolName || !isPlainRecord(targetInput)) {
    return toolCallArgs;
  }
  try {
    const { getRouteHandler } = await import("@/generated/routes/handlers");
    const handler = await getRouteHandler(targetToolName).catch(() => null);
    if (!handler?.requestDefaults) {
      return toolCallArgs;
    }
    const patch = await handler.requestDefaults(
      {
        user: state.p.user,
        locale: state.p.locale,
        platform: Platform.AI,
        toolExecutionContext: state.p.toolExecutionContext,
      },
      { requestData: targetInput, urlPathParams: {} },
    );
    if (!patch || Object.keys(patch).length === 0) {
      return toolCallArgs;
    }
    const enrichedInput: { [key: string]: WidgetData } = {
      ...targetInput,
      ...(patch as { [key: string]: WidgetData }),
    };
    return isExecuteWrapper
      ? { ...toolCallArgs, input: enrichedInput }
      : enrichedInput;
  } catch (err) {
    logger.warn("[AI Stream] requestDefaults enrich failed (non-fatal)", {
      targetToolName,
      error: err instanceof Error ? err.message : String(err),
    });
    return toolCallArgs;
  }
}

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

async function logValidationFailure(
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
  const argumentsJson = wire?.jsonFailure
    ? undefined
    : describeMalformedToolJson(raw, argumentsEncoding);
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
    : (mediaReferenceFormat(targetInput, "fileUrl") ??
      mediaReferenceFormat(targetInput, "inputMediaUrl"));
  const aspectRatioFormat =
    schemaTarget === IMAGE_GEN_ALIAS
      ? imageAspectRatioFormat(targetInput)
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
      wireSource: wire ? (wire.promptSource ?? "native") : undefined,
      wireBoundary: wire?.streamBoundary,
      wrappedTargetOffered,
      referenceFormat,
      frameReferenceFormats: videoFrames?.frameReferenceEntries
        ?.map(({ role, urlFormat }) => `${role}=${urlFormat ?? "missing"}`)
        .join(", "),
      aspectRatioFormat,
      imageModelArgument: targetFields?.imageModelArgument,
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
      issues: invalidJson ? detail : safeToolIssues(detail, raw),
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
    // parse error with the note and pauses on a second cut (loop.ts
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

/**
 * The loop stopped on a limit the user is shown (the balance could not pay
 * another step, or the user's own per-turn credit or step limit), so the
 * model could not answer the refusal in this turn. It is stored as the tool
 * result and rides the next turn's history.
 * - No next request at all. Prod 6rxeCp + kfk2vz (2026-12-08 13:51,
 *   UncensoredLM image call, 1 step, then "balance cannot pay another step").
 * - The next request carried this refusal and was accepted (2xx), but the
 *   step it started did not finish with an answer before the limit stopped
 *   the turn. Prod fyJT4TRh (2026-12-08 11:11, UncensoredLM generate_image
 *   with unknown style/nsfw keys: one later 2xx request carrying the
 *   refusal, then the balance stop).
 */
export function stoppedAtUserLimit(
  requests: {
    laterProviderRequests: number;
    laterSuccessfulRequestsCarryingReceipt: number;
  },
  turnEnd: {
    aborted: boolean;
    creditBudgetStopped: boolean;
    turnCreditLimit: boolean;
    turnStepLimit: number | null;
  },
): boolean {
  const limitStop =
    turnEnd.creditBudgetStopped ||
    turnEnd.turnCreditLimit ||
    turnEnd.turnStepLimit !== null;
  return (
    limitStop &&
    !turnEnd.aborted &&
    (requests.laterProviderRequests === 0 ||
      requests.laterSuccessfulRequestsCarryingReceipt > 0)
  );
}

/**
 * A model mistake the model read back counts as an outcome; one it never read
 * (the turn ended first, or the request lost it) stays a warning that says
 * which. Returns false when this turn cannot prove delivery.
 */
function reportOnDelivery(
  state: StreamLoopState,
  receipt: string,
  warning: string,
  metadata: LoggerMetadata,
  outcome: OperationalOutcomeName = OperationalOutcome.MODEL_TOOL_VALIDATION_DELIVERED,
): boolean {
  const { logger, timing, ctx, streamAbortController } = state.p;
  if (!timing) {
    return false;
  }
  timing.reportToolValidation(receipt, (delivered, requests) => {
    if (delivered) {
      logger.info(outcome, metadata);
      return;
    }
    const { signal } = streamAbortController;
    const abortSignalReason =
      signal.reason instanceof Error ? signal.reason : null;
    const turnEnd = {
      aborted: streamAbortController.signal.aborted,
      // Who ended the turn (user stop, tab closed, timeout ...):
      // prod ShKryx 12-09 05:41 had aborted + endLoop and no way to tell a
      // user's stop from our own.
      abortReason:
        abortSignalReason !== null && isStreamAbort(abortSignalReason)
          ? abortSignalReason.reason
          : null,
      creditBudgetStopped: ctx.creditBudgetStopped,
      turnCreditLimit: ctx.reachedTurnCreditLimit !== null,
      turnStepLimit: ctx.reachedTurnStepLimit,
      endLoop: ctx.sdkStopReason === "end-loop",
      sdkStopReason: ctx.sdkStopReason,
      renameRepairsExhausted: ctx.renameRepairsExhausted,
      awaitingConfirmation: ctx.stepHasToolsAwaitingConfirmation,
    };
    if (stoppedAtUserLimit(requests, turnEnd)) {
      logger.info(
        OperationalOutcome.MODEL_TOOL_VALIDATION_TURN_STOPPED,
        metadata,
        {
          refusalOutcome: outcome,
          turnEnd,
        },
      );
      return;
    }
    // A request that carried this exact error was accepted (2xx), then the
    // user stopped the turn or sent a new message before that step finished.
    // Prod EIiTX 12-10 18:00 (GLM empty generate_image input): one later 2xx
    // request carried the correction, abortReason "superseded".
    const endedByUser =
      requests.laterSuccessfulRequestsCarryingReceipt > 0 &&
      turnEnd.aborted &&
      (turnEnd.abortReason === AbortReason.SUPERSEDED ||
        turnEnd.abortReason === AbortReason.USER_CANCELLED);
    if (endedByUser) {
      logger.info(
        OperationalOutcome.MODEL_TOOL_VALIDATION_SENT_USER_ENDED,
        metadata,
        { refusalOutcome: outcome, turnEnd, requests },
      );
      return;
    }
    // The failure itself is already an error row; this is evidence only.
    logger.info(`${warning}: not delivered to the model`, metadata, {
      undeliveredValidation: { ...requests, turnEnd },
    });
  });
  return true;
}

/** The input was accepted: an endLoop on it now counts (rule in end-loop.ts). */
function applyEndLoop(state: StreamLoopState, call: ToolCall): void {
  if (call.callbackMode === CallbackMode.END_LOOP) {
    state.p.ctx.consumerEndLoop.requestEndLoop(call.toolCallId);
  }
}

/** Return type for onToolCall */
export interface ToolCallResult {
  currentAssistantMessageId: string | null;
  currentAssistantContent: string;
  isInReasoningBlock: boolean;
  currentParentId: string | null;
  requiresConfirmation: boolean;
  pendingToolMessage: {
    messageId: string;
    validationIssues?: string;
    toolCallData: {
      toolCall: ToolCall;
      parentId: string | null;
    };
  };
}

/**
 * Process tool-call event from stream
 */
export async function onToolCall(
  state: StreamLoopState,
  part: {
    type: "tool-call";
    toolCallId: string;
    toolName: string;
    messageId?: string;
    input?: WidgetData;
    validationIssues?: string;
    thoughtSignature?: string;
  },
): Promise<ToolCallResult> {
  const {
    ctx,
    threadId,
    model,
    modelConfig,
    skill,
    userId,
    toolsConfig,
    logger,
  } = state.p;
  const { sequenceId, dbWriter } = ctx;
  const nativeTool =
    modelConfig.apiProvider === ApiProvider.NATIVE_AGENT ||
    modelConfig.apiProvider === ApiProvider.CLAUDE_CODE
      ? parseNativeToolName(part.toolName)
      : undefined;

  // Get tool arguments from the AI SDK part.input
  const rawArgs = part.input === undefined ? {} : part.input;
  const toolCallArgs =
    part.validationIssues || nativeTool
      ? rawArgs
      : await enrichToolArgsWithRequestDefaults(
          part.toolName,
          rawArgs,
          state,
          logger,
        );
  const controls = modelDispatchControls(part.toolName, rawArgs);
  ctx.consumerEndLoop.recordCall(
    part.toolCallId,
    part.toolName,
    controls.wrappedToolName,
  );
  const { callbackMode: callbackModeArg } =
    part.validationIssues || nativeTool ? {} : controls;

  // All tool metadata comes from toolsConfig built during setup
  const toolConfig = toolsConfig.get(part.toolName);
  const creditCost = toolConfig?.credits ?? 0;
  // execute-tool validates its target tool's input during execute() before
  // parking an APPROVE call; onToolResult promotes the waiting placeholder to
  // waitingForConfirmation=true and sets stepHasToolsAwaitingConfirmation.
  const deferredExecuteToolApprove =
    part.toolName === EXECUTE_TOOL_ALIAS &&
    callbackModeArg === CallbackMode.APPROVE;
  // requiresConfirmation from toolsConfig takes precedence; callbackMode can also request it
  const requiresConfirmation =
    !part.validationIssues &&
    !deferredExecuteToolApprove &&
    ((toolConfig?.requiresConfirmation ?? false) ||
      callbackModeArg === CallbackMode.APPROVE);

  const prep = await state.ensureAssistantMessage(ctx.currentParentId);

  const toolParentId = prep.currentParentId;

  logger.debug("[AI Stream] Tool confirmation check", {
    toolName: part.toolName,
    toolConfigFound: !!toolConfig,
    requiresConfirmation,
    toolsConfigSize: toolsConfig.size,
    creditCost,
  });

  const toolCallId = part.toolCallId;
  const toolCallData: ToolCall = {
    toolCallId,
    toolName: part.toolName,
    ...(part.messageId ? { isInputStreaming: false } : {}),
    ...(nativeTool &&
      !nativeTool.tool.startsWith("mcp:") && { native: nativeTool }),
    args: toolCallArgs,
    ...(toolCallArgs !== rawArgs && { rawArgs }),
    ...(part.thoughtSignature && { thoughtSignature: part.thoughtSignature }),
    creditsUsed: creditCost,
    requiresConfirmation,
    isConfirmed: false,
    waitingForConfirmation: requiresConfirmation,
    ...(callbackModeArg ? { callbackMode: callbackModeArg } : {}),
  };

  const toolMessageId = part.messageId ?? crypto.randomUUID();

  // Emit MESSAGE_CREATED + TOOL_CALL SSE events + create DB row
  await dbWriter.emitToolCall({
    toolMessageId,
    threadId,
    parentId: toolParentId,
    userId,
    model,
    skill,
    sequenceId,
    toolCall: toolCallData,
  });

  if (requiresConfirmation) {
    logger.debug(
      "[AI Stream] Tool requires confirmation - stream continues, batch aborts at finish-step",
      {
        messageId: toolMessageId,
        toolName: part.toolName,
        isIncognito: state.p.isIncognito,
      },
    );

    return {
      currentAssistantMessageId: prep.currentAssistantMessageId,
      currentAssistantContent: prep.currentAssistantContent,
      isInReasoningBlock: prep.isInReasoningBlock,
      currentParentId: toolParentId,
      requiresConfirmation: true,
      pendingToolMessage: {
        messageId: toolMessageId,
        toolCallData: {
          toolCall: toolCallData,
          parentId: toolParentId,
        },
      },
    };
  }

  logger.debug(
    "[AI Stream] Tool does NOT require confirmation - AI SDK will execute automatically",
    { messageId: toolMessageId, toolName: part.toolName, toolCallId },
  );

  return {
    currentAssistantMessageId: prep.currentAssistantMessageId,
    currentAssistantContent: prep.currentAssistantContent,
    isInReasoningBlock: prep.isInReasoningBlock,
    currentParentId: toolParentId,
    requiresConfirmation: false,
    pendingToolMessage: {
      messageId: toolMessageId,
      validationIssues: part.validationIssues,
      toolCallData: {
        toolCall: toolCallData,
        parentId: toolParentId,
      },
    },
  };
}

/**
 * Process tool-result event from stream
 */
export async function onToolResult(
  state: StreamLoopState,
  part: {
    type: "tool-result";
    toolCallId: string;
    toolName: string;
    output?: WidgetData;
    isError?: boolean;
  },
  pendingToolMessage: PendingToolData | undefined,
): Promise<{
  currentParentId: string | null;
} | null> {
  const {
    ctx,
    toolExecutionContext,
    threadId,
    isIncognito,
    userId,
    emittedToolResultIds,
    logger,
    t,
    model,
    skill,
  } = state.p;
  const { sequenceId, dbWriter } = ctx;

  if (!pendingToolMessage) {
    logger.error(
      "[AI Stream] Tool result received but no pending message found",
      {
        toolCallId: part.toolCallId,
        toolName: part.toolName,
      },
    );
    return null;
  }

  const { messageId: toolMessageId, toolCallData } = pendingToolMessage;

  const output = "output" in part ? part.output : undefined;
  const isError = "isError" in part ? part.isError : false;

  // Detect ErrorResponseType returned as a "successful" tool result.
  // When a tool returns fail({...}) without throwing, the AI SDK treats it as
  // isError=false, but the output is {success: false, message: ..., errorType: ...}.
  const errorMessage =
    output !== null &&
    output !== undefined &&
    typeof output === "object" &&
    !Array.isArray(output) &&
    "success" in output &&
    output.success === false &&
    "message" in output &&
    typeof output.message === "string"
      ? output.message
      : undefined;
  const isErrorResponse = errorMessage !== undefined;

  const effectiveIsError = isError || isErrorResponse;

  const structured =
    isErrorResponse && output !== null && typeof output === "object"
      ? parseToolFailureOutput(output)
      : undefined;
  const toolError = effectiveIsError
    ? (structured ??
      fail({
        message: isErrorResponse
          ? t("errors.toolExecutionErrorDetail", { error: errorMessage })
          : t("errors.toolExecutionError"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }))
    : undefined;

  if (
    toolError?.errorType.errorKey ===
    ErrorResponseTypes.VALIDATION_ERROR.errorKey
  ) {
    // Cancelled tools use the validation response shape on the wire. The
    // model's input was accepted and the tool still needs its stop result.
    if (!isToolCancellation(toolError)) {
      await logValidationFailure(
        state,
        toolCallData.toolCall,
        toolError.message,
        {
          toolMessageId,
          source: "tool-result",
          response: toolError,
        },
      );
    }
  } else {
    applyEndLoop(state, toolCallData.toolCall);
    if (toolError) {
      ctx.consumerEndLoop.failCall(toolCallData.toolCall.toolCallId);
    }
  }

  const serializedOutput =
    output === null || output === undefined
      ? undefined
      : z.json().safeParse(JSON.parse(JSON.stringify(output))).data;
  const cleanedOutput =
    serializedOutput === undefined
      ? undefined
      : sortObjectKeys(serializedOutput);

  const validatedOutput: WidgetData | undefined =
    cleanedOutput !== undefined && isValidToolResult(cleanedOutput)
      ? cleanedOutput
      : undefined;

  // detach: fire-and-forget, AI gets taskId immediately, result arrives later
  // wakeUp: original message is never modified - deferred message carries the real result
  // Both start as "pending" - handleTaskCompletion/resume-stream backfill when done
  const isBackground =
    !effectiveIsError &&
    (toolCallData.toolCall.callbackMode === "detach" ||
      toolCallData.toolCall.callbackMode === "wakeUp");
  // Mark as "pending" for remote wait when:
  // 1. toolExecutionContext.waitingForRemoteResult=true - set by escalateToTask or remote queue WAIT/END_LOOP
  //    before processToolResult is called. This covers escalated tools (e.g. claude-code) whose
  //    own output shape doesn't signal pending.
  // 2. Output shape {status: "status.pending"} - set by execute-tool for remote queue WAIT/wakeUp.
  //    tools-loader unwraps success().data, so output is {status: "status.pending"} directly.
  // NOTE: detach mode also returns {taskId, status: "status.pending"} but that IS the final result
  // (the task was detached successfully). Do NOT treat detach as isWaitingForRemote - its result
  // must be written to DB so handleTaskCompletion can attach the deferred result later.
  const isDetach = toolCallData.toolCall.callbackMode === "detach";
  // Prefer this call's own recorded outcome; the shared flag may have been
  // raised by a parallel sibling still waiting on its remote task.
  let isWaitingForRemote =
    !effectiveIsError &&
    !isDetach &&
    (pendingToolMessage.remoteWait ??
      toolExecutionContext.waitingForRemoteResult === true);
  if (
    !isWaitingForRemote &&
    !effectiveIsError &&
    !isDetach &&
    output !== null &&
    output !== undefined
  ) {
    if (
      typeof output === "object" &&
      !Array.isArray(output) &&
      "status" in output &&
      output.status === "status.pending"
    ) {
      isWaitingForRemote = true;
    } else if (typeof output === "string") {
      try {
        const parsed = z.json().safeParse(JSON.parse(output)).data;
        if (
          typeof parsed === "object" &&
          parsed !== null &&
          !Array.isArray(parsed) &&
          "status" in parsed &&
          parsed.status === "status.pending"
        ) {
          isWaitingForRemote = true;
        }
      } catch {
        // Not JSON, ignore
      }
    }
    // A tool that signals pending via its OUTPUT SHAPE (execute-tool's remote
    // queue WAIT / wakeUp — the loop-remote path where the executor's own
    // execute-tool returns {status:"status.pending"} rather than going through
    // escalateToTask) must ALSO raise the SHARED toolExecutionContext flag. The
    // finish-step abort (REMOTE_TOOL_WAIT) and the SDK stopWhen predicate both
    // key off `toolExecutionContext.waitingForRemoteResult`; without setting it the loop
    // starts another model turn with a pending (result-less) tool message and the
    // AI SDK throws AI_NoOutputGeneratedError → the whole turn surfaces as a
    // STREAM_ERROR instead of cleanly parking in "waiting" for the revival.
    if (isWaitingForRemote) {
      toolExecutionContext.waitingForRemoteResult = true;
    }
  }

  // For wait/wakeUp-escalated tools (isWaitingForRemote=true): the tool message
  // stays in "executing" state with no result - the real result arrives via
  // handleTaskCompletion → resume-stream when the background task completes.
  // Do NOT emit any result now; leave the message as-is in DB.
  // Only on cancel will a "failed/cancelled" result be written (by cancel/repository.ts).
  // A `waiting_for_confirmation` placeholder is NOT a remote-pending result — it
  // is the confirmation gate's/APPROVE mode's authoritative "halt, await user"
  // marker that MUST be written to the tool message (the abort at finish-step +
  // the phase-2 re-execution both key off it). When this tool runs in a PARALLEL
  // batch alongside a genuinely remote-pending sibling, toolExecutionContext's shared
  // `waitingForRemoteResult` flag leaks onto it and would wrongly skip the write,
  // leaving the approve tool message result-less. Never skip a confirmation
  // placeholder.
  const outputRecord = isPlainRecord(output) ? output : undefined;
  const innerResult = outputRecord?.["result"];
  const isConfirmationPlaceholder =
    outputRecord?.["status"] === "waiting_for_confirmation" ||
    (isPlainRecord(innerResult) &&
      innerResult["status"] === "waiting_for_confirmation");
  // A wakeUp DISPATCH result carries a `taskId` — the phase-1 acknowledgement the
  // model MUST see (its two-phase judgement keys off "the dispatch returned a
  // taskId and no responsePath yet"). Unlike `wait` (which has no result at all
  // until revival), wakeUp's `{taskId, status:pending}` IS a real phase-1 result,
  // exactly like detach. On loop-remote the executor's execute-tool returns this
  // via the {status:pending} shape, so isWaitingForRemote is set and the write
  // was SKIPPED — leaving the phase-1 tool message result NULL. The model then
  // read a taskId-less dispatch and (correctly, given the data) judged phase-2
  // FAILED. Write the dispatch result when it carries a taskId; the real output
  // still arrives later as the DEFERRED message via revival.
  const outputHasTaskId = typeof outputRecord?.["taskId"] === "string";
  if (
    isWaitingForRemote &&
    !effectiveIsError &&
    !isConfirmationPlaceholder &&
    !outputHasTaskId
  ) {
    logger.debug(
      "[AI Stream] Skipping tool result emit - tool is waiting for remote task",
      {
        toolMessageId,
        toolName: part.toolName,
      },
    );
    return { currentParentId: toolMessageId };
  }

  // Confirmation-gate marker: execute-tool's requiresConfirmation gate returns
  // { result: { status: "waiting_for_confirmation", toolName } } WITHOUT
  // executing. The gate also mutates the pendingToolMessages entry, but the AI
  // SDK may run execute() before the tool-call event registers that entry
  // (spin-wait race) — then the mutation lands nowhere and the message would
  // finalize as an ordinary completed result, silently skipping the approval
  // UI. The marker in the output is authoritative: force the parked shape.
  // (Same detection as the isWaitingForRemote-skip guard above — reuse it.)
  const gateParked = !effectiveIsError && isConfirmationPlaceholder;

  const toolCallWithResult = normalizeWaitingExecuteToolCall({
    ...toolCallData.toolCall,
    ...(gateParked
      ? {
          requiresConfirmation: true,
          waitingForConfirmation: true,
          isConfirmed: false,
        }
      : effectiveIsError
        ? { waitingForConfirmation: false }
        : {}),
    result: effectiveIsError ? undefined : validatedOutput,
    error: toolError,
    isPartial: false,
    status: effectiveIsError
      ? "failed"
      : isBackground
        ? "pending"
        : "completed",
  });
  if (gateParked) {
    // Mirror of the gate's stream-side effect — guarantees the abort at
    // finish-step even if the per-call snapshot propagation was missed.
    ctx.stepHasToolsAwaitingConfirmation = true;
  }

  try {
    await dbWriter.emitToolResult({
      toolMessageId,
      threadId,
      parentId: toolCallData.parentId,
      userId,
      model,
      skill,
      sequenceId,
      toolCall: toolCallWithResult,
      toolName: part.toolName,
      result: validatedOutput,
      error: toolError,
      skipSseEmit: emittedToolResultIds?.has(toolMessageId),
    });
  } catch (e) {
    logger.error("[AI Stream] Failed to process tool result", parseError(e));
    return null;
  }

  logger.debug("[AI Stream] TOOL MESSAGE_CREATED event sent", {
    messageId: toolMessageId,
    toolName: part.toolName,
    isIncognito,
  });

  // Note: for detach tasks, the execute-tool goroutine handles its own
  // handleTaskCompletion call (WS event, optional wakeUp revival). Do NOT
  // call handleTaskCompletion here - it would race with the goroutine and
  // overwrite the initial { taskId, status, hint } result with null.
  //
  // For wakeUp tools (local or remote): revival is handled by ONE code path:
  // goroutine finishes → handleTaskCompletion → resume-stream → deferred + revival.
  // Do NOT publish wakeUp signals here - that would create duplicate revivals.

  return {
    currentParentId: toolMessageId,
  };
}

/**
 * Process tool-error event from stream.
 *
 * When the AI model calls a tool not in the visible tools set (e.g. discovered
 * via tool-help), the AI SDK emits a tool-error. This handler catches that
 * case and either:
 * 1. Executes the tool via execute-tool (RouteExecuteRepository) if it's in availableTools
 * 2. Returns a "tool disabled by user" error to the model (if not in availableTools)
 * 3. Handles confirmation requirements (if tool requires confirmation)
 *
 * Checks permissions (activeToolNames) and confirmation requirements (toolsConfig)
 * before executing the tool. Mirrors the behavior of a regular tool-call + tool-result
 * flow for tools discovered via tool-help.
 */
export async function onToolError(
  state: StreamLoopState,
  part: {
    type: "tool-error";
    toolCallId: string;
    toolName: string;
    providerExecuted?: boolean;
    /** Raw input from the AI SDK — present even when validation fails before execute(). */
    input?: WidgetData;
    error?: WidgetData | Error;
  },
  pendingToolMessage: PendingToolData | undefined,
): Promise<{
  currentParentId: string | null;
} | null> {
  const {
    ctx,
    threadId,
    userId,
    activeToolNames,
    toolsConfig,
    toolExecutionContext,
    logger,
    t,
    model,
    skill,
  } = state.p;
  const { sequenceId, dbWriter } = ctx;

  if (!pendingToolMessage) {
    // tool-error arrived without a preceding tool-call (e.g. validation failed
    // at the AI SDK layer before our execute() ran). Recover using the input the
    // SDK carries on the error part so the original payload is preserved in DB.
    if (part.input === undefined) {
      logger.warn(
        "[AI Stream] Tool error with no pending message and no input",
        {
          toolName: part.toolName,
          toolCallId: part.toolCallId,
        },
      );
      if (isTurnEndedByUser(state.p.streamAbortController.signal.reason)) {
        return null;
      }
      logToolCallFailure({
        logger,
        toolCallId: part.toolCallId,
        toolName: part.toolName,
        targetToolName: undefined,
        error: fail({
          message: t("errors.toolExecutionFailed"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        }),
        model,
      });
    }
    const prep = await state.ensureAssistantMessage(ctx.currentParentId);
    const toolCallId = part.toolCallId;
    const recoveredToolCall: ToolCall = {
      toolCallId,
      toolName: part.toolName,
      args: part.input === undefined ? null : part.input,
      creditsUsed: 0,
      requiresConfirmation: false,
      isConfirmed: false,
      waitingForConfirmation: false,
      isPartial: false,
      status: "failed",
    };
    const toolMessageId = crypto.randomUUID();
    const parentId = prep.currentParentId;
    await dbWriter.emitToolCall({
      toolMessageId,
      threadId,
      parentId,
      userId,
      model,
      skill,
      sequenceId,
      toolCall: recoveredToolCall,
    });
    const recovered = { toolCall: recoveredToolCall, parentId };
    if (
      typeof part.error === "string" &&
      isSdkToolValidationMessage(part.error, part.toolName)
    ) {
      // Some transports send only tool-error. The SDK's string embeds raw
      // input before the issue details. Exclude that echo from telemetry.
      const issueStart = part.error.lastIndexOf("\nError message: ");
      const issues =
        issueStart >= 0
          ? part.error.slice(issueStart + "\nError message: ".length)
          : part.toolName === EXECUTE_TOOL_ALIAS
            ? EXECUTE_TOOL_ENVELOPE_HINT
            : "Expected a JSON object matching the tool argument schema.";
      return emitOriginalToolError(
        state,
        {
          ...part,
          error: await logValidationFailure(state, recoveredToolCall, issues, {
            toolMessageId,
            source: "provider-input",
            modelError: part.error,
          }),
        },
        toolMessageId,
        recovered,
        ErrorResponseTypes.VALIDATION_ERROR,
      );
    }
    const unknownUnmatchedTool =
      !part.providerExecuted && !(await getEndpoint(part.toolName));
    return emitOriginalToolError(
      state,
      part,
      toolMessageId,
      recovered,
      unknownUnmatchedTool
        ? ErrorResponseTypes.INVALID_REQUEST_ERROR
        : ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    );
  }

  const { messageId: toolMessageId, toolCallData } = pendingToolMessage;

  if (part.providerExecuted && parseNativeToolName(part.toolName)) {
    return emitOriginalToolError(state, part, toolMessageId, toolCallData);
  }

  if (pendingToolMessage.validationIssues) {
    const issues = await logValidationFailure(
      state,
      toolCallData.toolCall,
      pendingToolMessage.validationIssues,
      {
        toolMessageId,
        source: "recorded-input",
        modelError: getErrorMessage(part.error),
      },
    );
    return emitOriginalToolError(
      state,
      { ...part, error: issues },
      toolMessageId,
      toolCallData,
      ErrorResponseTypes.VALIDATION_ERROR,
    );
  }

  // Step 1: Check if tool is allowed (activeToolNames permission layer).
  // null = all tools allowed. If set and tool not in it, it's disabled for this user.
  if (activeToolNames !== null && !activeToolNames.has(part.toolName)) {
    // Could be unknown tool or just disabled - check if it exists at all
    const unknownEndpoint = await getEndpoint(part.toolName);
    if (!unknownEndpoint) {
      // Tool doesn't exist in the catalog: classify as model input (400),
      // matching execute-tool's tool-route-not-in-local-catalog, never 500
      // provider failure (prod 2026-12-22 umTlGGtCnFYW6Q-S).
      return emitOriginalToolError(
        state,
        part,
        toolMessageId,
        toolCallData,
        ErrorResponseTypes.INVALID_REQUEST_ERROR,
      );
    }

    logger.debug(
      "[AI Stream] Tool not in availableTools - returning disabled error to model",
      {
        toolName: part.toolName,
        toolCallId: part.toolCallId,
        messageId: toolMessageId,
      },
    );

    const disabledError = withRouteFailureSource(
      fail({
        message: t("errors.toolDisabledByUser"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      }),
      "endpoint-access",
      "tool-disabled-by-user",
      {
        toolName: part.toolName,
      },
    );
    await settleFallbackOutput(state, part.toolCallId, disabledError);

    const toolCallWithError: ToolCall = {
      ...toolCallData.toolCall,
      error: disabledError,
      isPartial: false,
      // Terminal state: without it the tool message stays status-null
      // forever — a permanently-"pending" dead end in the thread.
      status: "failed",
    };

    await dbWriter.emitToolResult({
      toolMessageId,
      threadId,
      parentId: toolCallData.parentId,
      userId,
      model,
      skill,
      sequenceId,
      toolCall: toolCallWithError,
      toolName: part.toolName,
      result: undefined,
      error: disabledError,
      skipSseEmit: false,
    });

    return { currentParentId: toolMessageId };
  }

  // Step 2: Check confirmation requirements.
  // toolsConfig already has the resolved value from setup.
  // For fallback tools (not in pinnedTools), lazy-load to get definition default.
  const toolConfig = toolsConfig.get(part.toolName);
  let requiresConfirmation = toolConfig?.requiresConfirmation;
  if (requiresConfirmation === undefined) {
    const endpoint = await getEndpoint(part.toolName);
    requiresConfirmation = endpoint?.requiresConfirmation ?? false;
  }

  const args = toolCallData.toolCall.rawArgs ?? toolCallData.toolCall.args;
  let invalidConfirmation: FallbackToolRefusal | null = null;
  let repairedConfirmationArgs: Record<string, WidgetData> | undefined;
  if (requiresConfirmation) {
    const { validateBeforeConfirmation } =
      await import("next-vibe/execute-tool/repository/confirm-validate");
    const { user, locale } = state.p;
    let input: Record<string, WidgetData> | null = null;
    if (isPlainRecord(args)) {
      const { callbackMode, ...directInput } = args;
      input = directInput;
      const repaired = normalizeDiscoveredImageInput(
        part.toolName,
        directInput,
      );
      if (repaired !== directInput) {
        invalidConfirmation = await discoveredToolInputError(
          state,
          part.toolName,
          repaired,
          callbackMode !== undefined &&
            !modelDispatchControls(part.toolName, args).callbackMode,
        );
        // Confirmation dispatches the stored direct args to the endpoint.
        repairedConfirmationArgs = repaired;
        input = repaired;
      }
      if (!invalidConfirmation && part.toolName !== EXECUTE_TOOL_ALIAS) {
        // The card runs what it stores: fill in the chat's files here too.
        const { completeNamedTargetInput } =
          await import("next-vibe/platforms/ai/tools-loader");
        const completed = await completeNamedTargetInput(part.toolName, input, {
          user,
          logger,
          toolExecutionContext,
        });
        if (completed.issues.length > 0) {
          invalidConfirmation = await discoveredToolInputError(
            state,
            part.toolName,
            completed.input,
            false,
            completed.issues,
          );
        } else if (completed.input !== input) {
          repairedConfirmationArgs = completed.input;
          input = completed.input;
        }
      }
    }
    if (!invalidConfirmation) {
      const error = input
        ? await validateBeforeConfirmation({
            ctx: {
              toolName: part.toolName,
              user,
              locale,
              logger,
              toolExecutionContext,
              platform: Platform.AI,
            },
            input,
          })
        : fail({
            message: t("errors.toolExecutionErrorDetail", {
              error:
                part.toolName === EXECUTE_TOOL_ALIAS
                  ? EXECUTE_TOOL_ENVELOPE_HINT
                  : "Expected a JSON object matching the tool argument schema.",
            }),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
      if (error) {
        invalidConfirmation = {
          error,
          validatedInput:
            part.toolName === EXECUTE_TOOL_ALIAS
              ? undefined
              : (input ?? undefined),
        };
      }
    }
  }

  if (requiresConfirmation && !invalidConfirmation) {
    logger.debug(
      "[AI Stream] Fallback tool requires confirmation - emitting TOOL_WAITING",
      {
        toolName: part.toolName,
        toolCallId: part.toolCallId,
        messageId: toolMessageId,
      },
    );

    // Update the tool call data with confirmation info
    const toolCallWithConfirmation: ToolCall = {
      ...toolCallData.toolCall,
      ...(repairedConfirmationArgs && {
        args: repairedConfirmationArgs,
        rawArgs: args,
      }),
      requiresConfirmation: true,
      waitingForConfirmation: true,
      isConfirmed: false,
    };

    // Re-emit the tool call with confirmation data and emit TOOL_WAITING
    await dbWriter.emitToolResult({
      toolMessageId,
      threadId,
      parentId: toolCallData.parentId,
      userId,
      model,
      skill,
      sequenceId,
      toolCall: toolCallWithConfirmation,
      toolName: part.toolName,
      result: undefined,
      error: undefined,
      skipSseEmit: false,
    });

    state.p.ctx.stepHasToolsAwaitingConfirmation = true;
    return {
      currentParentId: toolMessageId,
    };
  }

  // Step 4: Execute the tool (same as regular tool execution). Timed as
  // tool execution: the SDK saw only its own refusal (turn-timing.ts).
  const endFallbackTiming = invalidConfirmation
    ? undefined
    : state.p.timing?.fallbackToolExecution(part.toolCallId, part.toolName);
  const fallbackResult =
    invalidConfirmation ??
    (await executeFallbackTool(state, part.toolName, args, part.toolCallId, {
      toolMessageId,
      leafMessageId: toolCallData.parentId,
    }).finally(() => endFallbackTiming?.()));

  if (fallbackResult && "data" in fallbackResult) {
    applyEndLoop(state, toolCallData.toolCall);
    await settleFallbackOutput(
      state,
      part.toolCallId,
      withMediaMarkdownLink(fallbackResult.data),
    );
    logger.debug(
      "[AI Stream] Tool fallback execution succeeded (discovered via tool-help)",
      {
        toolName: part.toolName,
        toolCallId: part.toolCallId,
        messageId: toolMessageId,
      },
    );

    const toolCallWithResult: ToolCall = {
      ...toolCallData.toolCall,
      result: fallbackResult.data,
      creditsUsed: toolsConfig.get(part.toolName)?.credits ?? 0,
      isPartial: false,
    };

    await dbWriter.emitToolResult({
      toolMessageId,
      threadId,
      parentId: toolCallData.parentId,
      userId,
      model,
      skill,
      sequenceId,
      toolCall: toolCallWithResult,
      toolName: part.toolName,
      result: fallbackResult.data,
      error: undefined,
      skipSseEmit: false,
    });

    logger.debug("[AI Stream] TOOL_RESULT event sent (fallback)", {
      messageId: toolMessageId,
      toolName: part.toolName,
      isIncognito: state.p.isIncognito,
    });

    return {
      currentParentId: toolMessageId,
    };
  }

  // Execution failed with a known error - emit it as a tool result so the model can retry
  if (fallbackResult && "error" in fallbackResult) {
    // executeFallbackTool already logged the failure at the right level.
    logger.debug("[AI Stream] Emitting tool error result to model", {
      toolName: part.toolName,
      errorKey: fallbackResult.error.errorType.errorKey,
      toolCallId: part.toolCallId,
    });

    // Pass the actual error message from the tool so the model gets actionable context,
    // not a generic "please try again" that hides what went wrong.
    const errorResponse = fallbackResult.error;
    if (
      errorResponse.errorType.errorKey ===
        ErrorResponseTypes.VALIDATION_ERROR.errorKey &&
      // A stopped call uses the validation shape; its input was fine.
      !isToolCancellation(errorResponse)
    ) {
      await logValidationFailure(
        state,
        toolCallData.toolCall,
        errorResponse.message,
        {
          toolMessageId,
          source: "fallback-result",
          response: errorResponse,
          validatedInput: fallbackResult.validatedInput,
          validationIssues: fallbackResult.validationIssues,
        },
      );
    } else {
      applyEndLoop(state, toolCallData.toolCall);
      state.p.ctx.consumerEndLoop.failCall(toolCallData.toolCall.toolCallId);
    }
    await settleFallbackOutput(state, part.toolCallId, errorResponse);
    const toolCallWithError: ToolCall = {
      ...toolCallData.toolCall,
      error: errorResponse,
      isPartial: false,
      status: "failed",
    };

    await dbWriter.emitToolResult({
      toolMessageId,
      threadId,
      parentId: toolCallData.parentId,
      userId,
      model,
      skill,
      sequenceId,
      toolCall: toolCallWithError,
      toolName: part.toolName,
      result: undefined,
      error: toolCallWithError.error,
      skipSseEmit: false,
    });

    return {
      currentParentId: toolMessageId,
    };
  }

  // Unknown failure - emit original SDK error
  return emitOriginalToolError(state, part, toolMessageId, toolCallData);
}

/**
 * The model reads a fallback call's real outcome in its next step, shaped and
 * bounded like a native tool result (loop.ts toModelOutput).
 */
async function settleFallbackOutput(
  state: StreamLoopState,
  toolCallId: string,
  outcome: WidgetData | ErrorResponseType,
): Promise<void> {
  const { modelConfig, logger, toolExecutionContext } = state.p;
  const mediaNames = chatMediaNames(toolExecutionContext);
  const fetchImpl = createFixtureFetch(toolExecutionContext, logger);
  const value = WidgetDataSchema.safeParse(
    JSON.parse(JSON.stringify(outcome ?? null)),
  );
  const failedErrorKey =
    errorResponseSchema.safeParse(outcome).data?.errorType.errorKey;
  state.fallbackToolOutputs.settle(
    toolCallId,
    value.success
      ? await toolOutputForModel(
          await liveExecuteToolOutput(
            value.data,
            modelConfig,
            logger,
            mediaNames,
            fetchImpl,
          ),
          mediaNames,
          modelConfig.contextWindow,
        )
      : null,
    failedErrorKey === undefined
      ? undefined
      : failedErrorKey === ErrorResponseTypes.VALIDATION_ERROR.errorKey
        ? "input"
        : "tool",
  );
}

/** A discovered image tool takes its fields directly, even outside execute-tool. */
function normalizeDiscoveredImageInput(
  toolName: string,
  args: Record<string, WidgetData>,
): Record<string, WidgetData> {
  if (toolName !== IMAGE_GEN_ALIAS) {
    return args;
  }
  const { input, ...direct } = args;
  if (!isPlainRecord(input) || Object.hasOwn(input, "callbackMode")) {
    return args;
  }
  // A direct prompt can arrive alongside the repeated envelope. Keep both
  // sources when their fields agree and leave conflicting inputs for validation.
  if (
    typeof (direct["prompt"] ?? input["prompt"]) !== "string" ||
    Object.entries(input).some(
      ([key, value]) => Object.hasOwn(direct, key) && direct[key] !== value,
    )
  ) {
    return args;
  }
  return { ...input, ...direct };
}

/**
 * A discovered (not offered) tool's arguments get the repairs an execute-tool
 * envelope gets: qwen4 sent cortex-list { input: { path } } (prod 2026-12-19
 * 5qqvW1nQ) and read "Unknown key 'input'", because this path skipped the
 * normalization the offered and wrapped paths share.
 */
function normalizeDiscoveredInput(
  toolName: string,
  args: Record<string, WidgetData>,
): Record<string, WidgetData> {
  const enveloped = normalizeExecuteToolArgs({ toolName, input: args });
  const input = enveloped["input"];
  return enveloped["toolName"] === toolName &&
    enveloped["instanceId"] === undefined &&
    enveloped["callbackMode"] === undefined &&
    isPlainRecord(input)
    ? input
    : args;
}

interface FallbackToolRefusal {
  error: ErrorResponseType;
  validatedInput?: Record<string, WidgetData>;
  validationIssues?: readonly string[];
}

async function discoveredToolInputError(
  state: StreamLoopState,
  toolName: string,
  input: Record<string, WidgetData>,
  invalidCallbackMode: boolean,
  openIssues: readonly string[] = [],
): Promise<FallbackToolRefusal | null> {
  const { modelTargetIssues } =
    await import("next-vibe/platforms/ai/tools-loader");
  const issues = await modelTargetIssues(
    toolName,
    input,
    state.p.user,
    "model",
    {
      user: state.p.user,
      locale: state.p.locale,
      platform: Platform.AI,
      toolExecutionContext: state.p.toolExecutionContext,
    },
  );
  issues.push(...openIssues);
  if (invalidCallbackMode) {
    issues.push(
      `callbackMode: expected ${Object.values(CallbackMode).join("|")}`,
    );
  }
  return issues.length > 0
    ? {
        error: fail({
          message: state.p.t("errors.toolExecutionErrorDetail", {
            error: issues.join(". "),
          }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        validatedInput: toolName === EXECUTE_TOOL_ALIAS ? undefined : input,
        validationIssues: issues,
      }
    : null;
}

/**
 * Execute a discovered tool via execute-tool (the single execution path).
 * Returns { data } on success, { error } on failure so callers can forward errors to the model.
 */
async function executeFallbackTool(
  state: StreamLoopState,
  toolName: string,
  args: WidgetData | undefined,
  toolCallId: string,
  callMessage: { toolMessageId: string; leafMessageId: string | null },
): Promise<{ data: WidgetData } | FallbackToolRefusal | null> {
  const { user, locale, logger, model, skill } = state.p;
  const sharedContext = state.p.toolExecutionContext;
  // The same per-call identity tools-loader gives a native call: without it
  // a model's ai-run from an incognito thread counted as a direct background
  // run (prod bzdJzrt 2026-12-15: guest refused; a signed-in user's sub-run
  // would have left incognito), and DETACH task ids lost their call id.
  const toolExecutionContext = {
    ...sharedContext,
    waitingForRemoteResult: false as boolean | undefined,
    callerToolCallId: toolCallId,
    currentToolMessageId: callMessage.toolMessageId,
    leafMessageId: callMessage.leafMessageId ?? sharedContext.leafMessageId,
  };
  inheritChatMediaNames(sharedContext, toolExecutionContext);

  try {
    logger.debug(
      "[AI Stream] Attempting fallback execution for discovered tool",
      { toolName },
    );

    const { runEndpointByName } =
      await import("next-vibe/execute-tool/repository/run-endpoint-by-name");

    // Tool-call args are always a JSON object; narrow the loose WidgetData type.
    if (args !== undefined && !isPlainRecord(args)) {
      return {
        error: fail({
          message: state.p.t("errors.toolExecutionErrorDetail", {
            error:
              toolName === EXECUTE_TOOL_ALIAS
                ? EXECUTE_TOOL_ENVELOPE_HINT
                : "Expected a JSON object matching the tool argument schema.",
          }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
      };
    }
    const rawArgs = args ?? {};
    const controls = modelDispatchControls(toolName, rawArgs);
    const { callbackMode: requestedMode, ...targetArgs } = rawArgs;
    const wrapper = toolName === EXECUTE_TOOL_ALIAS;
    const { completeNamedTargetInput } =
      await import("next-vibe/platforms/ai/tools-loader");
    const { input: inputArgs, issues: openIssues } = wrapper
      ? { input: normalizeExecuteToolArgs(rawArgs), issues: [] }
      : await completeNamedTargetInput(
          toolName,
          normalizeDiscoveredInput(
            toolName,
            normalizeDiscoveredImageInput(toolName, targetArgs),
          ),
          { user, logger, toolExecutionContext },
        );
    const validatedInput = wrapper ? undefined : inputArgs;
    const inputError = await discoveredToolInputError(
      state,
      toolName,
      inputArgs,
      !wrapper && requestedMode !== undefined && !controls.callbackMode,
      openIssues,
    );
    if (inputError) {
      return inputError;
    }
    const callbackMode = wrapper
      ? CallbackMode.WAIT
      : (controls.callbackMode ?? CallbackMode.WAIT);
    const result = await runEndpointByName({
      toolName,
      input: inputArgs,
      callbackMode,
      user,
      locale,
      logger,
      toolExecutionContext,
      platform: Platform.AI,
    });
    // Flags the loop reads from the shared context (tools-loader does the same).
    if (toolExecutionContext.waitingForRemoteResult) {
      sharedContext.waitingForRemoteResult = true;
      sharedContext.pendingTimeoutMs = toolExecutionContext.pendingTimeoutMs;
    }
    if (toolExecutionContext.stepHasToolsAwaitingConfirmation) {
      sharedContext.stepHasToolsAwaitingConfirmation = true;
    }
    sharedContext.suppressedWakeUpToolMessageIds ??=
      toolExecutionContext.suppressedWakeUpToolMessageIds;

    if (!result.success) {
      // The error goes back to the model as its tool result. Bad input /
      // denied / not-found are usually the model's mistake, but schema bugs (enum keys,
      // nested execute-tool args) surfaced here too - keep warn; errorKey splits them.
      const isServerFailure = result.errorType.errorCode >= 500;
      const catalogToolName = loggedToolName(toolName);
      const failureSource = httpFailureSource(result);
      const failure = {
        toolName: catalogToolName,
        threadId: state.p.threadId,
        // A tool still dispatched after the user cancelled means the cancel
        // did not stop the loop (pairs with the client's cancel timeout).
        streamAborted: state.p.streamAbortController.signal.aborted,
        error: safeToolIssues(
          catalogToolName === "[unrecognized]" && toolName.length > 0
            ? result.message.replaceAll(toolName, catalogToolName)
            : result.message,
          rawArgs,
        ),
        errorKey: result.errorType.errorKey,
        errorCode: result.errorType.errorCode,
        serverFailure: isServerFailure,
        causeKey: result.cause?.errorType.errorKey ?? null,
        fallbackToolRefusal: {
          stage: failureSource?.stage ?? null,
          denialCode: failureSource?.denialCode ?? null,
          allowanceScope: result.allowance?.scope ?? null,
          publicRoleDenial: result.publicRoleDenial ?? false,
          callbackMode,
          // The deciding layer's numbers (credit hold: required, available,
          // reserved), so a refusal row shows whether it was correct.
          evidence: failureSource?.evidence ?? null,
        },
        fallbackToolOffer: {
          included: Object.hasOwn(state.p.tools ?? {}, toolName),
          localCatalogMatch: catalogToolName !== "[unrecognized]",
          count: Object.keys(state.p.tools ?? {}).length,
          apiProvider: state.p.modelConfig.apiProvider,
          providerModel: state.p.modelConfig.providerModel,
          finishedSteps: state.p.ctx.tokenStepCount,
        },
        argsShape: describeToolArgShape(args),
        // Top-level key names only (never values): shows whether the model
        // sent a field under another name (repairable) or left it out.
        argKeys: Object.keys(rawArgs).slice(0, 12).join(", "),
        dispatchedArgsShape: describeToolArgShape(inputArgs),
        executeToolTargetShape:
          toolName === EXECUTE_TOOL_ALIAS
            ? describeToolArgShape(rawArgs["toolName"])
            : undefined,
        executeToolInputShape:
          toolName === EXECUTE_TOOL_ALIAS
            ? describeToolArgShape(rawArgs["input"])
            : undefined,
        executeToolInputEncoding:
          toolName === EXECUTE_TOOL_ALIAS
            ? describeExecuteToolInputEncoding(rawArgs["input"])
            : undefined,
        normalizedInputShape:
          toolName === EXECUTE_TOOL_ALIAS
            ? describeToolArgShape(inputArgs["input"])
            : undefined,
        executeToolValidationStage:
          toolName === EXECUTE_TOOL_ALIAS &&
          result.errorType.errorKey === "errorTypes.validation_error"
            ? describeExecuteToolValidationStage(inputArgs)
            : undefined,
        ...(toolName === EXECUTE_TOOL_ALIAS
          ? describeNestedExecuteToolArgs(rawArgs["input"])
          : {}),
        // Which model keeps sending malformed calls (tool-description fix
        // vs model quirk); `repaired` = normalizeExecuteToolArgs changed them.
        model,
        skill: skill ?? null,
        // Only the execute-tool wrapper is normalized; a direct tool call
        // always dispatches a copy without callbackMode, which is no repair.
        repaired: wrapper && inputArgs !== rawArgs,
      };
      // A refused argument (e.g. a reference image for a text-only model)
      // reaches the model as its tool result (fallback-tool-outputs.ts), like
      // a native call's. Count it once the next request carried it.
      // A tool name the catalog does not know is the same kind of mistake:
      // the result names tool-help, and the model reads it on its next step.
      // Prod 2026-12-18 XUwrUQfnqxm3WfFy: UncensoredLM called "upload".
      // A cortex-edit whose find text or path is not in the file is the
      // model's argument too: the 404 names cortex-read / cortex-list and the
      // model recovers on its next step, as a native call's result does
      // (prod 2026-12-19 ZpeG6iNbnrRoR8it: read, then the edit succeeded).
      const argumentRefusal =
        result.errorType.errorKey === ErrorResponseTypes.BAD_REQUEST.errorKey ||
        result.errorType.errorKey ===
          ErrorResponseTypes.VALIDATION_ERROR.errorKey ||
        failureSource?.denialCode === "tool-route-not-in-local-catalog" ||
        failureSource?.denialCode === "cortex-edit-text-not-found" ||
        failureSource?.denialCode === "cortex-edit-target-not-found";
      // A credit refusal its endpoint decided and recorded (route credit
      // precheck, media hold: the turn's own model hold stays reserved for
      // its next step) reaches the model the same way. Prod NfGuLa
      // (2026-12-08): an image call at 1.7 credits next to the turn's hold.
      const creditRefusal =
        result.errorType.errorKey ===
        ErrorResponseTypes.PAYMENT_REQUIRED.errorKey;
      // The failed call's error row is written once for every path where
      // its result is stored (emitToolResult -> logToolCallFailure, grouped
      // per tool + error class). This line keeps the fallback's argument
      // evidence next to it; whether the model read the refusal is evidence
      // too, never a reason to skip the error row (Max 2026-12-19).
      logger.info("[AI Stream] Fallback tool execution failed", failure);
      if ((argumentRefusal || creditRefusal) && !toolCallId.includes("::dup")) {
        reportOnDelivery(
          state,
          toolValidationReceipt(toolCallId, "result", result.message),
          "[AI Stream] Fallback tool execution failed",
          failure,
          creditRefusal
            ? OperationalOutcome.MODEL_TOOL_CREDIT_REFUSAL_DELIVERED
            : OperationalOutcome.MODEL_TOOL_VALIDATION_DELIVERED,
        );
      }
      // Detail that used to arrive via messageParams is now interpolated into
      // the message itself, so it needs no separate append.
      return { error: result, validatedInput };
    }

    // runInProcess wraps success data as { result: actualData } for MCP/AI display.
    // Unwrap it here so the stored tool result matches what tools-loader returns for
    // direct tool calls (the AI sees { tools, ... } not { result: { tools, ... } }).
    const rawData = result.data;
    const nestedResult = isPlainRecord(rawData) ? rawData["result"] : undefined;
    const effectiveData =
      nestedResult !== null &&
      typeof nestedResult === "object" &&
      !Array.isArray(nestedResult)
        ? nestedResult
        : rawData;
    return { data: effectiveData };
  } catch (error) {
    logger.warn("[AI Stream] Fallback tool execution threw", {
      toolName,
      error: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}

/**
 * Emit the original error result when fallback is not possible.
 */
async function emitOriginalToolError(
  state: StreamLoopState,
  part: {
    type: "tool-error";
    toolCallId: string;
    toolName: string;
    error?: WidgetData | Error;
  },
  toolMessageId: string,
  toolCallData: {
    toolCall: ToolCall;
    parentId: string | null;
  },
  errorType = ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
): Promise<{
  currentParentId: string | null;
}> {
  const { ctx, threadId, isIncognito, userId, logger, t, model, skill } =
    state.p;
  const { sequenceId, dbWriter } = ctx;

  // Build a proper ErrorResponseType from the SDK error.
  // We never trust it to be ErrorResponseType; always wrap via fail().
  const sdkError = "error" in part ? part.error : undefined;
  const sdkErrorMessage =
    sdkError &&
    typeof sdkError === "object" &&
    sdkError !== null &&
    "message" in sdkError &&
    typeof sdkError.message === "string"
      ? sdkError.message
      : typeof sdkError === "string"
        ? sdkError
        : undefined;

  const error: ErrorResponseType = sdkErrorMessage
    ? fail({
        message: t("errors.toolExecutionErrorDetail", {
          error: sdkErrorMessage,
        }),
        errorType,
      })
    : fail({
        message: t("errors.toolExecutionFailed"),
        errorType,
      });

  logger.debug("[AI Stream] Tool error event received", {
    toolName: part.toolName,
    error,
    toolCallId: part.toolCallId,
    messageId: toolMessageId,
  });

  const toolCallWithError: ToolCall = {
    ...toolCallData.toolCall,
    error,
    isPartial: false,
    // Terminal state: without it the tool message stays status-null
    // forever — a permanently-"pending" dead end in the thread.
    status: "failed",
  };

  await dbWriter.emitToolResult({
    toolMessageId,
    threadId,
    parentId: toolCallData.parentId,
    userId,
    model,
    skill,
    sequenceId,
    toolCall: toolCallWithError,
    toolName: part.toolName,
    result: undefined,
    error,
    skipSseEmit: false,
  });

  logger.debug("[AI Stream] TOOL_RESULT event sent (error)", {
    messageId: toolMessageId,
    toolName: part.toolName,
    isIncognito,
  });

  return {
    currentParentId: toolMessageId,
  };
}
