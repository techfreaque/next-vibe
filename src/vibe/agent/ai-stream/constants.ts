import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import type { AgentEnvAvailability } from "../availability/env-availability";
import { registerSystemPick } from "../models/access/system-picks";
import {
  ModelSelectionType,
  ModelSortDirection,
  ModelSortField,
} from "../skills/enum";
import type { ChatManualModelSelection } from "./models";
import { chatModelDefinitions, ChatModelId } from "./models";
import type {
  AudioVisionModelSelection,
  ImageVisionModelOption,
  ImageVisionModelSelection,
  VideoVisionModelSelection,
} from "./vision-models";
import {
  AudioVisionModelId,
  filterImageVisionModels,
  ImageVisionModelId,
  VideoVisionModelId,
} from "./vision-models";

/**
 * The default chat model used across skills, fallbacks, and test fixtures.
 * Change this one constant to switch the platform default everywhere.
 */
export const DEFAULT_CHAT_MODEL_ID = ChatModelId.DEEPSEEK_V4_1_FLASH_1214;

/**
 * What a chat runs on when nobody chose a model: the platform default above,
 * or the one the installation set.
 * MANUAL preferred model with 2-level sort fallback.
 * Use resolveModelSelectionForEnv(selection, env) before getBestModel() to env-filter.
 */
export const DEFAULT_CHAT_MODEL_SELECTION: ChatManualModelSelection = {
  selectionType: ModelSelectionType.MANUAL,
  manualModelId: DEFAULT_CHAT_MODEL_ID,
  sortBy: ModelSortField.INTELLIGENCE,
  sortDirection: ModelSortDirection.DESC,
  sortBy2: ModelSortField.PRICE,
  sortDirection2: ModelSortDirection.ASC,
};

registerSystemPick({
  kind: "chat",
  selection: DEFAULT_CHAT_MODEL_SELECTION,
  catalog: chatModelDefinitions,
  source: "default",
});

/**
 * Preferred system image bridge for uncensored conversations.
 */
export const DEFAULT_IMAGE_VISION_MODEL_SELECTION = {
  selectionType: ModelSelectionType.MANUAL,
  manualModelId: ImageVisionModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
  sortBy: ModelSortField.INTELLIGENCE,
  sortDirection: ModelSortDirection.DESC,
  sortBy2: ModelSortField.PRICE,
  sortDirection2: ModelSortDirection.ASC,
} satisfies ImageVisionModelSelection;

/**
 * Default video vision model selection - for bridging video attachments to text.
 */
export const DEFAULT_VIDEO_VISION_MODEL_SELECTION = {
  selectionType: ModelSelectionType.MANUAL,
  // Must be routable on prod (default-skill-vision-picks.test.ts). Gemini
  // 3.5 Flash Lite has no video route on NanoGPT and OpenRouter answers its
  // Google requests with 403 (provider ToS). GLM 5.3 Flash's OpenRouter
  // endpoint takes no video (prod 12-19: every default bridge already ran on
  // Qwen 3.8 Flash via the servable-default order).
  manualModelId: VideoVisionModelId.QWEN_3_8_FLASH,
  sortBy: ModelSortField.INTELLIGENCE,
  sortDirection: ModelSortDirection.DESC,
  sortBy2: ModelSortField.PRICE,
  sortDirection2: ModelSortDirection.ASC,
} satisfies VideoVisionModelSelection;

/**
 * Default audio vision model selection - for bridging audio/music attachments to text.
 */
export const DEFAULT_AUDIO_VISION_MODEL_SELECTION = {
  selectionType: ModelSelectionType.MANUAL,
  // Gemini 3.5 Flash Lite has no audio route on NanoGPT and OpenRouter answers
  // its audio requests with 403 (provider ToS), so every audio bridge failed
  // once before falling back. MiMo v2.6 Flash takes audio on our routes.
  manualModelId: AudioVisionModelId.MIMO_V2_6_FLASH,
  sortBy: ModelSortField.INTELLIGENCE,
  sortDirection: ModelSortDirection.DESC,
  sortBy2: ModelSortField.PRICE,
  sortDirection2: ModelSortDirection.ASC,
} satisfies AudioVisionModelSelection;

/**
 * The system's own vision model when the default selection is not servable
 * on this instance, in order. Only used when nobody picked a model: a picked
 * model that fails or refuses is never replaced by one of these (Max
 * 2026-12-18; same-model provider failover only, vision-fallback.ts). Image
 * prefers uncensored models, then a mainstream one.
 */
const IMAGE_VISION_SERVABLE_DEFAULT_IDS: readonly ImageVisionModelId[] = [
  DEFAULT_IMAGE_VISION_MODEL_SELECTION.manualModelId,
  ImageVisionModelId.VENICE_DEEPSEEK_V4_1_FLASH_UNCENSORED,
  ImageVisionModelId.GLM_5_3_FLASH_UNCENSORED,
  ImageVisionModelId.GEMMA_4_UNCENSORED,
  ImageVisionModelId.GEMINI_3_5_FLASH_LITE,
];

/** Choose a system bridge only when the caller has no usable selection. */
export function getDefaultImageVisionModel(
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
  acceptRoute?: (model: ImageVisionModelOption) => boolean,
): ImageVisionModelOption | null {
  for (const manualModelId of IMAGE_VISION_SERVABLE_DEFAULT_IDS) {
    const routes = filterImageVisionModels(
      { selectionType: ModelSelectionType.MANUAL, manualModelId },
      user,
      availability,
    );
    const route = acceptRoute ? routes.find(acceptRoute) : routes[0];
    if (route) {
      return route;
    }
  }
  return null;
}

// OpenRouter answers Gemini video requests with 403 (provider ToS) for our
// account (3.5 Flash Lite and 3.8 Flash), so keep this list on working
// multimodal routes.
export const VIDEO_VISION_SERVABLE_DEFAULT_IDS: readonly VideoVisionModelId[] =
  [
    VideoVisionModelId.QWEN_3_8_FLASH,
    VideoVisionModelId.GLM_5_3_FLASH,
    VideoVisionModelId.MIMO_V2_6_FLASH,
  ];
