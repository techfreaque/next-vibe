import "server-only";

import type { ToolExecutionContext } from "next-vibe/core/execution-context";

import { IMAGE_GEN_ALIAS } from "../../agent/media/image-generation/constants";
import { MUSIC_GEN_ALIAS } from "../../agent/media/music-generation/constants";
import { SOUND_EFFECT_ALIAS } from "../../agent/media/sound-effects/constants";
import { TEXT_TO_SPEECH_ALIAS } from "../../agent/media/text-to-speech/constants";
import { VIDEO_GEN_ALIAS } from "../../agent/media/video-generation/constants";
import { FETCH_URL_ALIAS } from "../../agent/tools/fetch-url-content/constants";
import { getPreferredName } from "../../core/core-utils/path";
import {
  ErrorResponseTypes,
  type ResponseType,
} from "../../core/route/response.schema";
import type { WidgetData } from "../../core/utils/json";
import { CronTaskStatus } from "../../tasks/enum";
import { AWAIT_TASK_ALIAS } from "../await-task/constants";

const mediaGenerationTools = [
  IMAGE_GEN_ALIAS,
  VIDEO_GEN_ALIAS,
  MUSIC_GEN_ALIAS,
  SOUND_EFFECT_ALIAS,
  TEXT_TO_SPEECH_ALIAS,
];

// Dispatch takes per-call copies of the context. The tool-order set is the
// shared, server-owned turn identity on those copies.
const sourceResults = new WeakMap<
  ReadonlySet<string>,
  Map<string, "unavailable" | "retrieved">
>();

export function recordSourceRead(
  context: ToolExecutionContext,
  toolName: string,
  input: Record<string, WidgetData>,
  result: ResponseType<WidgetData>,
): void {
  const turn = context.executedToolsInTurn;
  if (!turn) {
    return;
  }
  const target = getPreferredName(toolName);
  const fetchUrl = getPreferredName(FETCH_URL_ALIAS);
  if (target === fetchUrl && typeof input.url === "string") {
    if (!result.success && isBeforeAcquisition(result.errorType.errorKey)) {
      return;
    }
    const outcome =
      !result.success || result.isErrorResponse === true
        ? "unavailable"
        : sourcePayloadOutcome(result.data);
    storeSourceOutcome(turn, input.url, outcome);
    return;
  }
  if (
    target !== getPreferredName(AWAIT_TASK_ALIAS) ||
    !result.success ||
    result.isErrorResponse ||
    !isResultRecord(result.data)
  ) {
    return;
  }

  // Await-task supplies these from the authorized task or pending call. Its
  // request only carries a task ID, so the model cannot supply source evidence.
  const {
    originalToolName,
    originalArgs,
    result: output,
    status,
    waiting,
  } = result.data;
  if (
    waiting !== false ||
    typeof originalToolName !== "string" ||
    getPreferredName(originalToolName) !== fetchUrl ||
    !isResultRecord(originalArgs) ||
    typeof originalArgs.url !== "string"
  ) {
    return;
  }
  if (status === CronTaskStatus.COMPLETED) {
    storeSourceOutcome(turn, originalArgs.url, sourcePayloadOutcome(output));
  } else if (status === CronTaskStatus.FAILED) {
    if (
      isResultRecord(output) &&
      isResultRecord(output.errorType) &&
      isBeforeAcquisition(output.errorType.errorKey)
    ) {
      return;
    }
    storeSourceOutcome(turn, originalArgs.url, "unavailable");
  }
}

function isResultRecord(
  value: WidgetData,
): value is Record<string, WidgetData> {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    !(value instanceof Date)
  );
}

function isBeforeAcquisition(key: WidgetData): boolean {
  return (
    key === ErrorResponseTypes.VALIDATION_ERROR.errorKey ||
    key === ErrorResponseTypes.PAYMENT_REQUIRED.errorKey
  );
}

function sourcePayloadOutcome(
  payload: WidgetData,
): "unavailable" | "retrieved" | undefined {
  if (
    !isResultRecord(payload) ||
    typeof payload.fetchedUrl !== "string" ||
    typeof payload.content !== "string"
  ) {
    return undefined;
  }
  // Task history and remote await can carry only the payload, with no outer
  // isErrorResponse flag. Fetch URL refusals carry an empty content field.
  return payload.content.length === 0 ? "unavailable" : "retrieved";
}

function storeSourceOutcome(
  turn: ReadonlySet<string>,
  url: string,
  outcome: "unavailable" | "retrieved" | undefined,
): void {
  if (!outcome) {
    return;
  }
  let sources = sourceResults.get(turn);
  if (!sources) {
    sources = new Map();
    sourceResults.set(turn, sources);
  }
  if (outcome === "retrieved" || sources.get(url) !== "retrieved") {
    sources.set(url, outcome);
  }
}

export function needsPaidSubstituteApproval(
  context: ToolExecutionContext,
  toolName: string,
): boolean {
  const turn = context.executedToolsInTurn;
  if (!turn || context.isConfirmedReExecution || !sourceResults.has(turn)) {
    return false;
  }
  const target = getPreferredName(toolName);
  if (!mediaGenerationTools.some((tool) => getPreferredName(tool) === target)) {
    return false;
  }
  for (const result of sourceResults.get(turn)?.values() ?? []) {
    if (result === "unavailable") {
      return true;
    }
  }
  return false;
}
