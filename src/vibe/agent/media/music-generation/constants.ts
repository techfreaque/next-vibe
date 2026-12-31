/**
 * Music Generation Constants
 */

import { registerSystemPick } from "../../models/access/system-picks";
import {
  ModelSelectionType,
  ModelSortDirection,
  ModelSortField,
} from "../../skills/enum";
import type { MusicGenManualModelSelection } from "./models";
import { musicGenModelDefinitions, MusicGenModelId } from "./models";

/** Primary alias used to register the generate_music AI tool */
export const MUSIC_GEN_ALIAS = "generate_music" as const;

/** Tool name used in synthetic tool-call/result messages for natively-generated audio */
export const AUDIO_GEN_TOOL_NAME = "audio_gen" as const;

export const DEFAULT_MUSIC_GEN_MODEL_SELECTION: MusicGenManualModelSelection = {
  selectionType: ModelSelectionType.MANUAL,
  manualModelId: MusicGenModelId.LYRIA_3,
  sortBy: ModelSortField.INTELLIGENCE,
  sortDirection: ModelSortDirection.DESC,
  sortBy2: ModelSortField.PRICE,
  sortDirection2: ModelSortDirection.ASC,
};

registerSystemPick({
  kind: "music",
  selection: DEFAULT_MUSIC_GEN_MODEL_SELECTION,
  catalog: musicGenModelDefinitions,
  source: "default",
});
