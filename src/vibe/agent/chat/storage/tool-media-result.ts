import { getPreferredName } from "next-vibe/core/core-utils/path";
import type { WidgetData } from "next-vibe/core/utils/json";
import { AWAIT_TASK_ALIAS } from "next-vibe/execute-tool/await-task/constants";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import { z } from "zod";

import { IMAGE_GEN_ALIAS } from "../../media/image-generation/constants";
import { UPSCALE_IMAGE_ALIAS } from "../../media/image-upscale/constants";
import { IMAGE_UPSCALER } from "../../media/image-upscale/models";
import { MUSIC_GEN_ALIAS } from "../../media/music-generation/constants";
import { SOUND_EFFECT_ALIAS } from "../../media/sound-effects/constants";
import { TRANSCRIBE_AUDIO_ALIAS } from "../../media/speech-to-text/constants";
import { TEXT_TO_SPEECH_ALIAS } from "../../media/text-to-speech/constants";
import {
  VIDEO_GEN_ALIAS,
  VIDEO_GEN_TOOL_NAME,
} from "../../media/video-generation/constants";
import type { ToolCall } from "../db";
import { isDeletedMediaResult } from "./deleted-media";
import { isStorageUrl } from "./storage-url";

const storedResult = z.object({
  modelUsed: z.string().optional(),
  // Older TTS results can carry the actual voice as an extra field.
  voiceId: z.string().optional(),
  clonedVoiceId: z.string().optional(),
  imageUrl: z.string().optional(),
  videoUrl: z.string().optional(),
  audioUrl: z.string().optional(),
  creditCost: z.number().optional(),
  durationSeconds: z.number().optional(),
  response: z.object({ text: z.string() }).optional(),
});

export const VIDEO_TOOL_RESULT_NAMES = [
  VIDEO_GEN_ALIAS,
  VIDEO_GEN_TOOL_NAME,
  "vibe_agent_video-generation_POST",
];

function record(value: WidgetData): { [key: string]: WidgetData } | undefined {
  return value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    !(value instanceof Date)
    ? value
    : undefined;
}

function nonEmptyString(value: WidgetData): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

/**
 * A call the model made through execute-tool, read as the tool it ran:
 * execute-tool stores `{ toolName, input }` as its args and the tool's own
 * output under `result.result` (prod 12-09: every chat TTS clip and most
 * chat images were stored this way and missing from the media history).
 * A deferred completion (video) stores the output directly in `result`.
 * Other calls pass through unchanged.
 */
export function unwrapExecutedToolCall(call: ToolCall): ToolCall {
  if (getPreferredName(call.toolName.trim()) !== EXECUTE_TOOL_ALIAS) {
    return call;
  }
  const wrapper = record(call.args);
  const name = wrapper?.toolName;
  if (typeof name !== "string" || !name.trim()) {
    return call;
  }
  const outer = record(call.result);
  const nested = isDeletedMediaResult(outer)
    ? undefined
    : record(outer?.result);
  // Models also wrap execute-tool in itself. It runs once and stores one result.
  return unwrapExecutedToolCall({
    ...call,
    toolName: name.trim(),
    args: wrapper?.input ?? null,
    result: nested ?? call.result,
  });
}

/** The tool a stored call ran, with its own output; videos get a `videoUrl`. */
export function normalizeStoredMediaCall(call: ToolCall): ToolCall {
  let unwrapped = unwrapExecutedToolCall(call);
  let name = getPreferredName(unwrapped.toolName.trim());
  if (name === AWAIT_TASK_ALIAS) {
    const awaiting = record(unwrapped.result);
    if (typeof awaiting?.originalToolName === "string") {
      name = getPreferredName(awaiting.originalToolName.trim());
      unwrapped = {
        ...unwrapped,
        args: awaiting.originalArgs,
        result: awaiting.result,
      };
    }
  }
  // A tool called directly can be stored in the same { result } envelope.
  const outer = record(unwrapped.result);
  const own = record(outer?.result);
  if (outer && own && Object.keys(outer).length === 1) {
    unwrapped = { ...unwrapped, result: own };
  }
  if (!VIDEO_TOOL_RESULT_NAMES.includes(name)) {
    return { ...unwrapped, toolName: name };
  }
  const result = record(unwrapped.result);
  return {
    ...unwrapped,
    toolName: VIDEO_GEN_ALIAS,
    result:
      isDeletedMediaResult(result) || !result
        ? unwrapped.result
        : { ...result, videoUrl: result.videoUrl ?? result.file ?? result.url },
  };
}

export function readStoredChatMediaResult(call: ToolCall | undefined): {
  url: string | null;
  model: string | null;
  transcript: string | null;
  creditCost?: number;
  durationSeconds?: number;
} | null {
  if (
    !call ||
    call.error ||
    call.isPartial ||
    call.status === "failed" ||
    call.status === "pending" ||
    isDeletedMediaResult(call.result)
  ) {
    return null;
  }
  const normalized = normalizeStoredMediaCall(call);
  const parsed = storedResult.safeParse(normalized.result);
  if (!parsed.success) {
    return null;
  }
  const {
    imageUrl,
    videoUrl,
    audioUrl,
    response,
    creditCost,
    durationSeconds,
  } = parsed.data;
  const url = imageUrl ?? videoUrl ?? audioUrl ?? null;
  const transcript = response?.text ?? null;
  if (
    (url && !isStorageUrl(url) && !/^https?:\/\//iu.test(url)) ||
    (!url && !transcript)
  ) {
    return null;
  }
  const args = record(normalized.args);
  const { modelUsed, voiceId, clonedVoiceId } = parsed.data;
  let model: string | null = null;
  switch (normalized.toolName) {
    case UPSCALE_IMAGE_ALIAS:
      model = IMAGE_UPSCALER.id;
      break;
    case TEXT_TO_SPEECH_ALIAS:
      if (!clonedVoiceId && !args?.customVoiceId) {
        model = nonEmptyString(voiceId) ?? nonEmptyString(args?.voiceId);
      }
      break;
    case TRANSCRIBE_AUDIO_ALIAS:
      model = nonEmptyString(args?.modelId);
      break;
    case IMAGE_GEN_ALIAS:
    case VIDEO_GEN_ALIAS:
    case MUSIC_GEN_ALIAS:
    case SOUND_EFFECT_ALIAS:
      model = nonEmptyString(args?.model);
      break;
  }
  return {
    url,
    transcript,
    creditCost,
    durationSeconds,
    model: nonEmptyString(modelUsed) ?? model,
  };
}
