import { IMAGE_GEN_ALIAS } from "../image-generation/constants";
import { UPSCALE_IMAGE_ALIAS } from "../image-upscale/constants";
import { MUSIC_GEN_ALIAS } from "../music-generation/constants";
import { SOUND_EFFECT_ALIAS } from "../sound-effects/constants";
import { VIDEO_GEN_ALIAS } from "../video-generation/constants";
import { VIDEO_UPSCALE_ALIAS } from "../video-upscale/pricing";

/** Tools whose result is the file a provider makes for money. */
export const MEDIA_TOOL_NAMES: ReadonlySet<string> = new Set([
  IMAGE_GEN_ALIAS,
  VIDEO_GEN_ALIAS,
  MUSIC_GEN_ALIAS,
  SOUND_EFFECT_ALIAS,
  UPSCALE_IMAGE_ALIAS,
  VIDEO_UPSCALE_ALIAS,
]);
