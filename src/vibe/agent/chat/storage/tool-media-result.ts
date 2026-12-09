import type { WidgetData } from "next-vibe/core/utils/json";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import { z } from "zod";

import {
  VIDEO_GEN_ALIAS,
  VIDEO_GEN_TOOL_NAME,
} from "../../video-generation/constants";
import type { ToolCall } from "../db";
import { isDeletedMediaResult } from "./deleted-media";
import { isStorageUrl } from "./storage-url";

const storedResult = z.object({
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

/**
 * A call the model made through execute-tool, read as the tool it ran:
 * execute-tool stores `{ toolName, input }` as its args and the tool's own
 * output under `result.result` (prod 12-09: every chat TTS clip and most
 * chat images were stored this way and missing from the media history).
 * A deferred completion (video) stores the output directly in `result`.
 * Other calls pass through unchanged.
 */
export function unwrapExecutedToolCall(call: ToolCall): ToolCall {
  if (call.toolName.trim() !== EXECUTE_TOOL_ALIAS) {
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
  return {
    ...call,
    toolName: name.trim(),
    args: wrapper?.input ?? null,
    result: nested ?? call.result,
  };
}

/** Unwraps execute-tool calls and gives every video result a `videoUrl`. */
export function normalizeStoredMediaCall(call: ToolCall): ToolCall {
  const unwrapped = unwrapExecutedToolCall(call);
  if (!VIDEO_TOOL_RESULT_NAMES.includes(unwrapped.toolName.trim())) {
    return unwrapped;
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
  transcript: string | null;
  creditCost?: number;
  durationSeconds?: number;
} | null {
  if (
    !call ||
    call.error ||
    call.status === "failed" ||
    call.status === "pending" ||
    isDeletedMediaResult(call.result)
  ) {
    return null;
  }
  const parsed = storedResult.safeParse(normalizeStoredMediaCall(call).result);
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
  return { url, transcript, creditCost, durationSeconds };
}
