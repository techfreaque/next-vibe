/**
 * Repair common execute-tool argument mistakes before
 * the call fails validation and costs the model a retry round-trip:
 *
 *  1. The real call nested one level too deep:
 *       { callbackMode: "wait", input: { toolName: "cortex-write", input: {...} } }
 *     → { callbackMode: "wait", toolName: "cortex-write", input: {...} }
 *  2. A recognized callbackMode in the wrong case is canonicalized. Other
 *     values survive for validation.
 *  3. `input` sent as a JSON-encoded string instead of an object
 *     (kimi-k3 / glm-5.3, prod 2026-11-17) → parsed, when it is valid JSON,
 *     or when it is one of the two broken shapes the wire repair knows (an
 *     object closed too early, or the object sent twice; glm-5.3 /
 *     venice-deepseek, prod 2026-11-25 "malformed-json"), or when it is the
 *     residue of an XML-style nested parameter ("toolName>tool-help",
 *     "<path>/a</path>"): hosts that parse tool calls from XML tags flatten
 *     a nested object into its tag text (minimax-m3.1-flash on Inferact,
 *     prod 2026-11-30), or when it is a hand-written object whose strings
 *     hold raw newlines, unescaped quotes or stray backslashes (a whole
 *     source file in cortex-write content, glm-5.3, prod 2026-12-17).
 *  4. Target fields sent next to the envelope instead of inside `input`
 *     ({ toolName, path, input: { maxLines } }) move into `input` when no
 *     field would be overwritten.
 *  5. The whole target envelope repeated inside `input` for a target without
 *     an `input` field ({ toolName: "rename-thread", input: { toolName:
 *     "rename-thread", input: { title } } }) unwraps to the inner input.
 *  6. The tool-help lookup written backwards ({ toolName: "generate_image",
 *     input: { toolName: "tool-help" } }) becomes the lookup it names.
 *  7. Move an unambiguous synchronous callback mode to the dispatcher
 *     envelope so validation, execution and the loop read the same control.
 *  8. A rename-thread call without the outer target, with target and title
 *     nested below the description, gets its envelope back.
 *  9. A run_code call whose `input` is the code itself as plain text (or a
 *     fenced code block) instead of `{ code }` becomes `{ code }`: the
 *     target's only required field (deepseek-v4.1-flash on NanoGPT, prod
 *     2026-12-19 msbEktNrJTEsqBY4, 24 occ, a 3,740-char script).
 * 10. An endLoop call with only a title (and preview) and no target becomes
 *     the rename-thread call it can only be.
 *
 * Anything else is returned unchanged so genuine mistakes (e.g. no toolName at
 * all, or only a tool's name inside `input`) still produce the validation error
 * the model learns from.
 */

import { mediaUrlSchema } from "next-vibe/agent/chat/storage/storage-url";
import {
  THREAD_MESSAGE_SEARCH_TOOL,
  THREAD_MESSAGES_ALIAS,
} from "next-vibe/agent/chat/threads/[threadId]/messages/constants";
import { CHAT_THREADS_ALIAS } from "next-vibe/agent/chat/threads/constants";
import { THREAD_MEDIA_LIST_ALIAS } from "next-vibe/agent/chat/threads/media/constants";
import {
  THREAD_PREVIEW_MAX_CHARS,
  THREAD_RENAME_ALIAS,
} from "next-vibe/agent/chat/threads/rename/constants";
import { noteHeader } from "next-vibe/agent/cortex/_shared/text-utils";
import {
  CORTEX_DELETE_ALIAS,
  CORTEX_EDIT_ALIAS,
  CORTEX_LIST_ALIAS,
  CORTEX_MOVE_ALIAS,
  CORTEX_READ_ALIAS,
  CORTEX_REVISION_ALIAS,
  CORTEX_SAVE_MEDIA_ALIAS,
  CORTEX_SEARCH_ALIAS,
  CORTEX_WRITE_ALIAS,
} from "next-vibe/agent/cortex/constants";
import { AUDIO_CONCAT_ALIAS } from "next-vibe/agent/media/audio-concat/constants";
import { AUDIO_TRIM_ALIAS } from "next-vibe/agent/media/audio-trim/constants";
import { DESCRIBE_AUDIO_ALIAS } from "next-vibe/agent/media/describe-audio/constants";
import { DESCRIBE_IMAGE_ALIAS } from "next-vibe/agent/media/describe-image/constants";
import { DESCRIBE_VIDEO_ALIAS } from "next-vibe/agent/media/describe-video/constants";
import {
  IMAGE_CONCAT_ALIAS,
  IMAGE_CONCAT_LAYOUTS,
} from "next-vibe/agent/media/image-concat/constants";
import { IMAGE_CROP_ALIAS } from "next-vibe/agent/media/image-crop/constants";
import { IMAGE_GEN_ALIAS } from "next-vibe/agent/media/image-generation/constants";
import { ImageGenModelId } from "next-vibe/agent/media/image-generation/models";
import { UPSCALE_IMAGE_ALIAS } from "next-vibe/agent/media/image-upscale/constants";
import { MUSIC_GEN_ALIAS } from "next-vibe/agent/media/music-generation/constants";
import { musicDurationFor } from "next-vibe/agent/media/music-generation/enum";
import { MusicGenModelId } from "next-vibe/agent/media/music-generation/models";
import { IMAGE_BACKGROUND_PATTERN } from "next-vibe/agent/media/shared/image-format";
import { TEXT_TO_SPEECH_ALIAS } from "next-vibe/agent/media/text-to-speech/constants";
import {
  VOICE_BLOCK_ALIAS,
  VOICE_DELETE_ALIAS,
  VOICE_UPDATE_ALIAS,
} from "next-vibe/agent/media/text-to-speech/voices/constants";
import { VIDEO_AUDIO_EXTRACT_ALIAS } from "next-vibe/agent/media/video-audio-extract/constants";
import { VIDEO_AUDIO_MUX_ALIAS } from "next-vibe/agent/media/video-audio-mux/constants";
import { VIDEO_FRAME_ALIAS } from "next-vibe/agent/media/video-frame/constants";
import {
  VIDEO_DURATION_MAX_SECONDS,
  VIDEO_GEN_ALIAS,
} from "next-vibe/agent/media/video-generation/constants";
import { VideoGenModelId } from "next-vibe/agent/media/video-generation/models";
import { VIDEO_TRIM_ALIAS } from "next-vibe/agent/media/video-trim/constants";
import { VIDEO_UPSCALE_ALIAS } from "next-vibe/agent/media/video-upscale/pricing";
import { MODEL_LIST_ALIAS } from "next-vibe/agent/models/list/constants";
import {
  SKILL_CREATE_ALIAS,
  SKILL_DELETE_ALIAS,
  SKILL_EXPORT_ALIAS,
  SKILL_GET_ALIAS,
  SKILL_PUBLISH_ALIAS,
  SKILL_REPORT_ALIAS,
  SKILL_UPDATE_ALIAS,
  SKILL_VOTE_ALIAS,
} from "next-vibe/agent/skills/constants";
import {
  ContentLevel,
  ModelSelectionType,
  ModelSelectionTypeDB,
} from "next-vibe/agent/skills/enum";
import {
  FAVORITE_CREATE_ALIAS,
  FAVORITE_DELETE_ALIAS,
  FAVORITE_GET_ALIAS,
  FAVORITE_UPDATE_ALIAS,
  FAVORITES_LIST_ALIAS,
} from "next-vibe/agent/skills/favorites/constants";
import {
  FETCH_URL_ALIAS,
  FETCH_URL_SHORT_ALIAS,
} from "next-vibe/agent/tools/fetch-url-content/constants";
import {
  RUN_CODE_ALIAS,
  RUN_CODE_KEBAB_ALIAS,
} from "next-vibe/agent/tools/run-code/constants";
import { WEB_SEARCH_ALIAS } from "next-vibe/agent/tools/web-search/constants";
import { getFullPath } from "next-vibe/core/core-utils/path";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { type WidgetData, WidgetDataSchema } from "next-vibe/core/utils/json";
import { AWAIT_TASK_ALIAS } from "next-vibe/execute-tool/await-task/constants";
import {
  CallbackMode,
  CallbackModeDB,
  EXECUTE_TOOL_ALIAS,
} from "next-vibe/execute-tool/constants";
import { nameWords } from "next-vibe/execute-tool/repository/closest-names";
import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";
import {
  CRON_DELETE_ALIAS,
  CRON_GET_ALIAS,
  CRON_UPDATE_ALIAS,
} from "next-vibe/tasks/cron/[id]/constants";
import { z } from "zod";

import { CONTACT_FORM_ALIAS } from "@/contact/constants";
import {
  SUPPORT_TICKET_ADMIN_REPLY_ALIAS,
  SUPPORT_TICKET_ALIAS,
  SUPPORT_TICKET_REPLY_ALIAS,
  SUPPORT_TICKETS_ALIAS,
} from "@/contact/tickets/constants";
import { CREDITS_HISTORY_ALIAS } from "@/credits/history/constants";

import type { ToolCall } from "../../../chat/db";
import {
  balancedJsonEnd,
  maskedMarkupShape,
  maskedMarkupTailShape,
} from "../../providers/wire/prompt-tool-call-parser";
import {
  describeJsonFailure,
  parsesAsJson,
  repairToolArguments,
} from "../../providers/wire/tool-args-repair";
import { AI_RUN_ALIAS, AI_RUN_ALIASES } from "../../run/constants";
import {
  countUnquotedEscapedBreaks,
  reescapeLooseJsonObject,
} from "./loose-json-record";

interface ArgsRecord {
  [key: string]: WidgetData;
}

function isRecord(value: WidgetData): value is ArgsRecord {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    !(value instanceof Date)
  );
}

/** Find a full self envelope behind layers that carry only an input record. */
function findNestedSelfEnvelope(
  toolName: string,
  args: ArgsRecord,
): ArgsRecord | undefined {
  let envelope = args;
  while (
    Object.keys(envelope).length === 1 &&
    Object.hasOwn(envelope, "input")
  ) {
    const inner = envelope["input"];
    if (!isRecord(inner)) {
      return undefined;
    }
    if (
      Object.keys(inner).length === 2 &&
      Object.hasOwn(inner, "toolName") &&
      inner["toolName"] === toolName &&
      Object.hasOwn(inner, "input") &&
      isRecord(inner["input"])
    ) {
      return inner;
    }
    envelope = inner;
  }
  return undefined;
}

/** Describe model arguments without storing their contents in the error log. */
export function describeToolArgShape(value: WidgetData): string {
  if (value === undefined) {
    return "missing";
  }
  if (value === null) {
    return "null";
  }
  if (isRecord(value)) {
    return Object.keys(value).length === 0 ? "empty-record" : "record";
  }
  return Array.isArray(value) ? "array" : typeof value;
}

/** Bounded argument structure for receipts. Both values and keys can be private. */
export function describeToolArgStructure(value: WidgetData, depth = 2): string {
  const shape = describeToolArgShape(value);
  if (depth === 0) {
    return shape;
  }
  if (Array.isArray(value)) {
    const items = value
      .slice(0, 4)
      .map((item) => describeToolArgStructure(item, depth - 1));
    return `array(${value.length})[${items.join(",")}]`;
  }
  if (isRecord(value)) {
    const fields = Object.keys(value);
    const types = fields
      .slice(0, 8)
      .map((field) => describeToolArgStructure(value[field], depth - 1))
      .toSorted();
    return `record(${fields.length})[${types.join(",")}]`;
  }
  return shape;
}

function without(record: ArgsRecord, key: string): ArgsRecord {
  return Object.fromEntries(Object.entries(record).filter(([k]) => k !== key));
}

/**
 * The mode written one level too deep, when the outer level does not ask for
 * another one. No target takes this field, so it can only be the call's own:
 * execute-tool moves it the same way (execute-tool/repository/envelope.ts).
 */
function misplacedMode(
  inner: WidgetData,
  outer: WidgetData,
): (typeof CallbackModeDB)[number] | undefined {
  return outer === undefined || outer === inner
    ? CallbackModeDB.find((mode) => mode === inner)
    : undefined;
}

function isKnownCallbackMode(value: WidgetData): boolean {
  return CallbackModeDB.some((mode) => mode === value);
}

/** The mode a refused call asked for: one of our own words, or only its type. */
export function describeCallbackMode(value: WidgetData): string {
  if (typeof value !== "string") {
    return `other-${describeToolArgShape(value)}`;
  }
  // A long string holds more than a mode: its length and punctuation tell
  // what was written there, never its text.
  return isKnownCallbackMode(value)
    ? value
    : `other-string(${value.length}${["{", "<", "input", "title"]
        .filter((mark) => value.includes(mark))
        .map((mark) => `,${mark}`)
        .join("")})`;
}

function normalizeSkillVariantSelection(variant: WidgetData): WidgetData {
  if (!isRecord(variant) || !isRecord(variant["modelSelection"])) {
    return variant;
  }
  const selection = variant["modelSelection"];
  const type = selection["selectionType"];
  const canonical = ModelSelectionTypeDB.find(
    (value) => value.split(".").at(-1) === type,
  );
  return canonical
    ? { ...variant, modelSelection: { ...selection, selectionType: canonical } }
    : variant;
}

/** A JSON-encoded object string as a record; null when it is anything else. */
function parseRecordString(value: string): ArgsRecord | null {
  const trimmed = value.trim();
  const json =
    /^```(?:json)?\s*\r?\n([\s\S]*?)\r?\n```$/i.exec(trimmed)?.[1]?.trim() ??
    trimmed;
  if (!json.startsWith("{")) {
    return null;
  }
  try {
    const parsed = WidgetDataSchema.safeParse(
      JSON.parse(repairToolArguments(json).text),
    ).data;
    return isRecord(parsed) ? parsed : null;
  } catch {
    // A hand-written object around a large text body: raw newlines,
    // unescaped quotes or stray backslashes inside its strings (glm-5.3
    // cortex-write with a whole source file, prod 2026-12-17).
    const reescaped = reescapeLooseJsonObject(json);
    if (reescaped === null) {
      // Truncated or not an object (garbage like `<arg_value>`): leave it,
      // the validation error tells the model what to fix.
      return null;
    }
    try {
      const parsed = WidgetDataSchema.safeParse(JSON.parse(reescaped)).data;
      return isRecord(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }
}

/** One `<key>value</key>` pair, or the `key>value` residue a host leaves. */
const TAG_PAIR =
  /\s*<?([A-Za-z_][A-Za-z0-9_]*)>([^<>]*?)(?:<\/\1>)?\s*(?=<|$|[A-Za-z_][A-Za-z0-9_]*>)/y;

/**
 * Tag text left where a nested object was expected, as a record. Only when the
 * whole string is identifier-keyed pairs; anything else stays a string so the
 * validation error asks the model for a JSON object.
 */
function parseTaggedRecord(value: string): ArgsRecord | null {
  const text = value.trim();
  if (!text.includes(">")) {
    return null;
  }
  const out: ArgsRecord = {};
  TAG_PAIR.lastIndex = 0;
  while (TAG_PAIR.lastIndex < text.length) {
    const match = TAG_PAIR.exec(text);
    const key = match?.[1];
    const entry = match?.[2]?.trim();
    if (!match || !key || !entry || Object.hasOwn(out, key)) {
      return null;
    }
    out[key] = entry;
  }
  return Object.keys(out).length > 0 ? out : null;
}

/** Recover a single structured input without accepting an ambiguous array. */
function parseWrappedInput(value: WidgetData): ArgsRecord | null {
  const input = Array.isArray(value) && value.length === 1 ? value[0] : value;
  if (typeof input === "string") {
    return parseRecordString(input) ?? parseTaggedRecord(input);
  }
  return isRecord(input) ? input : null;
}

function endsWithUnescapedQuote(text: string): boolean {
  if (!text.endsWith('"')) {
    return false;
  }
  let backslashes = 0;
  for (let i = text.length - 2; i >= 0 && text[i] === "\\"; i -= 1) {
    backslashes += 1;
  }
  return backslashes % 2 === 0;
}

/**
 * A stringified JSON object whose value string closed cleanly with an
 * unescaped quote, missing only the final `}` (prod 2026-12-22 8iUbp1fJMVnULXlb:
 * glm-5.3-uncensored calling run_code with a 10 KB `{"code": "..."}` string
 * missing the closing brace). Strict JSON guarantees every internal quote was
 * escaped; for run_code, loose re-escaping is also accepted when the decoded
 * object holds only `code` (and optional `files`). An object inside that one
 * may have closed: only the outer brace is missing (cortex-write, 2026-12-31).
 */
function parseObjectStringMissingClosingBrace(
  value: string,
  allowLooseForRunCode: boolean,
): ArgsRecord | null {
  const trimmed = value.trim();
  if (
    !trimmed.startsWith("{") ||
    !(trimmed.endsWith("}") || endsWithUnescapedQuote(trimmed))
  ) {
    return null;
  }
  const closed = `${trimmed}}`;
  try {
    const parsed = WidgetDataSchema.safeParse(JSON.parse(closed)).data;
    if (isRecord(parsed) && Object.keys(parsed).length > 0) {
      return parsed;
    }
  } catch {
    if (!allowLooseForRunCode || trimmed.endsWith("}")) {
      return null;
    }
    const decoded = parseRecordString(closed);
    if (
      decoded &&
      typeof decoded["code"] === "string" &&
      Object.keys(decoded).every((key) => key === "code" || key === "files")
    ) {
      return decoded;
    }
  }
  return null;
}

const RUN_CODE_TARGETS: readonly string[] = [
  RUN_CODE_ALIAS,
  RUN_CODE_KEBAB_ALIAS,
  "python",
];

function isRunCodeTarget(target: WidgetData): boolean {
  return (
    typeof target === "string" &&
    RUN_CODE_TARGETS.some(
      (alias) => target === alias || target.endsWith(`__${alias}`),
    )
  );
}

/**
 * The script a model sent as run_code's whole `input`: plain text or one
 * fenced block. JSON-looking text stays a string (a broken object is a
 * mistake the validation error explains, not code).
 */
function plainTextCode(value: string): string | null {
  const trimmed = value.trim();
  const fenced = /^```[A-Za-z0-9_+-]*[ \t]*\r?\n([\s\S]*?)\r?\n?```$/.exec(
    trimmed,
  )?.[1];
  const code = fenced ?? trimmed;
  if (code.trim().length === 0 || /^[{[]/.test(code.trim())) {
    return null;
  }
  return code;
}

/**
 * The rest of a `{"code": "..."}` object whose opening was lost: still
 * JSON-escaped, on one line, ending in `"}`. Taken as plain text, its `\n`
 * stayed in the script (deepseek-v4.1-flash, prod 2026-12-20 and 12-23).
 */
function codeWithoutObjectOpening(value: string): string | null {
  const text = value.trim();
  if (
    /^["{[]/.test(text) ||
    !/"\s*\}$/.test(text) ||
    /[\r\n]/.test(text) ||
    countUnquotedEscapedBreaks(text) === 0
  ) {
    return null;
  }
  const decoded = parseRecordString(`{"code":"${text}`);
  return decoded &&
    Object.keys(decoded).length === 1 &&
    typeof decoded["code"] === "string"
    ? decoded["code"]
    : null;
}

const DISPATCH_CONTROL_LIKE =
  /^(?:end[_-]?loop|callback[_-]?mode|instance[_-]?id)$/i;

const ENVELOPE_KEYS = new Set([
  "toolName",
  "input",
  "callbackMode",
  "instanceId",
]);

/** Distinguish invalid JSON from a plain string without logging model input. */
export function describeExecuteToolInputEncoding(
  value: WidgetData,
): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }
  const trimmed = value.trim();
  if (trimmed.startsWith("```")) {
    return "code-fence";
  }
  if (trimmed.length === 0) {
    return "empty-string";
  }
  try {
    const parsed = WidgetDataSchema.safeParse(JSON.parse(trimmed)).data;
    return isRecord(parsed) ? "json-object" : "json-non-object";
  } catch {
    return trimmed.startsWith("{") || trimmed.startsWith("[")
      ? "malformed-json"
      : "plain-text";
  }
}

function jsonPunctuationOnly(shape: string): string {
  return shape.replace(/[^a9{}[\]":,'\\\s]+/gu, "a");
}

/** Describe the broken delimiters without storing argument values. */
export function describeMalformedToolJson(
  value: WidgetData,
  encoding: string | undefined,
):
  | {
      reason: ReturnType<typeof describeJsonFailure>;
      chars: number;
      shape: string;
      tailShape: string | null;
    }
  | undefined {
  if (typeof value !== "string" || encoding !== "malformed-json") {
    return undefined;
  }
  const json = value.trim();
  const firstValueEnd = balancedJsonEnd(json, 0);
  const firstParsableChars =
    firstValueEnd !== null &&
    firstValueEnd < json.length &&
    parsesAsJson(json.slice(0, firstValueEnd))
      ? firstValueEnd
      : null;
  return {
    reason: describeJsonFailure(json, firstParsableChars),
    chars: json.length,
    shape: jsonPunctuationOnly(maskedMarkupShape(json)),
    tailShape:
      json.length > 120
        ? jsonPunctuationOnly(maskedMarkupTailShape(json))
        : null,
  };
}

/** A valid outer tool call can still contain broken JSON in its input string. */
export function describeWrappedJsonFailure(
  value: WidgetData,
  encoding: string | undefined,
): {
  wrapperInputJsonFailure?: ReturnType<typeof describeJsonFailure>;
  wrapperInputJsonChars?: number;
  wrapperInputJsonShape?: string;
  wrapperInputJsonTailShape?: string | null;
} {
  const failure = describeMalformedToolJson(value, encoding);
  if (!failure) {
    return {};
  }
  return {
    wrapperInputJsonFailure: failure.reason,
    wrapperInputJsonChars: failure.chars,
    wrapperInputJsonShape: failure.shape,
    wrapperInputJsonTailShape: failure.tailShape,
  };
}

/** The tool a dispatcher call names inside `input` without naming one itself. */
export function nestedTargetName(args: ArgsRecord): string | undefined {
  const input = args["input"];
  const name = isRecord(input) ? input["toolName"] : undefined;
  return !Object.hasOwn(args, "toolName") &&
    typeof name === "string" &&
    name.trim() !== ""
    ? name
    : undefined;
}

export function describeNestedExecuteToolArgs(value: WidgetData): {
  nestedExecuteToolTargetShape?: string;
  nestedExecuteToolInputShape?: string;
  nestedExecuteToolSiblingFields?: boolean;
} {
  if (!isRecord(value)) {
    return {};
  }
  return {
    nestedExecuteToolTargetShape: describeToolArgShape(value["toolName"]),
    nestedExecuteToolInputShape: describeToolArgShape(value["input"]),
    nestedExecuteToolSiblingFields: Object.keys(value).some(
      (key) =>
        !["toolName", "input", "callbackMode", "instanceId"].includes(key),
    ),
  };
}

export function describeExecuteToolValidationStage(args: ArgsRecord): string {
  const target = args["toolName"];
  if (typeof target !== "string" || target.length === 0) {
    return "wrapper-target";
  }
  const input = args["input"];
  if (input !== undefined && !isRecord(input)) {
    return "wrapper-input";
  }
  return "wrapper-target-and-input-valid";
}

/**
 * A target field written both next to the envelope and inside `input` with the
 * same value says one thing twice (glm-5.3, prod 2026-12-26 vBIlY5Pu: ai-run
 * with skill in both places). Different values stay for validation.
 */
function withoutRepeatedInputFields(envelope: ArgsRecord): ArgsRecord {
  const input = envelope["input"];
  if (!isRecord(input)) {
    return envelope;
  }
  let result = envelope;
  for (const [key, value] of Object.entries(envelope)) {
    if (
      !ENVELOPE_KEYS.has(key) &&
      Object.hasOwn(input, key) &&
      JSON.stringify(input[key]) === JSON.stringify(value)
    ) {
      result = without(result, key);
    }
  }
  return result;
}

export function normalizeExecuteToolArgs(args: ArgsRecord): ArgsRecord {
  const out = withoutRepeatedInputFields(repairExecuteToolEnvelope(args));
  const target = out["toolName"];
  const input = out["input"];
  if (
    typeof target !== "string" ||
    out["instanceId"] !== undefined ||
    !isRecord(input)
  ) {
    return out;
  }
  // The local image call already names its tool and model. Move the only
  // nested prompt up one level when no other fields can conflict with it.
  const nestedImageInput = Object.hasOwn(input, "input")
    ? input["input"]
    : undefined;
  if (
    target === IMAGE_GEN_ALIAS &&
    Object.hasOwn(out, "toolName") &&
    Object.keys(input).length === 2 &&
    Object.hasOwn(input, "model") &&
    typeof input["model"] === "string" &&
    isRecord(nestedImageInput) &&
    Object.keys(nestedImageInput).length === 1 &&
    Object.hasOwn(nestedImageInput, "prompt") &&
    typeof nestedImageInput["prompt"] === "string"
  ) {
    return {
      ...out,
      input: { model: input["model"], prompt: nestedImageInput["prompt"] },
    };
  }
  // tool-help has no path: a query inside a Cortex folder is a file search
  // (prod 2027-01-01 63yZ97QX: { query, path, pageSize }).
  if (
    target === TOOL_HELP_ALIAS &&
    typeof input["query"] === "string" &&
    typeof input["path"] === "string" &&
    input["path"].startsWith("/") &&
    Object.keys(input).every(
      (key) => key === "query" || key === "path" || key === "pageSize",
    )
  ) {
    const { pageSize, ...search } = input;
    return {
      ...out,
      toolName: CORTEX_SEARCH_ALIAS,
      input:
        typeof pageSize === "number" && Number.isInteger(pageSize)
          ? { ...search, maxResults: Math.min(Math.max(pageSize, 1), 50) }
          : search,
    };
  }
  // tool-help describes tools and has no model filter: a call with one is a
  // call of the model list (prod 63yZ97QX). Which tool or category it named
  // and how many tools per page it wanted say nothing about models.
  if (target === TOOL_HELP_ALIAS) {
    const listing =
      input["toolName"] === MODEL_LIST_ALIAS && isRecord(input["input"])
        ? input["input"]
        : input;
    if (
      MODEL_FILTERS.some((key) => Object.hasOwn(listing, key)) &&
      Object.keys(listing).every(
        (key) =>
          MODEL_FILTERS.includes(key) ||
          key === "query" ||
          key === "page" ||
          TOOL_CHOICE_FIELDS.includes(key),
      )
    ) {
      return normalizeExecuteToolArgs({
        ...out,
        toolName: MODEL_LIST_ALIAS,
        input: TOOL_CHOICE_FIELDS.reduce(without, listing),
      });
    }
  }
  // A media model id used as the tool name is a call of that model's tool
  // with the model picked (prod 2026-12-20: glm-5.3 sent execute-tool
  // { toolName: "flux-3-klein", input: { prompt } }). The model stays the
  // one the caller named; a different model in input stays for validation.
  const mediaTool = MEDIA_MODEL_TOOLS.find(({ ids }) => ids.has(target));
  if (
    mediaTool &&
    (input["model"] === undefined || input["model"] === target)
  ) {
    return normalizeExecuteToolArgs({
      ...out,
      toolName: mediaTool.tool,
      input: { ...input, model: target },
    });
  }
  // Direct calls rename field aliases in tools-loader; a call through the
  // envelope gets the same renames (prod 2026-12-19 yD3TDtGR: generate_video
  // with durationSeconds, wrapped in execute-tool, was rejected).
  const renamed = renameToolFieldAliases(target, null, input);
  return renamed === input ? out : { ...out, input: renamed };
}

/** Filters only the model list has. */
const MODEL_FILTERS: readonly string[] = [
  "modelType",
  "inputType",
  "contentLevel",
];

/** Invented yes-or-no fields of the model list and the filter they mean. */
const MODEL_FLAGS = [
  ["supportsReferenceImage", "inputType", "image"],
  ["unsafe", "contentLevel", ContentLevel.UNCENSORED],
] as const;

/** Fields of tool-help that choose among tools and that the model list lacks. */
const TOOL_CHOICE_FIELDS: readonly string[] = [
  "toolName",
  "category",
  "pageSize",
];

/** Media generation tools and the model ids each one takes. */
const MEDIA_MODEL_TOOLS: readonly {
  tool: string;
  ids: ReadonlySet<string>;
}[] = [
  {
    tool: IMAGE_GEN_ALIAS,
    ids: new Set<string>(Object.values(ImageGenModelId)),
  },
  {
    tool: VIDEO_GEN_ALIAS,
    ids: new Set<string>(Object.values(VideoGenModelId)),
  },
  {
    tool: MUSIC_GEN_ALIAS,
    ids: new Set<string>(Object.values(MusicGenModelId)),
  },
];

/** An id without the ".0" of a version: "seedance-2-0-mini" is seedance-2-mini. */
const versionlessId = (id: string): string =>
  id.toLowerCase().replace(/(\d)[.-]0(?=$|[.-])/g, "$1");

/** The catalog id a differently written version number means, if only one. */
function writtenModelId(requested: string, ids: ReadonlySet<string>): string {
  if (ids.has(requested)) {
    return requested;
  }
  const same = [...ids].filter(
    (id) => versionlessId(id) === versionlessId(requested),
  );
  return same.length === 1 && same[0] !== undefined ? same[0] : requested;
}

/**
 * Infer the unique local catalog tool when a model omits `toolName`
 * or leaves it blank (prod `66Xrw0M_SZAFu7HW`), or targets `execute-tool` itself
 * (prod `rNimmhmGSzMmRUAk`). Only matches when `instanceId` is absent, the
 * envelope has no stray fields, every key in `input` belongs to the inferred
 * tool's schema, and a tool-identifying field combination is present.
 */
function inferUniqueLocalTarget(envelope: ArgsRecord): string | undefined {
  const target = envelope["toolName"];
  if (
    envelope["instanceId"] !== undefined ||
    (Object.hasOwn(envelope, "toolName") &&
      target !== EXECUTE_TOOL_ALIAS &&
      !(typeof target === "string" && target.trim().length === 0)) ||
    !Object.keys(envelope).every(
      (key) => key === "toolName" || key === "input" || key === "callbackMode",
    )
  ) {
    return undefined;
  }
  const input = envelope["input"];
  if (!isRecord(input) || Object.hasOwn(input, "toolName")) {
    return undefined;
  }
  const keys = Object.keys(input);

  // rename-thread: endLoop call with title (+ optional description).
  if (
    envelope["callbackMode"] === CallbackMode.END_LOOP &&
    typeof input["title"] === "string" &&
    keys.every(
      (key) =>
        key === "title" ||
        (key === "description" && typeof input[key] === "string"),
    )
  ) {
    return THREAD_RENAME_ALIAS;
  }

  // cortex-edit: path + (find & replace). An edit by line numbers, which the
  // tool no longer takes, still means this tool: its answer names the fields.
  if (
    typeof input["path"] === "string" &&
    keys.every(
      (key) =>
        key === "path" ||
        key === "find" ||
        key === "replace" ||
        key === "replaceAll" ||
        key === "startLine" ||
        key === "endLine" ||
        key === "newContent",
    ) &&
    ((typeof input["find"] === "string" &&
      (typeof input["replace"] === "string" || input["replace"] === null)) ||
      (typeof input["newContent"] === "string" &&
        (input["startLine"] !== undefined || input["endLine"] !== undefined)))
  ) {
    return CORTEX_EDIT_ALIAS;
  }

  // cortex-write: path + content (+ optional boolean createParents).
  if (
    typeof input["path"] === "string" &&
    typeof input["content"] === "string" &&
    keys.every(
      (key) =>
        key === "path" ||
        key === "content" ||
        (key === "createParents" && typeof input[key] === "boolean"),
    )
  ) {
    return CORTEX_WRITE_ALIAS;
  }

  // cortex-read: path + read-only range key (maxLines or startByte).
  if (
    typeof input["path"] === "string" &&
    (input["maxLines"] !== undefined || input["startByte"] !== undefined) &&
    keys.every(
      (key) =>
        key === "path" ||
        key === "startLine" ||
        key === "startByte" ||
        key === "maxLines" ||
        key === "endLine",
    )
  ) {
    return CORTEX_READ_ALIAS;
  }

  // web-search: non-empty query plus a field only web-search has
  // (prod 2026-12-24 66Xrw0M_SZAFu7HW: { query, freshness, maxResults }).
  if (
    typeof input["query"] === "string" &&
    input["query"].trim().length > 0 &&
    ["freshness", "includeNews", "diverse"].some((key) =>
      Object.hasOwn(input, key),
    ) &&
    keys.every((key) =>
      [
        "query",
        "provider",
        "diverse",
        "maxResults",
        "includeNews",
        "freshness",
      ].includes(key),
    )
  ) {
    return WEB_SEARCH_ALIAS;
  }

  // ai-run: non-empty prompt plus a field only ai-run has, nothing else
  // (prod 2026-12-24 rNimmhmGSzMmRUAk: { prompt, skill, taskTitle } sent to
  // execute-tool itself).
  const aiRunOnlyKeys = [
    "favoriteId",
    "skill",
    "instructions",
    "preCalls",
    "availableTools",
    "pinnedTools",
    "maxTurns",
    "name",
    "fresh",
    "taskTitle",
    "appendThreadId",
    "excludeMemories",
  ];
  if (
    typeof input["prompt"] === "string" &&
    input["prompt"].trim().length > 0 &&
    keys.some((key) => aiRunOnlyKeys.includes(key)) &&
    keys.every(
      (key) =>
        key === "prompt" ||
        key === "model" ||
        key === "rootFolderId" ||
        key === "subFolderId" ||
        aiRunOnlyKeys.includes(key),
    )
  ) {
    return AI_RUN_ALIAS;
  }

  // fetch-url: url + saveTo (+ optional query).
  if (
    typeof input["url"] === "string" &&
    typeof input["saveTo"] === "string" &&
    keys.every((key) => key === "url" || key === "query" || key === "saveTo")
  ) {
    return FETCH_URL_SHORT_ALIAS;
  }

  // run_code: non-empty code (+ optional files array).
  if (
    typeof input["code"] === "string" &&
    input["code"].trim().length > 0 &&
    keys.every((key) => key === "code" || key === "files") &&
    (input["files"] === undefined || Array.isArray(input["files"]))
  ) {
    return RUN_CODE_ALIAS;
  }

  // Media generation: non-empty prompt + model id belonging to one media tool.
  if (
    typeof input["model"] === "string" &&
    typeof input["prompt"] === "string" &&
    input["prompt"].trim().length > 0
  ) {
    const requestedMediaModel = input["model"];
    const matchingMediaTools = MEDIA_MODEL_TOOLS.filter(({ ids }) =>
      ids.has(requestedMediaModel),
    );
    if (matchingMediaTools.length === 1) {
      return matchingMediaTools[0]?.tool;
    }
  }

  return undefined;
}

/**
 * GLM writes a call as `<arg_key>k</arg_key><arg_value>v</arg_value>` pairs.
 * When it leaves out the closing tag of the tool name, the host reads the next
 * pair as part of the name (glm-5.3 run_code, prod 2026-12-30 VCl3oMio). Put
 * that value back under its own key; the usual checks then judge it.
 */
function restoreFieldInsideToolName(envelope: ArgsRecord): ArgsRecord {
  const target = envelope["toolName"];
  const match =
    typeof target === "string"
      ? /^\s*([\w.:-]+)\s*<arg_key>\s*(\w+)\s*<\/arg_key>\s*<arg_value>([\s\S]*?)(?:<\/arg_value>\s*)?$/.exec(
          target,
        )
      : null;
  if (
    !match ||
    !ENVELOPE_KEYS.has(match[2]) ||
    Object.hasOwn(envelope, match[2])
  ) {
    return envelope;
  }
  return { ...envelope, toolName: match[1], [match[2]]: match[3].trim() };
}

/** The dispatcher's own name glued before a tool's; no tool is named that way. */
const GLUED_DISPATCHER = /^\s*execute[-_]tool[-.:/](?=\S)/;

function repairExecuteToolEnvelope(args: ArgsRecord): ArgsRecord {
  let out: ArgsRecord = restoreFieldInsideToolName(args);

  // GLM named the target "execute-tool-fetch-url" (prod VCl3oMio).
  if (typeof out["toolName"] === "string") {
    const toolName = out["toolName"].replace(GLUED_DISPATCHER, "");
    if (toolName !== out["toolName"]) {
      out = { ...out, toolName };
    }
  }

  // MiniMax on ModelRun occasionally prefixes the envelope's `toolName` key
  // with `input` (`inputtoolName`, prod 2026-12-14 ReElg3wFozBEHsjo, 35 occ:
  // { inputtoolName: "..." }). Rename it when `toolName` is absent and the
  // value is a non-empty string, before handling `inputinput` or stray fields.
  if (
    !Object.hasOwn(out, "toolName") &&
    typeof out["inputtoolName"] === "string" &&
    out["inputtoolName"].length > 0 &&
    !Object.keys(out).some((key) => DISPATCH_CONTROL_LIKE.test(key))
  ) {
    const { inputtoolName: prefixedToolName, ...rest } = out;
    out = { ...rest, toolName: prefixedToolName };
  }

  // MiniMax occasionally duplicates the envelope's `input` key (`inputinput`,
  // prod 2026-12-13 TyRjKB_DrpXftADO: { toolName: "rename-thread", inputinput: { title, description } }).
  // Rename it only when `input` is absent and no unexpected sibling keys exist.
  if (
    !Object.hasOwn(out, "input") &&
    Object.hasOwn(out, "inputinput") &&
    typeof out["toolName"] === "string" &&
    Object.keys(out).every(
      (key) =>
        key === "toolName" ||
        key === "inputinput" ||
        key === "callbackMode" ||
        key === "instanceId",
    )
  ) {
    const { inputinput: duplicatedInput, ...rest } = out;
    out = { ...rest, input: duplicatedInput };
  }

  // The whole call in its wire form, as the arguments of itself (prod
  // 2027-01-01 66Xrw0M_: { name: "execute-tool", arguments: { toolName, input } }).
  const wireArguments = out["arguments"];
  if (
    Object.keys(out).length === 2 &&
    typeof out["name"] === "string" &&
    isRecord(wireArguments)
  ) {
    out =
      out["name"] === EXECUTE_TOOL_ALIAS ||
      out["name"] === wireArguments["toolName"]
        ? wireArguments
        : Object.hasOwn(wireArguments, "toolName")
          ? out
          : { toolName: out["name"], input: wireArguments };
  }

  // An extra dispatcher level used the provider's `arguments` label
  // around one complete local call. The inner tool and input are explicit, and
  // a callbackMode beside them is the call's (prod 2026-12-27 rNimmhmG). The
  // outer toolName may be missing (prod 2027-01-01 66Xrw0M_).
  const argumentsEnvelope = out["arguments"];
  if (
    (out["toolName"] === EXECUTE_TOOL_ALIAS || out["toolName"] === undefined) &&
    Object.keys(out).every(
      (key) =>
        key === "toolName" || key === "arguments" || key === "callbackMode",
    ) &&
    isRecord(argumentsEnvelope) &&
    Object.keys(argumentsEnvelope).length === 2 &&
    typeof argumentsEnvelope["toolName"] === "string" &&
    argumentsEnvelope["toolName"] !== EXECUTE_TOOL_ALIAS &&
    !argumentsEnvelope["toolName"].includes("__") &&
    isRecord(argumentsEnvelope["input"])
  ) {
    const { arguments: call, ...outer } = out;
    out = { ...outer, toolName: EXECUTE_TOOL_ALIAS, input: call };
  } else if (
    typeof out["toolName"] === "string" &&
    out["toolName"] !== EXECUTE_TOOL_ALIAS &&
    out["input"] === undefined &&
    isRecord(argumentsEnvelope) &&
    !["toolName", "input"].some((key) =>
      Object.hasOwn(argumentsEnvelope, key),
    ) &&
    Object.keys(out).every(
      (key) => key === "arguments" || ENVELOPE_KEYS.has(key),
    )
  ) {
    // The target's fields under the name native calls give them (prod ZgXUivru).
    const { arguments: input, ...call } = out;
    out = { ...call, input };
  }

  const encodedInput = out["input"];
  if (typeof encodedInput === "string" || Array.isArray(encodedInput)) {
    const decoded =
      parseWrappedInput(encodedInput) ??
      (out["instanceId"] === undefined &&
      out["toolName"] !== THREAD_RENAME_ALIAS &&
      typeof encodedInput === "string"
        ? parseObjectStringMissingClosingBrace(
            encodedInput,
            isRunCodeTarget(out["toolName"]),
          )
        : null);
    if (decoded) {
      out = { ...out, input: decoded };
    } else if (
      out["toolName"] === THREAD_RENAME_ALIAS &&
      out["callbackMode"] === CallbackMode.END_LOOP &&
      typeof out["title"] === "string" &&
      Object.keys(out).length === 4 &&
      typeof encodedInput === "string" &&
      /^\{\s*"description"\s*:\s*"(?:[^"\\]|\\.)*"\s*$/.test(encodedInput)
    ) {
      // The title and end-of-turn control arrived intact, but the encoded
      // preview object lost its closing brace. Decode only a complete string.
      const descriptionInput = parseRecordString(`${encodedInput}}`);
      if (
        descriptionInput &&
        typeof descriptionInput["description"] === "string"
      ) {
        out = { ...out, input: descriptionInput };
      }
    } else if (
      typeof encodedInput === "string" &&
      isRunCodeTarget(out["toolName"])
    ) {
      const code =
        codeWithoutObjectOpening(encodedInput) ?? plainTextCode(encodedInput);
      if (code !== null) {
        out = { ...out, input: { code } };
      }
    }
  }

  // glm-5.3 on OpenUncensored dropped the outer target and put the rename's
  // target and title one level below its description (prod 2026-12-06 16:47:
  // { input: { input: { title, toolName: "rename-thread" }, description } }).
  // Every supplied field has exactly one place, so restore the envelope.
  const splitRename = out["input"];
  const splitRenameInner = isRecord(splitRename) ? splitRename["input"] : null;
  const splitRenameTarget = isRecord(splitRenameInner)
    ? splitRenameInner["toolName"]
    : null;
  if (
    !Object.hasOwn(out, "toolName") &&
    out["instanceId"] === undefined &&
    Object.keys(out).every(
      (key) => key === "input" || key === "callbackMode",
    ) &&
    (out["callbackMode"] === undefined ||
      out["callbackMode"] === CallbackMode.END_LOOP) &&
    isRecord(splitRename) &&
    Object.keys(splitRename).length === 2 &&
    typeof splitRename["description"] === "string" &&
    isRecord(splitRenameInner) &&
    Object.keys(splitRenameInner).length === 2 &&
    typeof splitRenameInner["title"] === "string" &&
    typeof splitRenameTarget === "string" &&
    (splitRenameTarget === THREAD_RENAME_ALIAS ||
      splitRenameTarget.endsWith(`__${THREAD_RENAME_ALIAS}`))
  ) {
    out = {
      ...out,
      toolName: splitRenameTarget,
      input: {
        title: splitRenameInner["title"],
        description: splitRename["description"],
      },
    };
  }

  // MiniMax via OpenRouter wrapped the whole envelope in one extra `input`
  // with no outer target (prod 2026-12-14 15:29 ReElg3wFozBEHsjo:
  // { input: { input: { toolName: "media-history" } } }). When the middle
  // level holds nothing but that `input`, drop it so the one-level unwrap
  // below sees the envelope. GLM did the same under execute-tool itself and
  // named no target (prod 2026-12-31 rNimmhmG: { toolName: "execute-tool",
  // input: { input: { path, content } } }); the fields then tell the target.
  // Every field keeps exactly one place.
  const doubleWrapped = out["input"];
  const doubleWrappedInner = isRecord(doubleWrapped)
    ? doubleWrapped["input"]
    : undefined;
  if (
    (out["toolName"] === undefined || out["toolName"] === EXECUTE_TOOL_ALIAS) &&
    out["instanceId"] === undefined &&
    Object.keys(out).every(
      (key) => key === "toolName" || key === "input" || key === "callbackMode",
    ) &&
    isRecord(doubleWrapped) &&
    Object.keys(doubleWrapped).length === 1 &&
    isRecord(doubleWrappedInner) &&
    (typeof doubleWrappedInner["toolName"] === "string" ||
      inferUniqueLocalTarget({ ...out, input: doubleWrappedInner }) !==
        undefined)
  ) {
    out = { ...out, input: doubleWrappedInner };
  }

  // deepseek-1214 on NanoGPT nested the local dispatcher in itself twice
  // (prod 2026-12-19 rNimmhmG: { toolName: "execute-tool", input: {
  // toolName: "execute-tool", input: { toolName: "fetch-url", input } } }).
  // A middle level holding only another dispatcher's toolName and input names
  // no tool and carries no field, so drop it; the unwrap below then sees one
  // redundant level.
  for (
    let middle = out["input"];
    out["toolName"] === EXECUTE_TOOL_ALIAS &&
    out["instanceId"] === undefined &&
    isRecord(middle) &&
    middle["toolName"] === EXECUTE_TOOL_ALIAS &&
    Object.keys(middle).every((key) => key === "toolName" || key === "input") &&
    isRecord(middle["input"]) &&
    typeof middle["input"]["toolName"] === "string";
    middle = out["input"]
  ) {
    out = { ...out, input: middle["input"] };
  }

  const nested = isRecord(out["input"])
    ? withoutRepeatedInputFields(out["input"])
    : out["input"];
  const redundantWrapper =
    out["toolName"] === EXECUTE_TOOL_ALIAS && !out["instanceId"];
  if (
    (typeof out["toolName"] !== "string" || redundantWrapper) &&
    nested !== undefined &&
    isRecord(nested) &&
    typeof nested["toolName"] === "string"
  ) {
    const {
      toolName,
      input: rawInner,
      callbackMode,
      instanceId,
      ...directFields
    } = nested;
    // A wrapped local web search sometimes uses the provider's "arguments"
    // key for its whole input. Only lift it when no other fields can conflict.
    const searchArguments =
      toolName === WEB_SEARCH_ALIAS &&
      instanceId === undefined &&
      out["instanceId"] === undefined &&
      !Object.hasOwn(nested, "input") &&
      Object.keys(directFields).length === 1 &&
      isRecord(directFields["arguments"])
        ? directFields["arguments"]
        : undefined;
    const fields = searchArguments ? {} : directFields;
    // Both mistakes at once (minimax-m3.1-flash, prod 2026-11-19): nested
    // one level too deep AND the inner input JSON-encoded.
    const innerInput =
      searchArguments ?? parseWrappedInput(rawInner) ?? rawInner;
    const targetFields = Object.keys(fields);
    // A repair must account for every field. Ambiguous envelopes need a retry.
    if (
      // A name alone is no call: the model may want the tool or its help. On
      // prod 49 of these ran cortex-audit for a model that asked about it.
      // The help tool is what answers that question, so it runs.
      (!redundantWrapper &&
        toolName !== TOOL_HELP_ALIAS &&
        innerInput === undefined &&
        targetFields.length === 0 &&
        Object.keys(out).every(
          (key) => key === "input" || key === "callbackMode",
        )) ||
      (rawInner !== undefined &&
        targetFields.length > 0 &&
        (!isRecord(innerInput) ||
          targetFields.some((key) => Object.hasOwn(innerInput, key)))) ||
      (!redundantWrapper &&
        Object.hasOwn(out, "toolName") &&
        out["toolName"] !== toolName) ||
      (out["instanceId"] !== undefined &&
        instanceId !== undefined &&
        out["instanceId"] !== instanceId) ||
      (out["callbackMode"] !== undefined &&
        callbackMode !== undefined &&
        out["callbackMode"] !== callbackMode)
    ) {
      return out;
    }
    out = {
      ...without(out, "input"),
      toolName,
      input: isRecord(innerInput)
        ? { ...fields, ...innerInput }
        : innerInput === undefined
          ? fields
          : innerInput,
    };
    if (out["callbackMode"] === undefined && callbackMode !== undefined) {
      out["callbackMode"] = callbackMode;
    }
    if (out["instanceId"] === undefined && instanceId !== undefined) {
      out["instanceId"] = instanceId;
    }
  }

  // Venice GLM can put a Cortex line operation at the dispatcher root.
  // Lift only a complete read or replacement range, with its callback intact.
  if (
    !Object.hasOwn(out, "toolName") &&
    !Object.hasOwn(out, "input") &&
    !Object.hasOwn(out, "instanceId")
  ) {
    const { callbackMode, ...input } = out;
    const candidate =
      callbackMode === undefined ? { input } : { callbackMode, input };
    const startLine = input["startLine"];
    const endLine = input["endLine"];
    if (
      Number.isInteger(startLine) &&
      Number.isInteger(endLine) &&
      Object.keys(input).length === 4 &&
      inferUniqueLocalTarget(candidate) === CORTEX_EDIT_ALIAS
    ) {
      out = candidate;
    } else if (
      typeof input["path"] === "string" &&
      typeof startLine === "number" &&
      Number.isInteger(startLine) &&
      startLine >= 1 &&
      typeof endLine === "number" &&
      Number.isInteger(endLine) &&
      endLine >= startLine &&
      Object.keys(input).length === 3
    ) {
      // Prod 66Xrw0M_: only path and two bounds reached the dispatcher.
      // Reading the range lets the model inspect it before any explicit edit.
      out = { ...candidate, toolName: CORTEX_READ_ALIAS };
    }
  }

  // Restore the unique local catalog tool when `toolName` was omitted
  // (66Xrw0M_SZAFu7HW) or left as `"execute-tool"` (rNimmhmGSzMmRUAk), e.g.
  // cortex-edit, cortex-write, cortex-read, fetch-url, run_code, rename-thread,
  // or a media model call. Role and schema checks still run on the target.
  const inferredTarget = inferUniqueLocalTarget(out);
  if (inferredTarget !== undefined) {
    out = { ...out, toolName: inferredTarget };
  }

  // When the outer envelope already names a non-wrapper target tool, strip a
  // redundant `input.toolName` that matches the outer `toolName` (kimi-k3,
  // prod 2026-11-29).
  const targetTool = out["toolName"];
  let targetInput = out["input"];
  if (
    typeof targetTool === "string" &&
    targetTool !== EXECUTE_TOOL_ALIAS &&
    out["instanceId"] === undefined &&
    isRecord(targetInput)
  ) {
    const selfEnvelope = findNestedSelfEnvelope(targetTool, targetInput);
    if (selfEnvelope) {
      out = { ...out, input: selfEnvelope };
      targetInput = selfEnvelope;
    }
  }
  if (
    targetTool === IMAGE_GEN_ALIAS &&
    out["instanceId"] === undefined &&
    isRecord(targetInput) &&
    Object.keys(targetInput).length === 2 &&
    typeof targetInput["aspectRatio"] === "string"
  ) {
    // The local image call put its prompt in an extra input object beside
    // aspectRatio. Lift it only if the two levels do not repeat a field.
    const lifted = unwrapSelfToolEnvelope(
      targetTool,
      ["aspectRatio"],
      targetInput,
    );
    if (lifted !== targetInput) {
      out = { ...out, input: lifted };
    }
  }
  if (
    typeof targetTool === "string" &&
    targetTool !== EXECUTE_TOOL_ALIAS &&
    !targetTool.endsWith(`__${EXECUTE_TOOL_ALIAS}`) &&
    out["instanceId"] === undefined &&
    isRecord(targetInput) &&
    isRecord(targetInput["input"]) &&
    !Object.hasOwn(targetInput["input"], "toolName")
  ) {
    const fields = targetInput["input"];
    const layerMode =
      !targetTool.includes("__") &&
      Object.keys(targetInput).length === 2 &&
      !Object.hasOwn(fields, "callbackMode")
        ? misplacedMode(targetInput["callbackMode"], out["callbackMode"])
        : undefined;
    // GLM wraps a local target's fields twice without repeating toolName
    // (cortex-edit; prod 2026-12-19 D7AK2gwE: cortex-write { input: { input:
    // { path, content } } }). No local tool but this dispatcher takes an
    // object named input (the v1 routes take text or a list). Keep all inner
    // fields for endpoint validation. Move a callback mode with the extra
    // envelope, as the same control would move without it. Preserve
    // conflicting controls and remote envelopes for validation.
    if (Object.keys(targetInput).length === 1 || layerMode !== undefined) {
      return {
        ...out,
        ...(layerMode !== undefined && { callbackMode: layerMode }),
        input: fields,
      };
    }
  }
  if (
    typeof targetTool === "string" &&
    targetTool.length > 0 &&
    targetTool !== EXECUTE_TOOL_ALIAS &&
    !targetTool.endsWith(`__${EXECUTE_TOOL_ALIAS}`) &&
    targetInput !== undefined &&
    isRecord(targetInput) &&
    targetInput["toolName"] === targetTool
  ) {
    const repeatedInput = targetInput["input"];
    const repeatedFields = Object.keys(targetInput).length;
    // A local rename preview can surround an empty repeated input or repeat
    // its inner preview exactly. Keep the preview in the actual tool input.
    const repeatedRenameDescription =
      targetTool === THREAD_RENAME_ALIAS &&
      repeatedFields === 3 &&
      typeof targetInput["description"] === "string" &&
      isRecord(repeatedInput) &&
      (Object.keys(repeatedInput).length === 0 ||
        targetInput["description"] === repeatedInput["description"]);
    const repeatedMode =
      !targetTool.includes("__") &&
      repeatedFields === 3 &&
      isRecord(repeatedInput) &&
      !Object.hasOwn(repeatedInput, "callbackMode")
        ? misplacedMode(targetInput["callbackMode"], out["callbackMode"])
        : undefined;
    // OpenRouter repeated the entire target envelope (cortex-write,
    // describe_image, tool-help), glm-5.3 on OpenUncensored did it for
    // rename-thread (prod 2026-12-02..04, 18 rejected calls) and DeepSeek on
    // NanoGPT for run-code (prod 2026-12-20 kETb7xlG). Qwen also included the
    // call's own mode in the repeated envelope. Any local target qualifies:
    // no local tool takes an object named input (the v1 routes take text or
    // a list, see the second-input unwrap above), so an object there can only
    // be the target's own fields. A per-tool list missed every new target.
    // Keep conflicting dispatch controls for validation.
    const hasRepeatedEnvelope =
      out["instanceId"] === undefined &&
      (repeatedFields === 2 ||
        repeatedMode !== undefined ||
        repeatedRenameDescription) &&
      isRecord(repeatedInput);
    // A local tool-help lookup can describe tool-help itself. Only a full
    // repeated envelope makes that inner name a wrapper rather than a query.
    if (
      hasRepeatedEnvelope ||
      targetTool !== TOOL_HELP_ALIAS ||
      out["instanceId"] !== undefined
    ) {
      out = {
        ...out,
        ...(hasRepeatedEnvelope &&
          repeatedMode !== undefined && { callbackMode: repeatedMode }),
        input: hasRepeatedEnvelope
          ? repeatedRenameDescription
            ? { ...repeatedInput, description: targetInput["description"] }
            : repeatedInput
          : without(targetInput, "toolName"),
      };
    }
  }

  // Target fields beside the envelope (minimax-m3.1-flash, prod 2026-11-30:
  // { toolName: "cortex-read", path, input: { maxLines } }).
  const target = out["toolName"];
  const stray = Object.keys(out).filter((key) => !ENVELOPE_KEYS.has(key));
  const strayInput = out["input"];
  if (
    stray.length > 0 &&
    // Misspelled dispatch controls keep their validation hint.
    !stray.some((key) => DISPATCH_CONTROL_LIKE.test(key)) &&
    typeof target === "string" &&
    target !== EXECUTE_TOOL_ALIAS &&
    !target.endsWith(`__${EXECUTE_TOOL_ALIAS}`) &&
    (strayInput === undefined || isRecord(strayInput)) &&
    !stray.some(
      (key) => strayInput !== undefined && Object.hasOwn(strayInput, key),
    )
  ) {
    const moved: ArgsRecord = { ...strayInput };
    let envelope: ArgsRecord = out;
    for (const key of stray) {
      moved[key] = out[key];
      envelope = without(envelope, key);
    }
    out = { ...envelope, input: moved };
  }

  // The schema lookup written backwards: the target named as the envelope's
  // toolName and tool-help inside input (minimax-m3.1-flash, prod 2026-11-30,
  // five failed calls in a row for generate_image / rename-thread). A query
  // next to it only searches for the tool that is already named (glm-5.4,
  // prod 2026-12-27 T_Yvv43h).
  const helpTarget = out["toolName"];
  const helpInput = out["input"];
  if (
    typeof helpTarget === "string" &&
    helpTarget !== TOOL_HELP_ALIAS &&
    helpTarget !== EXECUTE_TOOL_ALIAS &&
    !helpTarget.includes("__") &&
    isRecord(helpInput) &&
    Object.keys(helpInput).every(
      (key) => key === "toolName" || key === "query",
    ) &&
    helpInput["toolName"] === TOOL_HELP_ALIAS &&
    !out["instanceId"]
  ) {
    out = {
      ...out,
      toolName: TOOL_HELP_ALIAS,
      input: { toolName: helpTarget },
    };
  }

  // Models sometimes send explicit `null` or an empty sentinel ("", "none",
  // "null", "N/A", "undefined") for optional `inputMediaUrl` when generating
  // from text only (uncensored-lm-v1.2, prod T3WgBpmNrUKzS7oA / 0XaqUIPLnedGMyjA).
  // Strip them so optional mediaUrlSchema succeeds without a wasted round-trip.
  const mediaTarget = out["toolName"];
  const mediaInput = out["input"];
  if (
    typeof mediaTarget === "string" &&
    isOptionalInputMediaTool(mediaTarget) &&
    isRecord(mediaInput) &&
    Object.hasOwn(mediaInput, "inputMediaUrl") &&
    isEmptyOptionalMediaValue(mediaInput["inputMediaUrl"])
  ) {
    out = {
      ...out,
      input: without(mediaInput, "inputMediaUrl"),
    };
  }

  // The target's arguments written as the mode, with no input beside them
  // (glm-5.3 on a wrapped rename, prod 2026-12-29 9F7vgmv3).
  if (!Object.hasOwn(out, "input") && typeof out["toolName"] === "string") {
    const asArguments = parseWrappedInput(out["callbackMode"]);
    if (asArguments) {
      out = { ...without(out, "callbackMode"), input: asArguments };
    }
  }

  const mode = out["callbackMode"];
  const dispatchTarget = out["toolName"];
  const dispatchInput = out["input"];
  // OpenUncensored GLM Flash put the title and repeated target one level
  // deeper than the description. Retain the supplied title, preview and mode.
  if (
    dispatchTarget === THREAD_RENAME_ALIAS &&
    out["instanceId"] === undefined &&
    (mode === undefined || mode === CallbackMode.END_LOOP) &&
    isRecord(dispatchInput) &&
    Object.keys(dispatchInput).length === 3 &&
    typeof dispatchInput["description"] === "string" &&
    dispatchInput["callbackMode"] === CallbackMode.END_LOOP &&
    isRecord(dispatchInput["input"]) &&
    Object.keys(dispatchInput["input"]).length === 2 &&
    dispatchInput["input"]["toolName"] === THREAD_RENAME_ALIAS &&
    typeof dispatchInput["input"]["title"] === "string"
  ) {
    return {
      ...out,
      callbackMode: CallbackMode.END_LOOP,
      input: {
        title: dispatchInput["input"]["title"],
        description: dispatchInput["description"],
      },
    };
  }
  // The target does not own dispatcher controls, so a local call's single mode
  // moves to the envelope. Two different modes stay for explicit correction.
  const nestedMode = isRecord(dispatchInput)
    ? misplacedMode(dispatchInput["callbackMode"], mode)
    : undefined;
  if (
    typeof dispatchTarget === "string" &&
    dispatchTarget.trim() !== "" &&
    dispatchTarget !== EXECUTE_TOOL_ALIAS &&
    !dispatchTarget.includes("__") &&
    out["instanceId"] === undefined &&
    isRecord(dispatchInput) &&
    nestedMode !== undefined
  ) {
    return {
      ...out,
      callbackMode: nestedMode,
      input: without(dispatchInput, "callbackMode"),
    };
  }
  if (
    typeof dispatchTarget === "string" &&
    (dispatchTarget === THREAD_RENAME_ALIAS ||
      dispatchTarget.endsWith(`__${THREAD_RENAME_ALIAS}`)) &&
    isRecord(dispatchInput) &&
    dispatchInput["callbackMode"] === CallbackMode.END_LOOP &&
    (mode === undefined || mode === CallbackMode.END_LOOP)
  ) {
    return {
      ...out,
      callbackMode: CallbackMode.END_LOOP,
      input: without(dispatchInput, "callbackMode"),
    };
  }

  if (mode !== undefined && mode !== null && !isKnownCallbackMode(mode)) {
    // A real mode in the wrong case ("Detach", "ENDLOOP") keeps its meaning -
    // dropping it would silently turn an async call synchronous.
    const caseFixed =
      typeof mode === "string"
        ? CallbackModeDB.find(
            (known) =>
              known.toLowerCase() ===
              mode
                .trim()
                .toLowerCase()
                .replace(/^end_loop$/, "endloop")
                .replace(/^wake_up$/, "wakeup"),
          )
        : undefined;
    out = caseFixed !== undefined ? { ...out, callbackMode: caseFixed } : out;
  }

  return out;
}

function isMisnamedSelf(
  target: WidgetData | undefined,
  toolName: string,
): boolean {
  if (
    typeof target !== "string" ||
    target.includes("__") ||
    typeof getFullPath(target) === "string"
  ) {
    return false;
  }
  const own = new Set(nameWords(toolName));
  return nameWords(target).some((word) => own.has(word));
}

/**
 * A direct tool called with the execute-tool envelope for itself: glm-5.3
 * sent cortex-edit { toolName: "cortex-edit", input: { path, ... } } and
 * uncensored-lm sent rename-thread { input: { title, description } } (prod
 * ShKryx5q, l13mPhVa). When the tool has no own `input`/`toolName` fields,
 * the envelope names this tool (or no tool), and repeated values agree, lift
 * input to the top level. An envelope naming the dispatcher
 * (glm-5.3 sent cortex-edit { toolName: "execute-tool", input }, prod
 * b5gmwfOS) names no other tool either: it is lifted the same way, and a
 * self envelope nested inside it is lifted once more. An input sent as JSON
 * text is parsed first, as the execute-tool envelope does. An envelope naming
 * another tool stays as is: the validator tells the model to call that tool
 * directly.
 */
export function unwrapSelfToolEnvelope(
  toolName: string,
  schemaFields: readonly string[],
  args: ArgsRecord,
): ArgsRecord {
  const ownsToolName = schemaFields.includes("toolName");
  if (!schemaFields.includes("input") && !ownsToolName) {
    args = findNestedSelfEnvelope(toolName, args) ?? args;
  }
  // glm-5.3 sent cortex-edit { input: "{\"path\": ..., \"newContent\": ...}",
  // callbackMode } with the fields as JSON text (prod 2026-12-20 MLbTaGiC);
  // the execute-tool envelope already parses that form, this path did not.
  const { input: rawInput, toolName: rawTarget, ...outerFields } = args;
  const input = parseWrappedInput(rawInput) ?? rawInput;
  const viaDispatcher =
    typeof rawTarget === "string" &&
    (rawTarget === EXECUTE_TOOL_ALIAS ||
      rawTarget.endsWith(`__${EXECUTE_TOOL_ALIAS}`));
  // A name no tool has, made of this tool's own words, names this call again:
  // { toolName: "music-generator", input } under generate_music (prod DutRB_Bp).
  const target =
    viaDispatcher || isMisnamedSelf(rawTarget, toolName)
      ? undefined
      : rawTarget;
  if (
    (rawTarget === toolName ||
      // A thread-naming hint read into another call: the arguments are all
      // this tool's, none the rename's (glm-5.3 cortex-edit, prod 3yQjYq7f).
      (rawTarget === THREAD_RENAME_ALIAS &&
        !schemaFields.includes("title") &&
        Object.keys(outerFields).length > 1)) &&
    !ownsToolName &&
    !Object.hasOwn(args, "input") &&
    Object.keys(outerFields).every(
      (key) => key === "callbackMode" || schemaFields.includes(key),
    )
  ) {
    // All arguments are already in the native tool's schema. The matching
    // name is redundant; a different tool name still fails validation.
    return outerFields;
  }
  if (
    schemaFields.includes("input") ||
    // A tool lookup can carry its toolName inside input as ordinary data.
    // A toolName beside input may itself be the lookup, so leave it intact.
    (ownsToolName && Object.hasOwn(args, "toolName")) ||
    !isRecord(input) ||
    (target !== undefined &&
      target !== toolName &&
      !(typeof target === "string" && target.endsWith(`__${toolName}`))) ||
    Object.keys(outerFields).some(
      (key) =>
        (key !== "callbackMode" && !schemaFields.includes(key)) ||
        (Object.hasOwn(input, key) && !Object.is(input[key], outerFields[key])),
    )
  ) {
    return args;
  }
  // A native call can divide its own fields between the envelope and the
  // top level. Identical scalar duplicates carry the same argument.
  const lifted = { ...input, ...outerFields };
  // A second envelope inside the first (glm and deepseek sent web-search
  // { input: "{\"input\": {query}}" }, prod qV4K1tTk) holds the same call:
  // each pass removes one layer, so this ends.
  return viaDispatcher || Object.hasOwn(lifted, "input")
    ? unwrapSelfToolEnvelope(toolName, schemaFields, lifted)
    : lifted;
}

/**
 * Field names models carry over from other editors' find-and-replace tools
 * (old/new, old_string/new_string), per tool. Renamed only when the
 * canonical field is absent and the alias is not one of the tool's own
 * fields, so every value still has exactly one place (prod f36bb09d: glm-5.3
 * sent cortex-edit {path, find, new}, rejected as an unknown key).
 */
/**
 * Every tool with an aspectRatio field takes the same short names for it:
 * deepseek-1214 sent generate_video { ratio } (prod 2026-12-19 yD3TDtGR,
 * after durationSeconds); image generation and crop share the field.
 */
const ASPECT_RATIO_ALIASES: Readonly<Record<string, string>> = {
  ratio: "aspectRatio",
  aspect_ratio: "aspectRatio",
};

/** Other names for the one file a tool takes (describe_image { media_url },
 * prod 2026-12-27 T_Yvv43h). */
const FILE_URL_ALIASES: Readonly<Record<string, string>> = {
  file_url: "fileUrl",
  mediaUrl: "fileUrl",
  media_url: "fileUrl",
};

/** Other names for the text of the one file a tool writes: glm-5.3-flash sent
 * a source file as code (prod 2026-12-28 _AE6KaIx: cortex-write { path,
 * createParents, code }). */
const FILE_TEXT_ALIASES: Readonly<Record<string, string>> = {
  code: "content",
  text: "content",
  body: "content",
  fileContent: "content",
  file_content: "content",
};

/** Names for the one text a tool sends, posts or speaks. */
const WRITTEN_TEXT_NAMES = ["text", "content", "body", "message"] as const;

/**
 * The other names of that text for a tool that calls it `field`: deepseek-1214
 * sent contact-form { body } (prod 2026-12-25 SY025u0C). The tools differ only
 * in which of the names is theirs.
 */
function writtenTextAliases(
  field: (typeof WRITTEN_TEXT_NAMES)[number],
): Readonly<Record<string, string>> {
  return Object.fromEntries(
    WRITTEN_TEXT_NAMES.filter((name) => name !== field).map((name) => [
      name,
      field,
    ]),
  );
}

/** The one source file of a media tool under its shorter names (prod Ww0tZrzy). */
const VIDEO_SOURCE_ALIASES = {
  videoUrl: "inputVideoUrl",
  video_url: "inputVideoUrl",
};
const IMAGE_SOURCE_ALIASES = {
  imageUrl: "inputMediaUrl",
  image_url: "inputMediaUrl",
  fileUrl: "inputMediaUrl",
};
const AUDIO_SOURCE_ALIASES = {
  audioUrl: "inputAudioUrl",
  audio_url: "inputAudioUrl",
};

/** Other names models give the one model a media tool runs (prod 2026-12-29/30). */
const MEDIA_MODEL_ALIASES = {
  modelId: "model",
  modelUsed: "model",
  model_choice: "model",
};

/**
 * Other names for a move's `from` and `to` that say the direction as clearly
 * (glm-5.3 source and target, prod 2026-12-30 MaQhO-Pb).
 */
const MOVE_FIELD_PAIRS = [
  ["path", "destination"],
  ["source", "destination"],
  ["source", "target"],
] as const;

/** Tools whose `id` is the id of one record, which models also call `name`. */
function recordIdAliases(
  name: string,
  tools: readonly string[],
): Readonly<Record<string, Readonly<Record<string, string>>>> {
  return Object.fromEntries(tools.map((tool) => [tool, { [name]: "id" }]));
}

const TOOL_FIELD_ALIASES: Readonly<
  Record<string, Readonly<Record<string, string>>>
> = {
  [CORTEX_WRITE_ALIAS]: FILE_TEXT_ALIASES,
  "folder-project-add-file": FILE_TEXT_ALIASES,
  // The one file or folder it removes (glm-5.3-flash, prod pxKwWb-6).
  [CORTEX_DELETE_ALIAS]: { source: "path" },
  // The script is the one text run_code takes (prod 1priIil4).
  [RUN_CODE_ALIAS]: { content: "code" },
  [RUN_CODE_KEBAB_ALIAS]: { content: "code" },
  "cortex-edit": {
    new: "replace",
    newText: "replace",
    new_string: "replace",
    old: "find",
    old_string: "find",
    replace_all: "replaceAll",
    // glm-5.3 named the find text after newContent (prod 2026-12-19
    // MLbTaGiC: { path, startLine, oldContent, newContent }).
    oldContent: "find",
  },
  // uncensored-lm sent generate_video { prompt, durationSeconds: 8 } (prod
  // 2026-12-19 yD3TDtGR); the tool's field is duration, in seconds.
  [VIDEO_GEN_ALIAS]: {
    durationSeconds: "duration",
    targetResolution: "resolution",
    ...ASPECT_RATIO_ALIASES,
    ...MEDIA_MODEL_ALIASES,
    videoModel: "model",
  },
  [MUSIC_GEN_ALIAS]: { ...MEDIA_MODEL_ALIASES, musicModel: "model" },
  [CHAT_THREADS_ALIAS]: { pageSize: "limit" },
  // The words to find, under the name our own prompt once used (prod A60c2tyaw).
  [THREAD_MESSAGE_SEARCH_TOOL]: { keyword: "query" },
  // How new the results are, by another name (prod I0cQevpi 2027-01-01).
  [WEB_SEARCH_ALIAS]: { recency: "freshness" },
  // The list's own nextCursor under the field name of thread-messages (prod
  // eqESBy9vcGDp7Tys 2026-12-31).
  [THREAD_MEDIA_LIST_ALIAS]: { nextBefore: "cursor", nextCursor: "cursor" },
  // Background for the sub-agent next to its prompt.
  [AI_RUN_ALIAS]: { context: "instructions" },
  [IMAGE_GEN_ALIAS]: {
    ...ASPECT_RATIO_ALIASES,
    ...MEDIA_MODEL_ALIASES,
    imageModel: "model",
    // The one picture it edits (prod efLshwn8 2026-12-28 and 12-30).
    reference_image: "inputMediaUrl",
    ...IMAGE_SOURCE_ALIASES,
  },
  // glm-5.3 prefixed the corner like the size fields next to it (prod
  // 2026-12-24 TTOybQ_z: crop_image { cropX, cropY, cropWidth, cropHeight }).
  [IMAGE_CROP_ALIAS]: {
    ...ASPECT_RATIO_ALIASES,
    ...IMAGE_SOURCE_ALIASES,
    cropX: "x",
    cropY: "y",
  },
  [UPSCALE_IMAGE_ALIAS]: IMAGE_SOURCE_ALIASES,
  [CONTACT_FORM_ALIAS]: writtenTextAliases("message"),
  [SUPPORT_TICKET_REPLY_ALIAS]: writtenTextAliases("message"),
  [SUPPORT_TICKET_ADMIN_REPLY_ALIAS]: writtenTextAliases("body"),
  "projects-task-comment": writtenTextAliases("body"),
  "project-task-comment": writtenTextAliases("body"),
  "system-mail-send": writtenTextAliases("body"),
  "mail-send": writtenTextAliases("body"),
  "mail-reply": writtenTextAliases("body"),
  "mail-reply-draft": writtenTextAliases("body"),
  [TEXT_TO_SPEECH_ALIAS]: writtenTextAliases("text"),
  // The tool has one short and one longer text (prod 2026-12-27 zijjnLxH:
  // rename-thread { detail } from deepseek-1214 and glm-5.4).
  [THREAD_RENAME_ALIAS]: {
    detail: "description",
    details: "description",
    summary: "description",
    preview: "description",
    name: "title",
    newTitle: "title",
    threadTitle: "title",
    requested: "userRequested",
  },
  // The ticket's only id (prod 2026-12-23 OFQ55a32).
  [SUPPORT_TICKET_ALIAS]: { id: "ticketId" },
  // The describe tools take one file, as fileUrl: venice-uncensored sent
  // describe_video { videoUrl } (prod 2026-12-19 C9zUL1si). The media-typed
  // name and a bare url can only mean that one field.
  [DESCRIBE_IMAGE_ALIAS]: {
    ...FILE_URL_ALIASES,
    imageUrl: "fileUrl",
    image_url: "fileUrl",
    inputMediaUrl: "fileUrl",
    url: "fileUrl",
  },
  [DESCRIBE_VIDEO_ALIAS]: {
    ...FILE_URL_ALIASES,
    videoUrl: "fileUrl",
    video_url: "fileUrl",
    inputVideoUrl: "fileUrl",
    url: "fileUrl",
  },
  [DESCRIBE_AUDIO_ALIAS]: {
    ...FILE_URL_ALIASES,
    audioUrl: "fileUrl",
    audio_url: "fileUrl",
    inputAudioUrl: "fileUrl",
    url: "fileUrl",
  },
  // Frame extraction received the same source field used by video inspection.
  [VIDEO_FRAME_ALIAS]: { fileUrl: "videoUrl" },
  [VIDEO_AUDIO_EXTRACT_ALIAS]: VIDEO_SOURCE_ALIASES,
  [VIDEO_AUDIO_MUX_ALIAS]: VIDEO_SOURCE_ALIASES,
  [VIDEO_TRIM_ALIAS]: VIDEO_SOURCE_ALIASES,
  [VIDEO_UPSCALE_ALIAS]: VIDEO_SOURCE_ALIASES,
  [AUDIO_TRIM_ALIAS]: AUDIO_SOURCE_ALIASES,
  // Models name the one id after the record: favorite-update { favoriteId }
  // (prod 2026-12-19 dy3ChDxv), skill-get { skillId } (2026-12-31 nc9R26PC).
  ...recordIdAliases("favoriteId", [
    FAVORITE_UPDATE_ALIAS,
    FAVORITE_DELETE_ALIAS,
    FAVORITE_GET_ALIAS,
  ]),
  ...recordIdAliases("skillId", [
    SKILL_GET_ALIAS,
    SKILL_UPDATE_ALIAS,
    SKILL_DELETE_ALIAS,
    SKILL_VOTE_ALIAS,
    SKILL_REPORT_ALIAS,
    SKILL_PUBLISH_ALIAS,
    SKILL_EXPORT_ALIAS,
  ]),
  ...recordIdAliases("voiceId", [
    VOICE_UPDATE_ALIAS,
    VOICE_DELETE_ALIAS,
    VOICE_BLOCK_ALIAS,
  ]),
  ...recordIdAliases("taskId", [
    CRON_GET_ALIAS,
    CRON_UPDATE_ALIAS,
    CRON_DELETE_ALIAS,
  ]),
  // qwen4 filtered the model list by provider (prod 2026-12-19 93s-qzbQ:
  // models { modelType, provider, sort }); query already matches provider
  // names.
  // deepseek-1214 filtered by modality (prod 2027-01-01 06:26Z) and
  // uncensored-lm by model (2026-12-29); query matches names and ids.
  [MODEL_LIST_ALIAS]: {
    type: "modelType",
    modality: "modelType",
    model: "query",
    provider: "query",
    search: "query",
  },
  // glm-5.3 named the saved media's title `name` (prod 2026-12-22
  // hBzoUFGo0aTrLPBe: cortex-save-media { source, name }).
  [CORTEX_SAVE_MEDIA_ALIAS]: {
    name: "title",
  },
  // glm-5.3 put tool-help and its target in one flat input object and renamed
  // the inner target key to avoid colliding with toolName (prod 2026-12-22
  // 63yZ97QX81IBIVmV: { input: { toolName: "tool-help", toolNameArg, toolName2: null } }).
  [TOOL_HELP_ALIAS]: {
    toolNameArg: "toolName",
    toolId: "toolName",
  },
};
/** Ten years: anything longer is no day count. */
const MAX_HISTORY_DAYS = 3650;
const ROOT_FOLDER_IDS = new Set<string>(Object.values(DefaultFolderId));

const EMPTY_MEDIA_SENTINELS = new Set(["", "null", "none", "n/a", "undefined"]);

function isEmptyOptionalMediaValue(value: WidgetData): boolean {
  return (
    value === null ||
    (typeof value === "string" &&
      EMPTY_MEDIA_SENTINELS.has(value.trim().toLowerCase()))
  );
}

function isOptionalInputMediaTool(toolName: string): boolean {
  return (
    toolName === IMAGE_GEN_ALIAS ||
    toolName.endsWith(`__${IMAGE_GEN_ALIAS}`) ||
    toolName === MUSIC_GEN_ALIAS ||
    toolName.endsWith(`__${MUSIC_GEN_ALIAS}`)
  );
}

function isFetchUrlTool(toolName: string): boolean {
  return (
    toolName === FETCH_URL_SHORT_ALIAS ||
    toolName.endsWith(`__${FETCH_URL_SHORT_ALIAS}`) ||
    toolName === FETCH_URL_ALIAS ||
    toolName.endsWith(`__${FETCH_URL_ALIAS}`) ||
    toolName === "fetch" ||
    toolName.endsWith("__fetch")
  );
}

/** A domain name with a letters-only ending, then nothing, a path or a query. */
const HOST_WITHOUT_SCHEME =
  /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,24}(?:[/?#]\S*)?$/i;

const VIDEO_FRAME_ROLE_ALIASES: Readonly<
  Record<string, "first" | "last" | "reference">
> = {
  first: "first",
  start: "first",
  startframe: "first",
  firstframe: "first",
  initial: "first",
  opening: "first",
  begin: "first",
  beginning: "first",
  last: "last",
  end: "last",
  endframe: "last",
  lastframe: "last",
  final: "last",
  closing: "last",
  reference: "reference",
  ref: "reference",
  referenceimage: "reference",
  image: "reference",
  guide: "reference",
  style: "reference",
  character: "reference",
  subject: "reference",
};

function normalizeVideoFrameRole(role: string): string {
  const key = role
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/gu, "");
  return VIDEO_FRAME_ROLE_ALIASES[key] ?? role;
}

const QUOTE_PAIRS: Readonly<Record<string, string>> = {
  "`": "`",
  '"': '"',
  "'": "'",
  "<": ">",
  "(": ")",
};

/** A reference wrapped in one pair of quotes, backticks or brackets, unwrapped. */
function unwrapQuotedReference(value: string): string {
  const trimmed = value.trim();
  const close = QUOTE_PAIRS[trimmed.charAt(0)];
  if (!close || trimmed.length < 3 || !trimmed.endsWith(close)) {
    return value;
  }
  const inner = trimmed.slice(1, -1).trim();
  return inner.length > 0 && !/\s/.test(inner) ? inner : value;
}

/** The text with `pinned: true` in its header; null when it says otherwise. */
function withPinnedLine(text: string): string | null {
  const header = noteHeader(text)?.header;
  if (header === undefined) {
    return `---\npinned: true\n---\n${text}`;
  }
  const said = /^pinned:[ \t]*(\S*)[ \t]*$/m.exec(header)?.[1];
  if (said !== undefined) {
    return said === "true" ? text : null;
  }
  return text.replace(/^---[ \t]*\r?\n/, "$&pinned: true\n");
}

/**
 * `schemaFields` null: the target of an execute-tool envelope, whose schema
 * this module does not load. The aliases are curated per tool, so the rename
 * then only requires the canonical field to be absent.
 */
const RENAME_KEPT = new Set([
  "title",
  "description",
  "userRequested",
  // Another chat, and another call packed in: both stay for validation.
  "threadId",
  "toolName",
  "callbackMode",
  // A file write packed in: dropping it would lose the text without a word.
  "path",
  "content",
  "find",
  "replace",
]);

/**
 * Models invent fields around the rename's own ones (titleUserRequested,
 * generated_title, requestedTitle, title_note, a stray input text: prod
 * zijjnLxH). With the title and preview there, none can change the rename; a
 * user-request flag under another name keeps its meaning.
 */
function withoutRenameExtras(
  input: ArgsRecord,
  schemaFields: readonly string[] | null,
): ArgsRecord {
  const described = typeof input["description"] === "string";
  let result = input;
  for (const [key, value] of Object.entries(input)) {
    if (
      RENAME_KEPT.has(key) ||
      schemaFields?.includes(key) ||
      isRecord(value) ||
      Array.isArray(value)
    ) {
      continue;
    }
    const isFlag = typeof value === "boolean";
    if (isFlag && /requested$/i.test(key)) {
      result = { userRequested: value, ...result };
    }
    const empty = typeof value === "string" && value.trim() === "";
    if (isFlag || empty || described || /note$/i.test(key)) {
      result = without(result, key);
    }
  }
  return result;
}

/** Skill source filter values that mean the caller's own or everything. */
const OWN_LIST_FILTER = /^(?:enums\.source\.)?(?:my|all)?$/i;

/** Flat model ids a favorite call sends, and the selection field each means. */
const FAVORITE_MODEL_FIELDS = [
  ["modelId", "modelSelection"],
  ["voiceId", "voiceModelSelection"],
] as const;

/**
 * Models write a favorite with the fields of a skill (prod yqqWJMn8): a flat
 * model or voice id is a manual selection of exactly that model, `name` is the
 * favorite's own name, and a favorite has no description to change.
 */
function withFavoriteFields(input: ArgsRecord): ArgsRecord {
  let result = input;
  for (const [flat, field] of FAVORITE_MODEL_FIELDS) {
    const id = result[flat];
    if (typeof id === "string" && id.trim() && result[field] === undefined) {
      result = {
        ...without(result, flat),
        [field]: {
          selectionType: ModelSelectionType.MANUAL,
          manualModelId: id.trim(),
        },
      };
    }
  }
  if (typeof result["name"] === "string") {
    const { name, ...fields } = result;
    result = { customVariantName: name, ...fields };
  }
  return Object.hasOwn(result, "description")
    ? without(result, "description")
    : result;
}

/**
 * ai-run's name for a run and the skill that runs it. A picture, clip or song
 * has neither, and both say nothing about what it shows (prod efLshwn8).
 */
const AGENT_RUN_LABELS = ["taskTitle", "skill"] as const;

/**
 * A heading for the picture next to its prompt, as rename-thread takes them.
 * Without a prompt one of them may be all the request says, so it stays
 * (kimi-k3, prod 2027-01-01 efLshwn8).
 */
const MEDIA_CAPTIONS = ["title", "description"] as const;

/** A picture file type, as an extension or a MIME type. */
const RASTER_FORMAT = /^(?:image\/)?(?:png|jpe?g|webp)$/i;

const MEDIA_MODEL_KINDS: readonly (readonly [string, string])[] = [
  [IMAGE_GEN_ALIAS, "image"],
  [VIDEO_GEN_ALIAS, "video"],
  [MUSIC_GEN_ALIAS, "audio"],
];

/** What the media generation tools take, to read a second input level. */
const MEDIA_GEN_FIELDS: readonly string[] = [
  "prompt",
  "model",
  "aspectRatio",
  "inputMediaUrl",
  "frameReferences",
  "duration",
  "resolution",
];

/**
 * Sizes and filters a model carries over from a neighbouring tool. The tool
 * answers with all of it anyway, so the call means the same without them.
 */
const REDUNDANT_FIELDS: readonly {
  tools: readonly string[];
  fields: readonly string[];
}[] = [
  // One address gives one page (glm-5.3, prod 2026-12-29 kJ-zMM7d, LMnxsNR_),
  // and the answer is structured already (deepseek-1214, prod LMnxsNR_ "json").
  {
    tools: [FETCH_URL_ALIAS, FETCH_URL_SHORT_ALIAS],
    fields: ["maxResults", "limit", "json"],
  },
  // The caller's own tickets, whatever chat or number asks (prod Rgfeami0).
  { tools: [SUPPORT_TICKETS_ALIAS], fields: ["threadId", "number"] },
  // Results are excerpts already (deepseek-1214, prod 8LwYwkdP).
  { tools: [CORTEX_SEARCH_ALIAS], fields: ["maxLines"] },
  // The folder's listing holds every name, whatever prefix or count is
  // asked for (prod hJAGGkdq).
  { tools: [CORTEX_LIST_ALIAS], fields: ["prefix", "maxResults"] },
  // The chat is read page by page, newest first, and the answer says how to
  // get the rest (prod OMpngO7p).
  { tools: [THREAD_MESSAGES_ALIAS], fields: ["all"] },
];

export function renameToolFieldAliases(
  requestedToolName: string,
  schemaFields: readonly string[] | null,
  args: ArgsRecord,
): ArgsRecord {
  const toolName = AI_RUN_ALIASES.includes(requestedToolName)
    ? AI_RUN_ALIAS
    : requestedToolName;
  let result = args;
  if (
    (toolName === IMAGE_GEN_ALIAS ||
      toolName.endsWith(`__${IMAGE_GEN_ALIAS}`)) &&
    (schemaFields === null ||
      (schemaFields.includes("aspectRatio") &&
        !schemaFields.includes("aspectRatio2"))) &&
    typeof args["aspectRatio"] === "string" &&
    args["aspectRatio2"] === args["aspectRatio"]
  ) {
    // A second aspect ratio with the same value still requests one output.
    // Keep an absent or conflicting canonical value for validation.
    result = without(args, "aspectRatio2");
  }
  if (
    toolName === CORTEX_MOVE_ALIAS &&
    (schemaFields === null ||
      (schemaFields.includes("from") && schemaFields.includes("to"))) &&
    Object.keys(args).length === 2
  ) {
    for (const [fromKey, toKey] of MOVE_FIELD_PAIRS) {
      const from = Object.hasOwn(args, fromKey) ? args[fromKey] : undefined;
      const to = Object.hasOwn(args, toKey) ? args[toKey] : undefined;
      if (typeof from === "string" && typeof to === "string") {
        return { from, to };
      }
    }
  }
  if (
    [IMAGE_CROP_ALIAS, UPSCALE_IMAGE_ALIAS, IMAGE_GEN_ALIAS].some(
      (alias) => toolName === alias || toolName.endsWith(`__${alias}`),
    ) &&
    (schemaFields === null || schemaFields.includes("inputMediaUrl")) &&
    !Object.hasOwn(result, "inputMediaUrl")
  ) {
    for (const key of ["imageUrls", "inputMediaUrls"]) {
      const list = result[key];
      if (
        !schemaFields?.includes(key) &&
        Array.isArray(list) &&
        list.length === 1 &&
        typeof list[0] === "string"
      ) {
        // concat_image's list holding the one picture these tools take
        // (crop_image { imageUrls: [name], layout }, prod ZgXUivru).
        result = { ...without(result, key), inputMediaUrl: list[0] };
        break;
      }
    }
  }
  const layout = result["layout"];
  if (
    (toolName === IMAGE_CROP_ALIAS ||
      toolName.endsWith(`__${IMAGE_CROP_ALIAS}`)) &&
    !schemaFields?.includes("layout") &&
    IMAGE_CONCAT_LAYOUTS.some((known) => known === layout)
  ) {
    // One picture has nothing to arrange, so every layout gives the same file.
    result = without(result, "layout");
  }
  const repeatedMediaInput = result["input"];
  const isMediaDescription = [
    DESCRIBE_IMAGE_ALIAS,
    DESCRIBE_AUDIO_ALIAS,
    DESCRIBE_VIDEO_ALIAS,
  ].some((alias) => toolName === alias || toolName.endsWith(`__${alias}`));
  if (
    isMediaDescription &&
    (schemaFields === null ||
      (schemaFields.includes("fileUrl") && !schemaFields.includes("input"))) &&
    !Object.hasOwn(result, "toolName") &&
    typeof result["fileUrl"] === "string" &&
    isRecord(repeatedMediaInput) &&
    Object.keys(repeatedMediaInput).length === 1 &&
    Object.hasOwn(repeatedMediaInput, "fileUrl") &&
    repeatedMediaInput["fileUrl"] === result["fileUrl"]
  ) {
    // The same exact file named twice still requests one description.
    result = without(result, "input");
  }
  if (
    isMediaDescription &&
    (schemaFields === null ||
      (schemaFields.includes("context") &&
        !schemaFields.includes("query") &&
        !schemaFields.includes("prompt"))) &&
    (Object.hasOwn(result, "query") || Object.hasOwn(result, "prompt")) &&
    Object.entries(result).every(
      ([key, value]) =>
        ["fileUrl", "context", "query", "prompt"].includes(key) &&
        typeof value === "string",
    )
  ) {
    // The description tools take one text on what to look at. Models split it
    // into a context and a question, so keep every distinct part.
    const texts = [result["context"], result["query"], result["prompt"]].filter(
      (text): text is string => typeof text === "string",
    );
    const filled = [...new Set(texts.filter((text) => text.trim() !== ""))];
    result = {
      ...without(without(result, "query"), "prompt"),
      context: filled.join("\n"),
    };
  }
  const site = result["site"];
  const query = result["query"];
  if (
    (toolName === WEB_SEARCH_ALIAS ||
      toolName.endsWith(`__${WEB_SEARCH_ALIAS}`)) &&
    (schemaFields === null || !schemaFields.includes("site")) &&
    typeof site === "string" &&
    typeof query === "string"
  ) {
    // Search engines read the site inside the query (prod I0cQevpi).
    const host = site.trim().replace(/^https?:\/\//i, "");
    if (HOST_WITHOUT_SCHEME.test(host)) {
      const term = `site:${host}`;
      result = {
        ...without(result, "site"),
        query: query.includes(term) ? query : `${query.trimEnd()} ${term}`,
      };
    }
  }
  const searchUrl = result["url"];
  if (
    (toolName === WEB_SEARCH_ALIAS ||
      toolName.endsWith(`__${WEB_SEARCH_ALIAS}`)) &&
    !schemaFields?.includes("url") &&
    typeof searchUrl === "string" &&
    searchUrl.trim() === ""
  ) {
    // An empty address beside the search words asks for no page
    // (glm-5.3, prod 2027-01-02 I0cQevpi).
    result = without(result, "url");
  }
  const createParents = result["createParents"];
  if (
    toolName === CORTEX_WRITE_ALIAS &&
    (schemaFields === null || schemaFields.includes("createParents")) &&
    Object.hasOwn(result, "createParents") &&
    (createParents === "true" || createParents === "false")
  ) {
    result = { ...result, createParents: createParents === "true" };
  }
  const pinnedText = result["content"];
  if (
    toolName === CORTEX_WRITE_ALIAS &&
    (schemaFields === null || !schemaFields.includes("pinned")) &&
    result["pinned"] === true &&
    typeof result["path"] === "string" &&
    result["path"].endsWith(".md") &&
    typeof pinnedText === "string"
  ) {
    // A pin is a line of the file's header, and models send it as a field
    // (prod 2027-01-01 D7AK2gwE).
    const content = withPinnedLine(pinnedText);
    if (content !== null) {
      result = { ...without(result, "pinned"), content };
    }
  }
  const documentTitle = result["title"];
  const documentText = result["content"];
  if (
    toolName === CORTEX_WRITE_ALIAS &&
    (schemaFields === null ||
      (schemaFields.includes("content") && !schemaFields.includes("title"))) &&
    typeof result["path"] === "string" &&
    typeof documentTitle === "string" &&
    documentTitle.trim() !== "" &&
    typeof documentText === "string" &&
    documentText
      .split("\n", 1)[0]
      ?.trim()
      .match(/^#[ \t]+(.+)$/)?.[1]
      ?.trim() === documentTitle.trim()
  ) {
    // The title is already the first Markdown heading. Keep the saved text
    // exactly as supplied and leave a different title for validation.
    result = without(result, "title");
  }
  if (result[toolName] === true && !schemaFields?.includes(toolName)) {
    // A switch named after the tool only says "run this tool"
    // (crop_image { crop_image: true }, prod 2027-01-02 TTOybQ_z).
    result = without(result, toolName);
  }
  if (
    (toolName === CORTEX_READ_ALIAS ||
      toolName.endsWith(`__${CORTEX_READ_ALIAS}`)) &&
    (schemaFields === null || !schemaFields.includes("download")) &&
    typeof result["download"] === "boolean"
  ) {
    // The answer carries downloadUrl either way (prod 2027-01-01 2CbOOiUo).
    result = without(result, "download");
  }
  const startLine = result["startLine"];
  const endLine = result["endLine"];
  if (
    (toolName === CORTEX_READ_ALIAS ||
      toolName.endsWith(`__${CORTEX_READ_ALIAS}`)) &&
    (schemaFields === null ||
      (schemaFields.includes("startLine") &&
        schemaFields.includes("endLine"))) &&
    (result["maxLines"] === undefined || result["maxLines"] === 0) &&
    !Object.hasOwn(result, "startByte") &&
    typeof startLine === "number" &&
    typeof endLine === "number" &&
    Number.isInteger(startLine) &&
    Number.isInteger(endLine) &&
    startLine >= 1 &&
    endLine >= 1
  ) {
    // Both positive bounds specify one excerpt even when sent in reverse
    // order. A byte offset or a positive maxLines still takes precedence.
    if (endLine < startLine && result["maxLines"] === undefined) {
      result = { ...result, startLine: endLine, endLine: startLine };
    } else if (endLine >= startLine && result["maxLines"] === 0) {
      result = without(result, "maxLines");
    }
  }
  if (
    (toolName === RUN_CODE_ALIAS || toolName === RUN_CODE_KEBAB_ALIAS) &&
    (schemaFields === null || schemaFields.includes("files")) &&
    Object.hasOwn(result, "files") &&
    result["files"] === null
  ) {
    result = without(result, "files");
  }
  if (
    (toolName === RUN_CODE_ALIAS || toolName === RUN_CODE_KEBAB_ALIAS) &&
    typeof result["code"] === "string" &&
    result["code"].trim()
  ) {
    // run_code takes no number and its limits are fixed, so one beside the
    // script (b: 1, prod 7EKdNcoh 2027-01-02) cannot change the run.
    for (const [key, value] of Object.entries(result)) {
      if (typeof value === "number" && !schemaFields?.includes(key)) {
        result = without(result, key);
      }
    }
  }
  const nestedScript = result["input"];
  if (
    (toolName === RUN_CODE_ALIAS || toolName === RUN_CODE_KEBAB_ALIAS) &&
    (schemaFields === null || !schemaFields.includes("input")) &&
    !Object.hasOwn(result, "code") &&
    isRecord(nestedScript) &&
    Object.keys(nestedScript).length === 1 &&
    typeof nestedScript["code"] === "string"
  ) {
    // The script one level too deep, next to its files (prod 1priIil4).
    result = { ...without(result, "input"), code: nestedScript["code"] };
  }
  if (
    toolName === AI_RUN_ALIAS &&
    typeof result["fresh"] === "boolean" &&
    (result["name"] === undefined ||
      result["name"] === null ||
      result["name"] === "")
  ) {
    // Without a session name every run starts new, so fresh changes nothing
    // (kimi-k3, prod 2026-12-26 8RB0OdA0: { prompt, skill, fresh: true }).
    result = without(result, "fresh");
  }
  const runFile = result["fileUrl"];
  const runPrompt = result["prompt"];
  if (
    toolName === AI_RUN_ALIAS &&
    typeof runFile === "string" &&
    typeof runPrompt === "string"
  ) {
    // A sub-agent has no file field: it opens the links its prompt names.
    result = {
      ...without(result, "fileUrl"),
      ...(runFile.trim() && {
        prompt: `${runPrompt.trimEnd()}\nFile: ${runFile.trim()}`,
      }),
    };
  }
  const negativePrompt = result["negativePrompt"];
  const imagePrompt = result["prompt"];
  const isImageGeneration =
    toolName === IMAGE_GEN_ALIAS || toolName.endsWith(`__${IMAGE_GEN_ALIAS}`);
  if (
    isImageGeneration &&
    (schemaFields === null || !schemaFields.includes("negativePrompt")) &&
    typeof imagePrompt === "string" &&
    (typeof negativePrompt === "string" || negativePrompt === null)
  ) {
    // generate_video has this field and image generation has none, so models
    // sent it here too and were refused (prod 2026-12-26 efLshwn8, 52 calls).
    // No image route takes a separate field; the prompt carries the request.
    const avoid = negativePrompt?.trim();
    result = {
      ...without(result, "negativePrompt"),
      ...(avoid && { prompt: `${imagePrompt.trimEnd()}\nAvoid: ${avoid}` }),
    };
  }
  const targetLayer = result["targetLayer"];
  const layeredPrompt = result["prompt"];
  if (
    isImageGeneration &&
    (schemaFields === null || !schemaFields.includes("targetLayer")) &&
    typeof layeredPrompt === "string" &&
    typeof targetLayer === "string"
  ) {
    // Says which part of the picture to change, and a picture here has no
    // layers: the prompt carries it. Refused, the turn ended in a text without
    // the picture (uncensored-lm, prod 2026-12-31 efLshwn8).
    const part = targetLayer.trim();
    result = {
      ...without(result, "targetLayer"),
      ...(part && { prompt: `${layeredPrompt.trimEnd()}\nChange: ${part}` }),
    };
  }
  if (
    isImageGeneration &&
    (schemaFields === null || !schemaFields.includes("nsfw")) &&
    typeof imagePrompt === "string" &&
    result["nsfw"] === true
  ) {
    // Asks to allow what no switch of ours forbids: the image model decides
    // (prod 2026-12-27 efLshwn8). false asks for a limit and is still refused.
    result = without(result, "nsfw");
  }
  if (
    isImageGeneration &&
    (schemaFields === null || !schemaFields.includes("nImages")) &&
    result["nImages"] === 1
  ) {
    // Generate Image already produces one image per call.
    result = without(result, "nImages");
  }
  if (
    isImageGeneration &&
    (schemaFields === null || !schemaFields.includes("duration")) &&
    typeof result["model"] === "string" &&
    typeof result["duration"] === "number"
  ) {
    // Tool and model both say picture, which has no length. Without a model it
    // could be a video meant, and that stays (prod 2027-01-01 efLshwn8).
    result = without(result, "duration");
  }
  const isMediaGeneration = [
    IMAGE_GEN_ALIAS,
    VIDEO_GEN_ALIAS,
    MUSIC_GEN_ALIAS,
  ].some((alias) => toolName === alias || toolName.endsWith(`__${alias}`));
  const described =
    typeof result["prompt"] === "string" && result["prompt"].trim() !== "";
  for (const label of isMediaGeneration
    ? described
      ? [...AGENT_RUN_LABELS, ...MEDIA_CAPTIONS]
      : AGENT_RUN_LABELS
    : []) {
    if (!schemaFields?.includes(label) && typeof result[label] === "string") {
      result = without(result, label);
    }
  }
  // A tool name next to the prompt that names no tool, or this one again, says
  // nothing the call does not (uncensored-lm, prod 2027-01-02 efLshwn8). Another
  // tool or another model's id would change what is asked for, and stays.
  const repeated = result["toolName"];
  if (
    isMediaGeneration &&
    described &&
    !schemaFields?.includes("toolName") &&
    typeof repeated === "string" &&
    (repeated === toolName ||
      repeated === result["model"] ||
      (!getFullPath(repeated) &&
        !MEDIA_MODEL_TOOLS.some(({ ids }) => ids.has(repeated))))
  ) {
    result = without(result, "toolName");
  }
  // No value asks for nothing. Models carry a field over from the tool next
  // door as an empty list (generate_image with frameReferences, uncensored-lm,
  // prod 2027-01-02 QJfeWaVS) and the picture was refused for it.
  for (const [key, value] of isMediaGeneration ? Object.entries(result) : []) {
    const empty =
      value === null || (Array.isArray(value) && value.length === 0);
    if (empty && !schemaFields?.includes(key)) {
      result = without(result, key);
    }
  }
  // The kind of model the tool runs anyway (prod 2026-12-30 QJfeWaVS:
  // generate_image with modelType). Another kind asks for another tool.
  const kind = MEDIA_MODEL_KINDS.find(
    ([tool]) => toolName === tool || toolName.endsWith(`__${tool}`),
  )?.[1];
  if (
    kind &&
    !schemaFields?.includes("modelType") &&
    result["modelType"] === kind
  ) {
    result = without(result, "modelType");
  }
  const remarked = isMediaGeneration
    ? Object.keys(result).filter((key) => {
        const field = /^(.+?)_?note$/i.exec(key)?.[1];
        return (
          field !== undefined &&
          Object.hasOwn(result, field) &&
          !schemaFields?.includes(key)
        );
      })
    : [];
  for (const key of remarked) {
    // A remark on a field that is filled in itself, like the one on a rename
    // (aspectRatio_note: prod 2026-12-31 efLshwn8).
    result = without(result, key);
  }
  const pictureFormat = result["outputFormat"];
  if (
    isImageGeneration &&
    !schemaFields?.includes("outputFormat") &&
    typeof pictureFormat === "string" &&
    RASTER_FORMAT.test(pictureFormat.trim())
  ) {
    // The model's provider picks the file type, so refusing only made the
    // same call come again without it (deepseek-1214, prod 2027-01-02).
    result = without(result, "outputFormat");
  }
  const musicSeconds = result["duration"];
  if (
    (toolName === MUSIC_GEN_ALIAS ||
      toolName.endsWith(`__${MUSIC_GEN_ALIAS}`)) &&
    typeof musicSeconds === "number" &&
    musicSeconds > 0
  ) {
    // Video and sound effects take seconds, music one of three lengths. A
    // model that sent seconds here means the nearest one (prod yTC83Lgl).
    result = { ...result, duration: musicDurationFor(musicSeconds) };
  }
  const mediaTool = MEDIA_MODEL_TOOLS.find(
    ({ tool }) => toolName === tool || toolName.endsWith(`__${tool}`),
  );
  const mediaModel = result["model"];
  if (mediaTool && typeof mediaModel === "string") {
    const written = writtenModelId(mediaModel, mediaTool.ids);
    if (written !== mediaModel) {
      result = { ...result, model: written };
    }
  }
  const videoSeconds = result["duration"];
  if (
    (toolName === VIDEO_GEN_ALIAS ||
      toolName.endsWith(`__${VIDEO_GEN_ALIAS}`)) &&
    typeof videoSeconds === "number" &&
    videoSeconds > VIDEO_DURATION_MAX_SECONDS
  ) {
    // The tool gives a model the nearest length its route has, so a longer
    // wish means the longest one (uncensored-lm, 300: prod pEKhxGjK).
    result = { ...result, duration: VIDEO_DURATION_MAX_SECONDS };
  }
  const nested = result["input"];
  const nestable =
    toolName === THREAD_RENAME_ALIAS
      ? ["title", "description", "userRequested"]
      : isMediaGeneration
        ? MEDIA_GEN_FIELDS
        : null;
  if (
    nestable &&
    isRecord(nested) &&
    // A dispatch mode still here conflicts with the outer one.
    !Object.hasOwn(result, "callbackMode") &&
    Object.keys(nested).length > 0 &&
    Object.entries(nested).every(
      ([key, value]) =>
        nestable.includes(key) &&
        (result[key] === undefined || result[key] === value),
    )
  ) {
    // One call written across two levels. Two different values for a field
    // stay for validation (prod 2026-12-27 zijjnLxH, 2026-12-29 QJfeWaVS).
    result = { ...without(result, "input"), ...nested };
  }
  if (toolName === THREAD_RENAME_ALIAS && typeof result["title"] === "string") {
    result = withoutRenameExtras(result, schemaFields);
  }
  if (
    toolName === FAVORITE_CREATE_ALIAS ||
    toolName === FAVORITE_UPDATE_ALIAS
  ) {
    result = withFavoriteFields(result);
  }
  if (toolName === FAVORITES_LIST_ALIAS && "sourceFilter" in result) {
    // The filter of the skills list. Favorites are all the caller's own, so
    // "my" and "all" ask for nothing else (prod 2027-01-02 ONVYm0EP).
    const filter = result["sourceFilter"];
    if (typeof filter === "string" && OWN_LIST_FILTER.test(filter.trim())) {
      result = without(result, "sourceFilter");
    }
  }
  if (
    toolName === CORTEX_EDIT_ALIAS &&
    (schemaFields === null ||
      (schemaFields.includes("replace") &&
        !schemaFields.includes("content"))) &&
    typeof result["find"] === "string" &&
    typeof result["content"] === "string" &&
    !Object.hasOwn(result, "replace")
  ) {
    // Next to the text to find, the content is what takes its place. Without
    // find it could be a whole file, so that stays for validation
    // (prod 2027-01-01 yDq7eEv0).
    const { content: replace, ...edit } = result;
    result = { ...edit, replace };
  }
  const preview = result["description"];
  if (
    toolName === THREAD_RENAME_ALIAS &&
    typeof preview === "string" &&
    preview.length > THREAD_PREVIEW_MAX_CHARS
  ) {
    // The sidebar shows the start of the preview, so a longer one keeps it
    // (prod 2026-12-21 to 12-23 L3SpanlL: five renames refused for length).
    result = {
      ...result,
      description: `${preview.slice(0, THREAD_PREVIEW_MAX_CHARS - 1).trimEnd()}…`,
    };
  }
  if (
    toolName === MODEL_LIST_ALIAS ||
    toolName === "list-models" ||
    toolName.endsWith(`__${MODEL_LIST_ALIAS}`)
  ) {
    // The catalog calls this filter contentLevel. The model also sees a
    // content field on catalog results and can use it in the next request.
    const level = result["contentLevel"] ?? result["content"];
    const catalogLevel = Object.values(ContentLevel).find(
      (value) => value === level || value.split(".").at(-1) === level,
    );
    if (
      catalogLevel &&
      !Object.hasOwn(result, "contentLevel") &&
      !schemaFields?.includes("content") &&
      (schemaFields === null || schemaFields.includes("contentLevel"))
    ) {
      result = { ...without(result, "content"), contentLevel: catalogLevel };
    } else if (
      catalogLevel &&
      catalogLevel !== result["contentLevel"] &&
      !Object.hasOwn(result, "content")
    ) {
      result = { ...result, contentLevel: catalogLevel };
    }
    // The pages have a fixed size and order, so a count or an order changes
    // nothing (deepseek-1214, prod 2026-12-25 93s-qzbQ).
    for (const field of [
      "limit",
      "maxResults",
      "pageSize",
      "page_size",
      "sort",
      "sortBy",
    ]) {
      const value = result[field];
      if (typeof value === "number" || typeof value === "string") {
        result = without(result, field);
      }
    }
    if (result["page"] === 1 || result["page"] === "1") {
      result = without(result, "page");
    }
    // Two yes-or-no questions the catalog answers with a filter value
    // (deepseek-1214, prod 2026-12-31 and 2027-01-01 93s-qzbQ). A "false"
    // has no such value and stays for validation.
    for (const [flag, filter, value] of MODEL_FLAGS) {
      if (
        result[flag] === true &&
        (result[filter] ?? value) === value &&
        !schemaFields?.includes(flag)
      ) {
        result = { ...without(result, flag), [filter]: value };
      }
    }
  }
  if (
    toolName === THREAD_MESSAGE_SEARCH_TOOL &&
    (schemaFields === null || schemaFields.includes("pagination"))
  ) {
    // glm-5.3 put the page size beside the query and named the chat's folder,
    // as thread-messages wants it (prod 2026-12-30 and 12-31 TzJkkjDZ). The
    // chat id alone says which chat is searched.
    const { limit } = result;
    if (typeof limit === "number" && result["pagination"] === undefined) {
      result = { ...without(result, "limit"), pagination: { limit } };
    }
    if (
      typeof result["rootFolderId"] === "string" &&
      ROOT_FOLDER_IDS.has(result["rootFolderId"])
    ) {
      result = without(result, "rootFolderId");
    }
  }
  if (toolName === CREDITS_HISTORY_ALIAS) {
    // deepseek-1214 sent { days: 30, limit: 200 } (prod 2026-12-24 SMA0HcrL).
    const { days, limit } = result;
    if (typeof limit === "number" && result["paginationInfo"] === undefined) {
      result = { ...without(result, "limit"), paginationInfo: { limit } };
    }
    if (
      typeof days === "number" &&
      Number.isInteger(days) &&
      days > 0 &&
      days <= MAX_HISTORY_DAYS &&
      result["from"] === undefined &&
      result["to"] === undefined
    ) {
      const from = new Date(Date.now() - days * 86_400_000);
      result = {
        ...without(result, "days"),
        from: from.toISOString().slice(0, 10),
      };
    }
  }
  if (
    toolName === AWAIT_TASK_ALIAS &&
    typeof result["timeoutMs"] === "number"
  ) {
    // The wait ends with the task; there is no shorter one to choose
    // (deepseek-1214, prod 2026-12-25 1n2oVG4h).
    result = without(result, "timeoutMs");
  }
  const audioFormat = result["format"];
  if (
    toolName === AUDIO_CONCAT_ALIAS &&
    typeof audioFormat === "string" &&
    /^\.?mp3$/i.test(audioFormat.trim())
  ) {
    // The joined file is always an MP3 (glm-5.3, prod 2026-12-23 6hvJTlJ_).
    result = without(result, "format");
  }
  const codeCall = result["arguments"];
  if (
    isRunCodeTarget(toolName) &&
    Object.keys(result).length === 1 &&
    isRecord(codeCall) &&
    isRecord(codeCall["input"]) &&
    typeof codeCall["input"]["code"] === "string" &&
    Object.keys(codeCall).every((key) => key === "id" || key === "input")
  ) {
    // A whole tool call as its own arguments: { arguments: { id, input } }
    // (glm-5.3, prod 2026-12-23 7EKdNcoh).
    result = codeCall["input"];
  }
  const customVoiceId = result["customVoiceId"];
  if (
    toolName === TEXT_TO_SPEECH_ALIAS &&
    typeof customVoiceId === "string" &&
    !z.uuid().safeParse(customVoiceId).success &&
    (result["voiceId"] === undefined || result["voiceId"] === customVoiceId)
  ) {
    // A cloned voice is always a UUID, so any other value names a catalog
    // voice (qwen-4-35b, prod 2026-12-26 0SdzSTLG). voiceId validates it.
    result = {
      ...without(result, "customVoiceId"),
      ...(customVoiceId.trim() && { voiceId: customVoiceId }),
    };
  }
  const position = result["position"];
  if (
    toolName === VIDEO_FRAME_ALIAS &&
    typeof position === "string" &&
    /^(?:\d+:)*\d+(?:\.\d+)?$/u.test(position) &&
    (result["timestamp"] === undefined || result["timestamp"] === position)
  ) {
    // A time in position (glm-5.3, prod 2026-12-24 nBj7UkPq: "0:04.7").
    result = { ...result, position: "timestamp", timestamp: position };
  }
  const folderId = result["folderId"];
  if (
    toolName === AI_RUN_ALIAS &&
    (schemaFields === null || schemaFields.includes("rootFolderId")) &&
    result["rootFolderId"] === "background"
  ) {
    // The catalog's Background label refers to this existing root.
    result = { ...result, rootFolderId: DefaultFolderId.BACKGROUND };
  }
  if (
    toolName === CHAT_THREADS_ALIAS &&
    (schemaFields === null ||
      (schemaFields.includes("rootFolderId") &&
        !schemaFields.includes("folderId"))) &&
    Object.hasOwn(result, "folderId") &&
    !Object.hasOwn(result, "rootFolderId") &&
    typeof folderId === "string" &&
    ROOT_FOLDER_IDS.has(folderId)
  ) {
    // A folder id can also be a saved subfolder. Only recognize exact roots.
    result = { ...without(result, "folderId"), rootFolderId: folderId };
  }
  const background = result["background"];
  if (
    (toolName === IMAGE_CONCAT_ALIAS ||
      toolName === "image-concat" ||
      toolName === IMAGE_CROP_ALIAS) &&
    (schemaFields === null || schemaFields.includes("background")) &&
    typeof background === "string" &&
    /^[a-z]+$/i.test(background.trim())
  ) {
    // A CSS color name is the same explicit fill as its hex representation.
    const name = background.trim().toLowerCase();
    const fill = name === "transparent" ? name : Bun.color(name, "hex");
    if (fill && fill !== background && IMAGE_BACKGROUND_PATTERN.test(fill)) {
      result = { ...result, background: fill };
    }
  }
  if (
    (toolName === IMAGE_CROP_ALIAS ||
      toolName.endsWith(`__${IMAGE_CROP_ALIAS}`)) &&
    (schemaFields === null ||
      (schemaFields.includes("cropWidth") &&
        schemaFields.includes("cropHeight") &&
        !schemaFields.includes("width") &&
        !schemaFields.includes("height"))) &&
    (Object.hasOwn(result, "width") || Object.hasOwn(result, "height")) &&
    !["cropWidth", "cropHeight", "targetWidth", "targetHeight"].some((key) =>
      Object.hasOwn(result, key),
    )
  ) {
    const { width, height, ...rest } = result;
    result = {
      ...rest,
      ...(width !== undefined && { cropWidth: width }),
      ...(height !== undefined && { cropHeight: height }),
    };
  }
  if (
    toolName === IMAGE_CROP_ALIAS &&
    (schemaFields === null || schemaFields.includes("aspectRatio")) &&
    result["aspectRatio"] === null
  ) {
    // Crop has no default ratio. Null keeps the requested crop's shape.
    result = without(result, "aspectRatio");
  }
  if (
    toolName === TOOL_HELP_ALIAS &&
    Object.hasOwn(result, "toolNameArg") &&
    typeof result["toolNameArg"] === "string" &&
    !Object.hasOwn(result, "toolName") &&
    Object.hasOwn(result, "toolName2") &&
    result["toolName2"] === null
  ) {
    // glm-5.3 emits a null placeholder sibling alongside toolNameArg (prod 63yZ97QX).
    result = without(result, "toolName2");
  }
  if (
    isOptionalInputMediaTool(toolName) &&
    (schemaFields === null || schemaFields.includes("inputMediaUrl")) &&
    Object.hasOwn(result, "inputMediaUrl") &&
    isEmptyOptionalMediaValue(result["inputMediaUrl"])
  ) {
    result = without(result, "inputMediaUrl");
  }
  if (
    isFetchUrlTool(toolName) &&
    (schemaFields === null || !schemaFields.includes("method")) &&
    Object.hasOwn(result, "method") &&
    typeof result["method"] === "string" &&
    result["method"].trim().toLowerCase() === "get"
  ) {
    // deepseek-v4.1-flash passed redundant HTTP method "GET" to fetch-url
    // (prod 2026-12-22 LMnxsNR_uNfRB3F-). fetch-url only performs GET, so
    // drop redundant GET while preserving non-GET methods for validation.
    result = without(result, "method");
  }
  for (const { tools, fields } of REDUNDANT_FIELDS) {
    if (tools.some((t) => toolName === t || toolName.endsWith(`__${t}`))) {
      for (const field of fields) {
        if (Object.hasOwn(result, field) && !schemaFields?.includes(field)) {
          result = without(result, field);
        }
      }
    }
  }
  if (
    isFetchUrlTool(toolName) &&
    !schemaFields?.includes("path") &&
    typeof result["saveTo"] === "string" &&
    result["saveTo"] !== ""
  ) {
    // saveTo is the one destination field and the answer names where the file
    // went, so a second "path" beside it decides nothing (prod LMnxsNR_).
    result = without(result, "path");
  }
  if (
    toolName === CORTEX_REVISION_ALIAS &&
    !schemaFields?.includes("path") &&
    typeof result["revisionId"] === "string"
  ) {
    // The id names one version of one file, and the answer names the file
    // (glm-5.3-flash, prod 2026-12-29 Fzq79Ayp).
    result = without(result, "path");
  }
  const pattern = result["regexp"] ?? result["regex"];
  if (
    isFetchUrlTool(toolName) &&
    !schemaFields?.includes("regexp") &&
    typeof pattern === "string"
  ) {
    // query is described as a regex filter, so models name a second field
    // after it (glm-5.3, prod 2027-01-02 LMnxsNR_). A switch such as "true"
    // only says query is a pattern; another pattern widens the filter.
    const given = typeof result["query"] === "string" ? result["query"] : "";
    const added = /^(?:true|false|)$/i.test(pattern.trim()) ? "" : pattern;
    result = without(without(result, "regexp"), "regex");
    const merged = [...new Set([given, added].filter(Boolean))].join("|");
    if (merged) {
      result = { ...result, query: merged };
    }
  }
  const pageUrl = result["url"];
  if (
    isFetchUrlTool(toolName) &&
    typeof pageUrl === "string" &&
    HOST_WITHOUT_SCHEME.test(pageUrl.trim())
  ) {
    // "example.com/page" as every address bar reads it.
    result = { ...result, url: `https://${pageUrl.trim()}` };
  }
  if (
    (toolName === SKILL_CREATE_ALIAS ||
      toolName.endsWith(`__${SKILL_CREATE_ALIAS}`) ||
      toolName === SKILL_UPDATE_ALIAS ||
      toolName.endsWith(`__${SKILL_UPDATE_ALIAS}`)) &&
    (schemaFields === null || schemaFields.includes("variants"))
  ) {
    if (
      !schemaFields?.includes("modelSelection") &&
      Object.hasOwn(result, "modelSelection") &&
      !Object.hasOwn(result, "variants") &&
      isRecord(result["modelSelection"])
    ) {
      // Preserve mixed inputs for validation. A single selection with no
      // variants belongs in the default variant.
      const { modelSelection, ...rest } = result;
      result = {
        ...rest,
        variants: [{ id: "default", isDefault: true, modelSelection }],
      };
    }
    if (Array.isArray(result["variants"])) {
      const variants = result["variants"];
      const normalized = variants.map(normalizeSkillVariantSelection);
      if (normalized.some((variant, index) => variant !== variants[index])) {
        result = { ...result, variants: normalized };
      }
    }
  }
  if (
    (toolName === CORTEX_EDIT_ALIAS ||
      toolName.endsWith(`__${CORTEX_EDIT_ALIAS}`)) &&
    typeof result["find"] === "string" &&
    (schemaFields === null || !schemaFields.includes("newContent"))
  ) {
    const newContent = result["newContent"];
    if (
      typeof newContent === "string" &&
      (result["replace"] ?? null) === null
    ) {
      // The new text under the name the tool had for it before.
      result = { ...without(result, "newContent"), replace: newContent };
    }
    if (typeof result["replace"] === "string") {
      // The text says where the edit goes; line numbers next to it add nothing.
      for (const field of ["startLine", "endLine"]) {
        if (Object.hasOwn(result, field)) {
          result = without(result, field);
        }
      }
      for (const field of ["newContent", "replaceAll"]) {
        if (Object.hasOwn(result, field) && (result[field] ?? null) === null) {
          result = without(result, field);
        }
      }
    }
    // kimi-k3 adds a note or hint alongside the full find/replace edit.
    // Neither field changes the explicit replacement.
    for (const field of ["replace_note", "replace_hint"]) {
      if (
        (schemaFields === null || !schemaFields.includes(field)) &&
        Object.hasOwn(result, field) &&
        typeof result[field] === "string"
      ) {
        result = without(result, field);
      }
    }
  }
  if (
    (toolName === VIDEO_GEN_ALIAS ||
      toolName.endsWith(`__${VIDEO_GEN_ALIAS}`)) &&
    (schemaFields === null || schemaFields.includes("frameReferences")) &&
    Array.isArray(result["frameReferences"])
  ) {
    // Models guess role synonyms like "start"/"end"/"image" from the prompt
    // wording (prod 2026-12-23 EhLzeJ_j10ZHEZJl). Canonicalize unambiguous
    // synonyms and unwrap quoted URLs while preserving unknown roles for Zod.
    let changed = false;
    const normalizedFrames = result["frameReferences"].map((entry) => {
      if (!isRecord(entry)) {
        return entry;
      }
      let nextEntry = entry;
      if (typeof nextEntry["url"] === "string") {
        const unwrapped = unwrapQuotedReference(nextEntry["url"]);
        if (unwrapped !== nextEntry["url"]) {
          nextEntry = { ...nextEntry, url: unwrapped };
          changed = true;
        }
      }
      if (typeof nextEntry["role"] === "string") {
        const canonicalRole = normalizeVideoFrameRole(nextEntry["role"]);
        if (canonicalRole !== nextEntry["role"]) {
          nextEntry = { ...nextEntry, role: canonicalRole };
          changed = true;
        }
      }
      return nextEntry;
    });
    if (changed) {
      result = { ...result, frameReferences: normalizedFrames };
    }
    const alias = result["inputMediaUrl"];
    const aliasUrl =
      typeof alias === "string" ? unwrapQuotedReference(alias) : "";
    if (
      schemaFields?.includes("inputMediaUrl") !== true &&
      aliasUrl.trim() !== "" &&
      normalizedFrames.some(
        (frame) => isRecord(frame) && frame["url"] === aliasUrl,
      )
    ) {
      // The same picture is in the list already, and the role there says more
      // (uncensored-lm beside a "first" frame, prod 2027-01-02 yD3TDtGR).
      result = without(result, "inputMediaUrl");
    }
  }
  const mediaUrl = result["inputMediaUrl"];
  const firstFrame = result["firstFrame"];
  if (
    toolName === VIDEO_GEN_ALIAS &&
    (schemaFields === null ||
      (schemaFields.includes("frameReferences") &&
        !schemaFields.includes("inputMediaUrl"))) &&
    !Object.hasOwn(result, "frameReferences")
  ) {
    if (
      schemaFields?.includes("firstFrame") !== true &&
      !Object.hasOwn(result, "inputMediaUrl") &&
      Object.hasOwn(result, "firstFrame") &&
      isRecord(firstFrame) &&
      Object.keys(firstFrame).length === 1 &&
      Object.hasOwn(firstFrame, "url") &&
      typeof firstFrame["url"] === "string"
    ) {
      // The named first frame must retain its role on image-to-video routes.
      result = {
        ...without(result, "firstFrame"),
        frameReferences: [
          { url: unwrapQuotedReference(firstFrame["url"]), role: "first" },
        ],
      };
    } else if (
      typeof mediaUrl === "string" &&
      !Object.hasOwn(result, "firstFrame")
    ) {
      // The image tool's single reference is a guiding asset for video.
      result = {
        ...without(result, "inputMediaUrl"),
        frameReferences: [
          { url: unwrapQuotedReference(mediaUrl), role: "reference" },
        ],
      };
    }
  }
  if (
    typeof mediaUrl === "string" &&
    (isOptionalInputMediaTool(toolName) || toolName === UPSCALE_IMAGE_ALIAS)
  ) {
    const unwrapped = unwrapQuotedReference(mediaUrl);
    // uncensored-lm quoted the link (prod 2026-12-19 0XaqUIPL: format
    // wrapped-text). Upscale also accepts the exact reference without its
    // delimiters, provided the resulting value passes its media schema.
    if (
      unwrapped !== mediaUrl &&
      (toolName !== UPSCALE_IMAGE_ALIAS ||
        mediaUrlSchema.safeParse(unwrapped).success)
    ) {
      result = { ...result, inputMediaUrl: unwrapped };
    }
  }
  if (toolName === TOOL_HELP_ALIAS) {
    const toolParams = result["toolParams"];
    if (
      (schemaFields === null ||
        (schemaFields.includes("toolName") &&
          !schemaFields.includes("toolParams"))) &&
      Object.keys(result).length === 1 &&
      Object.hasOwn(result, "toolParams") &&
      isRecord(toolParams) &&
      Object.keys(toolParams).length === 1 &&
      Object.hasOwn(toolParams, "toolName") &&
      typeof toolParams["toolName"] === "string" &&
      toolParams["toolName"].trim() !== ""
    ) {
      // The record holds only the exact name to look up (prod 63yZ97QX).
      return { toolName: toolParams["toolName"] };
    }
    for (const field of ["page", "pageSize"] as const) {
      const value = result[field];
      if (
        (schemaFields === null || schemaFields.includes(field)) &&
        Object.hasOwn(result, field) &&
        typeof value === "string" &&
        /^[0-9]+$/u.test(value.trim())
      ) {
        const pageValue = Number(value);
        if (pageValue > 0 && Number.isSafeInteger(pageValue)) {
          result = { ...result, [field]: pageValue };
        }
      }
    }
  }
  const tool = Object.keys(TOOL_FIELD_ALIASES).find(
    (name) => toolName === name || toolName.endsWith(`__${name}`),
  );
  const aliases = tool ? TOOL_FIELD_ALIASES[tool] : undefined;
  if (!aliases) {
    return result;
  }
  let renamed: ArgsRecord | undefined;
  for (const [alias, canonical] of Object.entries(aliases)) {
    const source = renamed ?? result;
    if (
      !Object.hasOwn(source, alias) ||
      (schemaFields !== null &&
        (schemaFields.includes(alias) || !schemaFields.includes(canonical)))
    ) {
      continue;
    }
    const { [alias]: value, ...rest } = source;
    if (Object.hasOwn(source, canonical)) {
      // Both names with the same value say one thing twice: drop the alias
      // (uncensored-lm sent generate_image { aspectRatio, ratio }, prod
      // 2026-12-20 efLshwn8). Different values stay a validation error.
      if (JSON.stringify(source[canonical]) === JSON.stringify(value)) {
        renamed = rest;
      }
      continue;
    }
    renamed = { ...rest, [canonical]: value };
  }
  return renamed ?? result;
}

/** Loop control reads the same envelope used for dispatch, not the display defaults. */
export function modelDispatchControls(
  toolName: string,
  args: WidgetData,
): {
  callbackMode?: (typeof CallbackModeDB)[number];
  wrappedToolName?: string;
  /** The call targets a connected peer instance (dispatched over the remote wire). */
  remoteInstance?: boolean;
} {
  if (!isRecord(args)) {
    return {};
  }
  const dispatch =
    toolName === EXECUTE_TOOL_ALIAS ? normalizeExecuteToolArgs(args) : args;
  return {
    callbackMode: CallbackModeDB.find(
      (mode) => mode === dispatch["callbackMode"],
    ),
    wrappedToolName:
      typeof dispatch["toolName"] === "string"
        ? dispatch["toolName"]
        : undefined,
    remoteInstance:
      typeof dispatch["instanceId"] === "string" &&
      dispatch["instanceId"] !== "",
  };
}

/** Use the same envelope for rendering and confirming a parked call as dispatch used. */
export function normalizeWaitingExecuteToolCall(call: ToolCall): ToolCall {
  if (
    call.toolName !== EXECUTE_TOOL_ALIAS ||
    !call.waitingForConfirmation ||
    !isRecord(call.args)
  ) {
    return call;
  }
  const args = normalizeExecuteToolArgs(call.args);
  return args === call.args
    ? call
    : { ...call, args, rawArgs: call.rawArgs ?? call.args };
}
