/**
 * Longest prompt each video model accepts (see models/limits/prompt-limits.ts).
 *
 * Sources, checked 2026-12-07:
 * - "Venice catalog": `model_spec.constraints.prompt_character_limit` from
 *   GET https://api.venice.ai/api/v1/models?type=video, the model maker's
 *   limit as Venice enforces it. Used for models routed elsewhere too when
 *   Venice lists the same model.
 * - OpenRouter's /videos and AI/ML API's /video/generations set no prompt
 *   cap of their own (a 40,000-character prompt passed AI/ML API request
 *   validation), so the model maker's limit applies.
 * - Kling's API documents `prompt` as at most 2,500 characters; Runway's
 *   `promptText` as at most 1,000.
 * - No published limit: DEFAULT_MEDIA_PROMPT_CHARS, the cap these routes
 *   always ran under.
 */

import {
  DEFAULT_MEDIA_PROMPT_CHARS,
  highestPromptLimit,
  type MediaPromptLimit,
  resolvePromptLimit,
} from "../../models/limits/prompt-limits";
import { VideoGenModelId } from "./models";

const DEFAULT: MediaPromptLimit = { maxChars: DEFAULT_MEDIA_PROMPT_CHARS };
/** Kling API: prompt <= 2,500 characters. */
const KLING: MediaPromptLimit = { maxChars: 2500 };
/** Runway API: promptText <= 1,000 characters. */
const RUNWAY: MediaPromptLimit = { maxChars: 1000 };
/** Venice catalog: grok-imagine video routes, 4,096. */
const GROK_VIDEO: MediaPromptLimit = { maxChars: 4096 };
/** Venice catalog: seedance-2-5 and seedance-2-5-flash, 15,000. */
const SEEDANCE_2_5: MediaPromptLimit = { maxChars: 15000 };

export const VIDEO_PROMPT_LIMITS: Readonly<
  Record<VideoGenModelId, MediaPromptLimit>
> = {
  // Wan 2.6 / 2.7 via ModelsLab: Venice lists them without a limit.
  [VideoGenModelId.WAN_2_7_T2V]: DEFAULT,
  [VideoGenModelId.WAN_2_6_I2V]: DEFAULT,
  [VideoGenModelId.WAN_2_6_I2V_FLASH]: DEFAULT,
  // Venice catalog: wan-3-0 routes, 20,000.
  [VideoGenModelId.WAN_3_0]: { maxChars: 20000 },
  [VideoGenModelId.WAN_3_0_UNCENSORED]: { maxChars: 20000 },
  // Venice catalog: wan-2-2-enhanced-image-to-video lists no limit.
  [VideoGenModelId.WAN_2_2_ENHANCED_UNCENSORED]: DEFAULT,
  [VideoGenModelId.SEEDANCE_1_5_PRO]: DEFAULT,
  // Venice catalog: seedance-2-0 10,000, -fast 3,500, -mini 10,000.
  [VideoGenModelId.SEEDANCE_2]: { maxChars: 10000 },
  [VideoGenModelId.SEEDANCE_2_FAST]: { maxChars: 3500 },
  [VideoGenModelId.SEEDANCE_2_MINI]: { maxChars: 10000 },
  [VideoGenModelId.SEEDANCE_2_5]: SEEDANCE_2_5,
  [VideoGenModelId.SEEDANCE_2_5_FLASH]: SEEDANCE_2_5,
  [VideoGenModelId.SEEDANCE_2_6]: SEEDANCE_2_5,
  [VideoGenModelId.SEEDANCE_2_6_FLASH]: SEEDANCE_2_5,
  // No published limit.
  [VideoGenModelId.MUSE_VIDEO_2]: DEFAULT,
  [VideoGenModelId.SEEDANCE_2_5_UNCENSORED]: SEEDANCE_2_5,
  [VideoGenModelId.SEEDANCE_2_5_FLASH_UNCENSORED]: SEEDANCE_2_5,
  [VideoGenModelId.OMNIHUMAN_1_5]: DEFAULT,
  // Google Veo: no published character limit.
  [VideoGenModelId.VEO_3_1]: DEFAULT,
  [VideoGenModelId.VEO_3_1_FAST]: DEFAULT,
  [VideoGenModelId.VEO_3_1_LITE]: DEFAULT,
  [VideoGenModelId.GEMINI_OMNI_1_2_FLASH]: DEFAULT,
  [VideoGenModelId.KLING_V2_5_TURBO_I2V]: KLING,
  [VideoGenModelId.KLING_V2_5_TURBO_T2V]: KLING,
  [VideoGenModelId.KLING_V2_1_MASTER_T2V]: KLING,
  [VideoGenModelId.KLING_V2_1_MASTER_I2V]: KLING,
  [VideoGenModelId.KLING_3_0_T2V]: KLING,
  [VideoGenModelId.KLING_V3_STD_T2V]: KLING,
  [VideoGenModelId.KLING_VIDEO_O1]: KLING,
  [VideoGenModelId.LTX_2_PRO_T2V]: DEFAULT,
  [VideoGenModelId.LTX_2_3_PRO_I2V]: DEFAULT,
  // MiniMax Hailuo 2.3: the API takes up to 2,000 characters.
  [VideoGenModelId.HAILUO_2_3_T2V]: DEFAULT,
  [VideoGenModelId.HAILUO_2_3_I2V]: DEFAULT,
  [VideoGenModelId.HAILUO_2_3_FAST_I2V]: DEFAULT,
  // Venice catalog: minimax-h3 7,000, minimax-h3-max 10,000.
  [VideoGenModelId.HAILUO_3]: { maxChars: 7000 },
  [VideoGenModelId.HAILUO_3_MAX]: { maxChars: 10000 },
  [VideoGenModelId.SORA_2]: DEFAULT,
  [VideoGenModelId.SORA_2_PRO]: DEFAULT,
  [VideoGenModelId.GEN4_ALEPH]: RUNWAY,
  [VideoGenModelId.RUNWAY_GEN_4_5]: RUNWAY,
  [VideoGenModelId.LIPSYNC_2]: DEFAULT,
  [VideoGenModelId.GROK_T2V]: GROK_VIDEO,
  [VideoGenModelId.GROK_I2V]: GROK_VIDEO,
  [VideoGenModelId.GROK_IMAGINE_VIDEO_1_5]: GROK_VIDEO,
  [VideoGenModelId.GROK_IMAGINE_VIDEO_1_5_LITE]: GROK_VIDEO,
  [VideoGenModelId.HAPPYHORSE_1_1]: DEFAULT,
  [VideoGenModelId.HAPPYHORSE_1_0]: DEFAULT,
  [VideoGenModelId.FLUX_3_VIDEO]: DEFAULT,
  // Venice lists flux-3-1 video routes without a limit.
  [VideoGenModelId.FLUX_3_1_VIDEO]: DEFAULT,
  [VideoGenModelId.FLUX_3_1_VIDEO_FAST]: DEFAULT,
  // Venice catalog: happywan routes, 25,000.
  [VideoGenModelId.HAPPYWAN]: { maxChars: 25000 },
  [VideoGenModelId.HAPPYWAN_PRIME]: { maxChars: 25000 },
};

/** The video endpoint's schema cap: the longest prompt any model takes. */
export const VIDEO_PROMPT_MAX_CHARS = highestPromptLimit(VIDEO_PROMPT_LIMITS);

/** Longest prompt for one video request (endpoint cap before a model is picked). */
export function getVideoPromptLimit(
  modelId: string | null | undefined,
): number {
  return resolvePromptLimit(
    VIDEO_PROMPT_LIMITS,
    modelId,
    VIDEO_PROMPT_MAX_CHARS,
    false,
  );
}
