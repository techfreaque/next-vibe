import "server-only";

import type { ToolExecutionContext } from "next-vibe/core/execution-context";

import { FETCH_URL_ALIAS } from "../../agent/fetch-url-content/constants";
import { IMAGE_GEN_ALIAS } from "../../agent/image-generation/constants";
import { MUSIC_GEN_ALIAS } from "../../agent/music-generation/constants";
import { SOUND_EFFECT_ALIAS } from "../../agent/sound-effects/constants";
import { TEXT_TO_SPEECH_ALIAS } from "../../agent/text-to-speech/constants";
import { VIDEO_GEN_ALIAS } from "../../agent/video-generation/constants";
import { getPreferredName } from "../../core/core-utils/path";
import {
  ErrorResponseTypes,
  type ResponseType,
} from "../../core/route/response.schema";
import type { WidgetData } from "../../core/utils/json";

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
  if (
    !turn ||
    getPreferredName(toolName) !== getPreferredName(FETCH_URL_ALIAS) ||
    typeof input.url !== "string"
  ) {
    return;
  }
  let sources = sourceResults.get(turn);
  if (!sources) {
    sources = new Map();
    sourceResults.set(turn, sources);
  }
  if (!result.success) {
    const key = result.errorType.errorKey;
    if (
      key === ErrorResponseTypes.VALIDATION_ERROR.errorKey ||
      key === ErrorResponseTypes.PAYMENT_REQUIRED.errorKey
    ) {
      return;
    }
  }
  // Fetch URL returns typed application refusals as successful HTTP
  // responses, so the model can read the failure reason and alternatives.
  if (!result.success || result.isErrorResponse === true) {
    if (sources.get(input.url) !== "retrieved") {
      sources.set(input.url, "unavailable");
    }
    return;
  }
  const payload = result.data;
  if (
    payload !== null &&
    typeof payload === "object" &&
    !Array.isArray(payload) &&
    "fetchedUrl" in payload &&
    "content" in payload &&
    typeof payload.content === "string" &&
    payload.content.length > 0
  ) {
    sources.set(input.url, "retrieved");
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
