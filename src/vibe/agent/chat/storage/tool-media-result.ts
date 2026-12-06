import { z } from "zod";

import type { ToolCall } from "../db";
import { isDeletedMediaResult } from "./deleted-media";
import { isStorageUrl } from "./storage-url";

const storedResult = z.object({
  imageUrl: z.string().optional(),
  videoUrl: z.string().optional(),
  audioUrl: z.string().optional(),
  creditCost: z.number().optional(),
  response: z.object({ text: z.string() }).optional(),
});

export function readStoredChatMediaResult(call: ToolCall | undefined): {
  url: string | null;
  transcript: string | null;
  creditCost?: number;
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
  const parsed = storedResult.safeParse(call.result);
  if (!parsed.success) {
    return null;
  }
  const { imageUrl, videoUrl, audioUrl, response, creditCost } = parsed.data;
  const url = imageUrl ?? videoUrl ?? audioUrl ?? null;
  const transcript = response?.text ?? null;
  if (
    (url && !isStorageUrl(url) && !/^https?:\/\//iu.test(url)) ||
    (!url && !transcript)
  ) {
    return null;
  }
  return { url, transcript, creditCost };
}
