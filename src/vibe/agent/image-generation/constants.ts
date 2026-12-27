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

/** Instructions for the model's native and catalog tool calls. */
export const IMAGE_TOOL_ARGUMENT_GUIDANCE =
  "Put the subject, visual style, and any lettering in prompt. Omit title. Leave inputMediaUrl out for a new image. Set it only when the user asks to use an existing image: a name from \"Files in this chat\", \"latest\" for the newest image, or a link the user wrote. If there is no such image, ask for it before calling the tool.";
