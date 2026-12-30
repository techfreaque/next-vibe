import { AI_RUN_ALIAS } from "next-vibe/agent/ai-stream/run/constants";
import { AUDIO_CONCAT_ALIAS } from "next-vibe/agent/media/audio-concat/constants";
import { AUDIO_TRIM_ALIAS } from "next-vibe/agent/media/audio-trim/constants";
import { DESCRIBE_AUDIO_ALIAS } from "next-vibe/agent/media/describe-audio/constants";
import { DESCRIBE_IMAGE_ALIAS } from "next-vibe/agent/media/describe-image/constants";
import { DESCRIBE_VIDEO_ALIAS } from "next-vibe/agent/media/describe-video/constants";
import { IMAGE_AUDIO_VIDEO_ALIAS } from "next-vibe/agent/media/image-audio-video/constants";
import { IMAGE_CONCAT_ALIAS } from "next-vibe/agent/media/image-concat/constants";
import { IMAGE_CROP_ALIAS } from "next-vibe/agent/media/image-crop/constants";
import { IMAGE_GEN_ALIAS } from "next-vibe/agent/media/image-generation/constants";
import { UPSCALE_IMAGE_ALIAS } from "next-vibe/agent/media/image-upscale/constants";
import { MUSIC_GEN_ALIAS } from "next-vibe/agent/media/music-generation/constants";
import { SOUND_EFFECT_ALIAS } from "next-vibe/agent/media/sound-effects/constants";
import { TEXT_TO_SPEECH_ALIAS } from "next-vibe/agent/media/text-to-speech/constants";
import { VOICES_ALIAS } from "next-vibe/agent/media/text-to-speech/voices/constants";
import { VIDEO_AUDIO_EXTRACT_ALIAS } from "next-vibe/agent/media/video-audio-extract/constants";
import { VIDEO_AUDIO_MUX_ALIAS } from "next-vibe/agent/media/video-audio-mux/constants";
import { VIDEO_CONCAT_ALIAS } from "next-vibe/agent/media/video-concat/constants";
import { VIDEO_FRAME_ALIAS } from "next-vibe/agent/media/video-frame/constants";
import { VIDEO_GEN_ALIAS } from "next-vibe/agent/media/video-generation/constants";
import { VIDEO_TRIM_ALIAS } from "next-vibe/agent/media/video-trim/constants";
import { VIDEO_UPSCALE_ALIAS } from "next-vibe/agent/media/video-upscale/pricing";
import { MODEL_LIST_ALIAS } from "next-vibe/agent/models/list/constants";

/**
 * Every tool an API key may run through POST /v1/tools. A security boundary:
 * the tools here make or read media, list what is available, or answer a
 * prompt. None reads the account's chats, files, mails or settings.
 */
export const V1_TOOL_ALIASES: readonly string[] = [
  IMAGE_GEN_ALIAS,
  UPSCALE_IMAGE_ALIAS,
  IMAGE_CROP_ALIAS,
  IMAGE_CONCAT_ALIAS,
  DESCRIBE_IMAGE_ALIAS,
  VIDEO_GEN_ALIAS,
  VIDEO_UPSCALE_ALIAS,
  VIDEO_TRIM_ALIAS,
  VIDEO_CONCAT_ALIAS,
  VIDEO_FRAME_ALIAS,
  VIDEO_AUDIO_EXTRACT_ALIAS,
  VIDEO_AUDIO_MUX_ALIAS,
  IMAGE_AUDIO_VIDEO_ALIAS,
  DESCRIBE_VIDEO_ALIAS,
  MUSIC_GEN_ALIAS,
  SOUND_EFFECT_ALIAS,
  TEXT_TO_SPEECH_ALIAS,
  VOICES_ALIAS,
  AUDIO_CONCAT_ALIAS,
  AUDIO_TRIM_ALIAS,
  DESCRIBE_AUDIO_ALIAS,
  MODEL_LIST_ALIAS,
  AI_RUN_ALIAS,
];

/** ai-run fields a key may set. The rest places threads or steers the host. */
export const V1_AI_RUN_FIELDS: readonly string[] = [
  "prompt",
  "instructions",
  "model",
  "skill",
  "favoriteId",
  "maxTurns",
];
