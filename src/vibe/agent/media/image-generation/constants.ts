import { registerSystemPick } from "../../models/access/system-picks";
import {
  ModelSelectionType,
  ModelSortDirection,
  ModelSortField,
} from "../../skills/enum";
import type { ImageGenManualModelSelection } from "./models";
import { imageGenModelDefinitions, ImageGenModelId } from "./models";

/**
 * Default image generation model selection - MANUAL preferred model with 2-level sort fallback.
 * Use resolveModelSelectionForEnv(selection, env) before getBestImageGenModel() to env-filter.
 */
export const DEFAULT_IMAGE_GEN_MODEL_SELECTION: ImageGenManualModelSelection = {
  selectionType: ModelSelectionType.MANUAL,
  // Set to Chroma on 2026-11-11 (Max): on-brand uncensored default via Venice,
  // cheap (1 credit/image) and verified working. Note Chroma is text-to-image only;
  // for an edit the person chooses a model that can use the image.
  manualModelId: ImageGenModelId.CHROMA,
  sortBy: ModelSortField.INTELLIGENCE,
  sortDirection: ModelSortDirection.DESC,
  sortBy2: ModelSortField.PRICE,
  sortDirection2: ModelSortDirection.ASC,
};

registerSystemPick({
  kind: "image",
  selection: DEFAULT_IMAGE_GEN_MODEL_SELECTION,
  catalog: imageGenModelDefinitions,
  source: "default",
});

/** Primary alias used to register the generate_image AI tool */
export const IMAGE_GEN_ALIAS = "generate_image" as const;

/** Apply when a requested edit would need a different image model. */
export const IMAGE_EDIT_MODEL_CHOICE_GUIDANCE = `Show compatible image models and their prices. Ask the person to pick one before calling ${IMAGE_GEN_ALIAS} with that model's id. Until they choose, reply in chat. Calling the tool with the text-only model cannot edit the image or list compatible models.`;

/** Instructions for the model's native and catalog tool calls. */
export const IMAGE_TOOL_ARGUMENT_GUIDANCE = `Put the subject, visual style, and any lettering in prompt. Omit title. Leave inputMediaUrl out for a new image. Set it only when the user asks to use an existing image: a name from "Files in this chat", "latest" for the newest image, or a link the user wrote. If there is no such image, ask for it before calling the tool. A reference image requires a model that accepts image input. When the selected model accepts text only, use models with modelType=image and inputType=image to find compatible options and follow this guidance. ${IMAGE_EDIT_MODEL_CHOICE_GUIDANCE}`;
