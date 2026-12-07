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

/** Chat stores direct calls, native results and execute-tool completions. */
export function normalizeStoredVideoCall(call: ToolCall): ToolCall {
  const wrapped = call.toolName.trim() === EXECUTE_TOOL_ALIAS;
  const wrapper = wrapped ? record(call.args) : undefined;
  const name = wrapped ? wrapper?.toolName : call.toolName;
  if (
    typeof name !== "string" ||
    !VIDEO_TOOL_RESULT_NAMES.includes(name.trim())
  ) {
    return call;
  }
  const outer = record(call.result);
  const nested = wrapped ? record(outer?.result) : undefined;
  const result = nested ?? outer;
  return {
    ...call,
    toolName: VIDEO_GEN_ALIAS,
    args: wrapped ? wrapper?.input : call.args,
    result:
      isDeletedMediaResult(outer) || isDeletedMediaResult(result)
        ? { mediaDeleted: true }
        : result && {
            ...result,
            videoUrl: result.videoUrl ?? result.file ?? result.url,
          },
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
  const parsed = storedResult.safeParse(normalizeStoredVideoCall(call).result);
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
