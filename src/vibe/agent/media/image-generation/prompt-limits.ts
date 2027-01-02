/**
 * Longest prompt each image model accepts (see models/limits/prompt-limits.ts).
 *
 * Sources, checked 2026-12-07:
 * - "Venice catalog": `model_spec.constraints.promptCharacterLimit` from
 *   GET https://api.venice.ai/api/v1/models?type=image|inpaint, the model
 *   maker's limit as Venice enforces it. Used for models routed elsewhere
 *   too when Venice lists the same model.
 * - Venice creates: our provider sends up to 1,500 characters through the
 *   OpenAI-compatible endpoint and longer prompts through /image/generate,
 *   which takes 7,500 at most. The lower of that and the catalog limit
 *   applies. Edits go to /image/edit, which enforces the catalog limit.
 * - OpenRouter's /images and AI/ML API's /images/generations set no prompt
 *   cap of their own (a 40,000-character prompt passed request validation),
 *   so the model maker's limit applies.
 * - Runway's API documents `promptText` as at most 1,000 characters.
 * - No published limit: DEFAULT_MEDIA_PROMPT_CHARS, the cap these routes
 *   always ran under.
 */

import {
  DEFAULT_MEDIA_PROMPT_CHARS,
  highestPromptLimit,
  type MediaPromptLimit,
  promptLimitInWords,
  resolvePromptLimit,
} from "../../models/limits/prompt-limits";
import {
  getImageGenRoutes,
  ImageGenModelId,
  isTextOnlyImageModel,
} from "./models";
import { VENICE_NATIVE_PROMPT_LIMIT } from "./venice-limits";

const DEFAULT: MediaPromptLimit = { maxChars: DEFAULT_MEDIA_PROMPT_CHARS };
/** Runway API: promptText <= 1,000 characters. */
const RUNWAY: MediaPromptLimit = { maxChars: 1000 };
/** Venice catalog: flux-2-pro / flux-2-max (and their edit routes). */
const FLUX_2: MediaPromptLimit = { maxChars: 3000 };
/** Venice catalog: seedream-v4 / v5-5 / v5-pro and their edits. */
const SEEDREAM: MediaPromptLimit = { maxChars: 10000 };
/** Venice catalog: flux-3-image / flux-3-1-image and their edits. */
const FLUX_3: MediaPromptLimit = { maxChars: 32000 };
/** Venice catalog: gemini nano-banana family (Gemini image models). */
const GEMINI_IMAGE: MediaPromptLimit = { maxChars: 32768 };
/** OpenAI image API: prompts up to 32,000 characters for GPT image models. */
const GPT_IMAGE_CHAT: MediaPromptLimit = { maxChars: 32000 };

export const IMAGE_PROMPT_LIMITS: Readonly<
  Record<ImageGenModelId, MediaPromptLimit>
> = {
  // ModelsLab FLUX 1.1: BFL publishes no prompt limit.
  [ImageGenModelId.FLUX_PRO]: DEFAULT,
  [ImageGenModelId.FLUX_PRO_1_1_ULTRA]: DEFAULT,
  [ImageGenModelId.FLUX_2_MAX]: FLUX_2,
  [ImageGenModelId.FLUX_2_PRO]: FLUX_2,
  [ImageGenModelId.FLUX_2_FLEX]: FLUX_2,
  [ImageGenModelId.FLUX_2_KLEIN_4B]: FLUX_2,
  // Sourceful Riverflow (retired from OpenRouter): no published limit.
  [ImageGenModelId.RIVERFLOW_V2_PRO]: DEFAULT,
  [ImageGenModelId.RIVERFLOW_V2_FAST]: DEFAULT,
  [ImageGenModelId.RIVERFLOW_V2_MAX_PREVIEW]: DEFAULT,
  [ImageGenModelId.RIVERFLOW_V2_STANDARD_PREVIEW]: DEFAULT,
  [ImageGenModelId.RIVERFLOW_V2_FAST_PREVIEW]: DEFAULT,
  [ImageGenModelId.SEEDREAM_4_5]: SEEDREAM,
  [ImageGenModelId.SEEDREAM_5_5]: SEEDREAM,
  // AI/ML API sets no cap of its own; Seedream 5.5 takes 10,000.
  [ImageGenModelId.SEEDREAM_5_5_UNCENSORED]: SEEDREAM,
  // Venice catalog: nano-banana-3 32,768 (routed via AI/ML API).
  [ImageGenModelId.NANO_BANANA_3]: GEMINI_IMAGE,
  // Venice catalog: muse-image-2 / muse-image-2-edit (10,000 chars).
  [ImageGenModelId.MUSE_IMAGE_2]: {
    maxChars: VENICE_NATIVE_PROMPT_LIMIT,
    maxEditChars: 10000,
  },
  // Runway Gen-4 Image via ModelsLab.
  [ImageGenModelId.GEN4_T2I_TURBO]: RUNWAY,
  [ImageGenModelId.GEN4_IMAGE]: RUNWAY,
  // Venice catalog: wan-2-7-text-to-image.
  [ImageGenModelId.WAN_2_7_T2I]: { maxChars: 3000 },
  // Venice catalog: grok-imagine-image / grok-imagine-image-2-0.
  [ImageGenModelId.GROK_T2I]: { maxChars: 7500 },
  [ImageGenModelId.GROK_IMAGINE_IMAGE_2]: { maxChars: 7500 },
  // Venice catalog: z-image-turbo (Base shares its text encoder).
  [ImageGenModelId.Z_IMAGE_BASE]: { maxChars: 7500 },
  [ImageGenModelId.Z_IMAGE_TURBO]: { maxChars: 7500 },
  // Google Imagen 4 (retired here): no published character limit.
  [ImageGenModelId.IMAGEN_4_ULTRA]: DEFAULT,
  [ImageGenModelId.IMAGEN_4]: DEFAULT,
  [ImageGenModelId.IMAGEN_4_FAST]: DEFAULT,
  // Venice catalog: qwen-image.
  [ImageGenModelId.QWEN_T2I]: { maxChars: 2048 },
  [ImageGenModelId.REALTIME_T2I]: DEFAULT,
  // Venice catalog: qwen-image-3 / qwen-image-3-pro.
  [ImageGenModelId.QWEN_IMAGE_3]: { maxChars: 10000 },
  [ImageGenModelId.QWEN_IMAGE_3_PRO]: { maxChars: 10000 },
  // Venice catalog: qwen-image-3-5 / qwen-image-3-5-edit (10,000 chars).
  [ImageGenModelId.QWEN_IMAGE_3_5]: {
    maxChars: VENICE_NATIVE_PROMPT_LIMIT,
    maxEditChars: 10000,
  },
  [ImageGenModelId.FLUX_3_IMAGE]: FLUX_3,
  [ImageGenModelId.FLUX_3_1_IMAGE]: FLUX_3,
  // Not in Venice's catalog: kept below its 32,000-character siblings.
  [ImageGenModelId.FLUX_3_KLEIN]: { maxChars: 10000 },
  // Venice catalog: gpt-image-2-6-flare / sunburst.
  [ImageGenModelId.GPT_IMAGE_2_6_FLARE]: { maxChars: 10000 },
  [ImageGenModelId.GPT_IMAGE_2_6_SUNBURST]: { maxChars: 10000 },
  // Venice catalog: recraft-v4 / recraft-v4-pro.
  [ImageGenModelId.RECRAFT_V4_1]: { maxChars: 10000 },
  [ImageGenModelId.RECRAFT_V4_1_PRO]: { maxChars: 10000 },
  [ImageGenModelId.RECRAFT_V4_1_FLASH]: { maxChars: 10000 },
  // Venice catalog: 32,000. We have no edit route for them: an edit limit here
  // told chat models that they can edit.
  [ImageGenModelId.MAI_IMAGE_2_7]: { maxChars: VENICE_NATIVE_PROMPT_LIMIT },
  [ImageGenModelId.MAI_IMAGE_2_7_FLASH]: {
    maxChars: VENICE_NATIVE_PROMPT_LIMIT,
  },
  // Venice catalog: lustify-v8.
  [ImageGenModelId.LUSTIFY_V8]: { maxChars: 1500 },
  // Venice catalog: chroma.
  [ImageGenModelId.CHROMA]: { maxChars: 7500 },
  // Venice catalog (inpaint): qwen-edit-uncensored / firered-image-edit.
  [ImageGenModelId.QWEN_EDIT]: { maxChars: 1500 },
  [ImageGenModelId.FIRERED_IMAGE_EDIT]: { maxChars: 1500 },
  // Chat models with image output: the prompt is a chat message.
  [ImageGenModelId.GEMINI_3_1_FLASH_IMAGE_PREVIEW]: GEMINI_IMAGE,
  [ImageGenModelId.GEMINI_3_PRO_IMAGE_PREVIEW]: GEMINI_IMAGE,
  [ImageGenModelId.GEMINI_NANO_BANANA_2_1]: GEMINI_IMAGE,
  [ImageGenModelId.GPT_5_IMAGE_MINI]: GPT_IMAGE_CHAT,
  [ImageGenModelId.GPT_5_IMAGE]: GPT_IMAGE_CHAT,
  [ImageGenModelId.GPT_5_4_IMAGE_2]: GPT_IMAGE_CHAT,
};

/** The image endpoint's schema cap: the longest prompt any model takes. */
export const IMAGE_PROMPT_MAX_CHARS = highestPromptLimit(IMAGE_PROMPT_LIMITS);

/**
 * Longest prompt for one image request. Without a model (not picked yet) the
 * endpoint cap applies.
 */
export function getImagePromptLimit(
  modelId: string | null | undefined,
  hasReference: boolean,
): number {
  return resolvePromptLimit(
    IMAGE_PROMPT_LIMITS,
    modelId,
    IMAGE_PROMPT_MAX_CHARS,
    hasReference,
  );
}

const SHORT_IMAGE_PROMPT_LIMIT_THRESHOLD = 2048;

/**
 * The models whose limit a usual prompt can exceed. Each says whether it can
 * edit: models picked flux-pro and lustify-v8 from this list for an edit
 * (prod PrQTqw83, 2027-01-02).
 */
export function formatShortImagePromptLimits(
  unavailableModelIds: ReadonlySet<string>,
  labels = {
    textOnly: (model: string): string => `${model} (text only)`,
    editModel: (model: string, limit: number): string =>
      `${model} (${limit} when editing)`,
    group: (limit: number, models: string): string =>
      `${promptLimitInWords(limit)}: ${models}`,
    summary: (groups: string): string =>
      `Image models that take short prompts only (${groups}). "Text only" cannot edit a picture: never send it inputMediaUrl.`,
  },
): string | null {
  const buckets = new Map<number, string[]>();
  for (const modelId of Object.values(ImageGenModelId)) {
    if (
      unavailableModelIds.has(modelId) ||
      getImageGenRoutes(modelId).length === 0
    ) {
      continue;
    }
    const entry = IMAGE_PROMPT_LIMITS[modelId];
    if (entry.maxChars > SHORT_IMAGE_PROMPT_LIMIT_THRESHOLD) {
      continue;
    }
    const label =
      entry.maxEditChars !== undefined && entry.maxEditChars !== entry.maxChars
        ? labels.editModel(modelId, entry.maxEditChars)
        : isTextOnlyImageModel(modelId)
          ? labels.textOnly(modelId)
          : modelId;
    const list = buckets.get(entry.maxChars);
    if (list) {
      list.push(label);
    } else {
      buckets.set(entry.maxChars, [label]);
    }
  }
  if (buckets.size === 0) {
    return null;
  }
  const parts = [...buckets.entries()]
    .toSorted(([a], [b]) => a - b)
    .map(([limit, models]) =>
      labels.group(limit, models.toSorted().join(", ")),
    );
  return labels.summary(parts.join("; "));
}
