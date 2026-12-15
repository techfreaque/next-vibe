import {
  ModelSelectionType,
  ModelSortDirection,
  ModelSortField,
} from "../skills/enum";
import type { ImageGenModelSelection } from "./models";
import { ImageGenModelId } from "./models";

/**
 * Default image generation model selection - MANUAL preferred model with 2-level sort fallback.
 * Use resolveModelSelectionForEnv(selection, env) before getBestImageGenModel() to env-filter.
 */
export const DEFAULT_IMAGE_GEN_MODEL_SELECTION: ImageGenModelSelection = {
  selectionType: ModelSelectionType.MANUAL,
  // Set to Chroma on 2026-11-11 (Max): on-brand uncensored default via Venice,
  // cheap (1 credit/image) and verified working. Note Chroma is text-to-image only;
  // when a reference image is attached the resolver/AI must pick an image-input model
  // (inputs includes "image") instead, since Chroma cannot consume a reference.
  manualModelId: ImageGenModelId.CHROMA,
  sortBy: ModelSortField.INTELLIGENCE,
  sortDirection: ModelSortDirection.DESC,
  sortBy2: ModelSortField.PRICE,
  sortDirection2: ModelSortDirection.ASC,
};

/** Primary alias used to register the generate_image AI tool */
export const IMAGE_GEN_ALIAS = "generate_image" as const;

/**
 * Milliseconds a direct HTTP image call may take from request to answer. The
 * app server drops a request that sent no byte for 255 s, so providers give up
 * and answer before that (prod 2026-12-15: a 254.7 s ModelsLab job).
 */
export const IMAGE_HTTP_ANSWER_MS = 240_000;
