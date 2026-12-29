/**
 * Longest prompt each music model accepts (see models/limits/prompt-limits.ts).
 *
 * Sources, checked 2026-12-07:
 * - ElevenLabs Music documents `prompt` as at most 4,100 characters.
 * - Lyria 3 Pro Preview runs on Venice "lyria-3-pro": prompt_character_limit
 *   5,000 in https://api.venice.ai/api/v1/models?type=all (2026-12-15). The
 *   2,000 default came from the removed OpenRouter route.
 * - No published limit (MusicGen, ModelsLab music, Sonauto, Lyria): the
 *   DEFAULT_MEDIA_PROMPT_CHARS cap these routes always ran under.
 */

import {
  DEFAULT_MEDIA_PROMPT_CHARS,
  highestPromptLimit,
  type MediaPromptLimit,
  resolvePromptLimit,
} from "../../models/limits/prompt-limits";
import { MusicGenModelId } from "./models";

const DEFAULT: MediaPromptLimit = { maxChars: DEFAULT_MEDIA_PROMPT_CHARS };

export const MUSIC_PROMPT_LIMITS: Readonly<
  Record<MusicGenModelId, MediaPromptLimit>
> = {
  [MusicGenModelId.MUSICGEN_STEREO]: DEFAULT,
  [MusicGenModelId.MUSIC_GEN]: DEFAULT,
  [MusicGenModelId.ELEVENLABS_MUSIC]: { maxChars: 4100 },
  [MusicGenModelId.CASSETTE_MUSIC]: DEFAULT,
  [MusicGenModelId.SONAUTO_SONG]: DEFAULT,
  [MusicGenModelId.LYRIA_3]: DEFAULT,
  [MusicGenModelId.LYRIA_3_PRO_PREVIEW]: { maxChars: 5000 },
  [MusicGenModelId.LYRIA_3_CLIP_PREVIEW]: DEFAULT,
};

/** The music endpoint's schema cap: the longest prompt any model takes. */
export const MUSIC_PROMPT_MAX_CHARS = highestPromptLimit(MUSIC_PROMPT_LIMITS);

/** Longest prompt for one music request (endpoint cap before a model is picked). */
export function getMusicPromptLimit(
  modelId: string | null | undefined,
): number {
  return resolvePromptLimit(
    MUSIC_PROMPT_LIMITS,
    modelId,
    MUSIC_PROMPT_MAX_CHARS,
    false,
  );
}
