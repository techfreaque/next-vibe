import { z } from "zod";

import { AUDIO_CONCAT_ALIAS } from "../../../audio-concat/constants";
import { AUDIO_TRIM_ALIAS } from "../../../audio-trim/constants";
import { IMAGE_AUDIO_VIDEO_ALIAS } from "../../../image-audio-video/constants";
import { IMAGE_CONCAT_ALIAS } from "../../../image-concat/constants";
import { IMAGE_CROP_ALIAS } from "../../../image-crop/constants";
import { IMAGE_GEN_ALIAS } from "../../../image-generation/constants";
import { UPSCALE_IMAGE_ALIAS } from "../../../image-upscale/constants";
import { MUSIC_GEN_ALIAS } from "../../../music-generation/constants";
import { SOUND_EFFECT_ALIAS } from "../../../sound-effects/constants";
import { TEXT_TO_SPEECH_ALIAS } from "../../../text-to-speech/constants";
import { VIDEO_AUDIO_EXTRACT_ALIAS } from "../../../video-audio-extract/constants";
import { VIDEO_AUDIO_MUX_ALIAS } from "../../../video-audio-mux/constants";
import { VIDEO_CONCAT_ALIAS } from "../../../video-concat/constants";
import { VIDEO_FRAME_ALIAS } from "../../../video-frame/constants";
import { VIDEO_GEN_ALIAS } from "../../../video-generation/constants";
import { VIDEO_TRIM_ALIAS } from "../../../video-trim/constants";
import type { ChatMessage } from "../../db";
import { ChatMessageRole } from "../../enum";
import { isStorageUrl, toPortableStorageUrl } from "../../storage/storage-url";
import {
  normalizeStoredMediaCall,
  readStoredChatMediaResult,
} from "../../storage/tool-media-result";
import type { ThreadMediaItem } from "./definition";
import { ThreadMediaType } from "./enum";

const toolTypes = new Map<string, ThreadMediaItem["type"]>([
  [IMAGE_GEN_ALIAS, ThreadMediaType.IMAGE],
  [UPSCALE_IMAGE_ALIAS, ThreadMediaType.IMAGE],
  [IMAGE_CONCAT_ALIAS, ThreadMediaType.IMAGE],
  [IMAGE_CROP_ALIAS, ThreadMediaType.IMAGE],
  [VIDEO_FRAME_ALIAS, ThreadMediaType.IMAGE],
  [VIDEO_GEN_ALIAS, ThreadMediaType.VIDEO],
  [TEXT_TO_SPEECH_ALIAS, ThreadMediaType.AUDIO],
  [MUSIC_GEN_ALIAS, ThreadMediaType.AUDIO],
  [SOUND_EFFECT_ALIAS, ThreadMediaType.SOUND],
  [AUDIO_CONCAT_ALIAS, ThreadMediaType.AUDIO],
  [AUDIO_TRIM_ALIAS, ThreadMediaType.AUDIO],
  [VIDEO_AUDIO_EXTRACT_ALIAS, ThreadMediaType.AUDIO],
  [VIDEO_CONCAT_ALIAS, ThreadMediaType.VIDEO],
  [VIDEO_TRIM_ALIAS, ThreadMediaType.VIDEO],
  [VIDEO_AUDIO_MUX_ALIAS, ThreadMediaType.VIDEO],
  [IMAGE_AUDIO_VIDEO_ALIAS, ThreadMediaType.VIDEO],
]);

const generationArgs = z.object({
  prompt: z.string().optional(),
  text: z.string().optional(),
});

const generatedTypes = {
  image: ThreadMediaType.IMAGE,
  video: ThreadMediaType.VIDEO,
  audio: ThreadMediaType.AUDIO,
} as const;

export function readThreadMediaItem(
  message: Pick<
    ChatMessage,
    "id" | "role" | "model" | "metadata" | "createdAt"
  >,
): ThreadMediaItem | null {
  const { id: messageId, createdAt, metadata } = message;
  const nativeMedia = metadata?.generatedMedia;
  if (
    message.role === ChatMessageRole.ASSISTANT &&
    nativeMedia?.url &&
    (nativeMedia.status === undefined || nativeMedia.status === "complete") &&
    (isStorageUrl(nativeMedia.url) || /^https?:\/\//iu.test(nativeMedia.url))
  ) {
    return {
      messageId,
      createdAt,
      type: generatedTypes[nativeMedia.type],
      url: toPortableStorageUrl(nativeMedia.url),
      model: nativeMedia.modelId || message.model,
      promptSummary: nativeMedia.prompt
        .trim()
        .replace(/\s+/gu, " ")
        .slice(0, 160),
      credits: nativeMedia.creditCost ?? null,
    };
  }

  const call = metadata?.toolCall;
  if (message.role !== ChatMessageRole.TOOL || !call || call.isPartial) {
    return null;
  }

  const normalized = normalizeStoredMediaCall(call);
  const type = toolTypes.get(normalized.toolName);
  const result = readStoredChatMediaResult(call);
  if (!type || !result?.url) {
    return null;
  }
  const args = generationArgs.safeParse(normalized.args).data;
  return {
    messageId,
    createdAt,
    type,
    url: toPortableStorageUrl(result.url),
    model: result.model,
    promptSummary: (args?.prompt ?? args?.text ?? "")
      .trim()
      .replace(/\s+/gu, " ")
      .slice(0, 160),
    credits: result.creditCost ?? call.creditsUsed ?? null,
  };
}
