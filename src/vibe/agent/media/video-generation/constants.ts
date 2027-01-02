/**
 * Video Generation Constants
 */

import { registerSystemPick } from "../../models/access/system-picks";
import {
  ModelSelectionType,
  ModelSortDirection,
  ModelSortField,
} from "../../skills/enum";
import type { VideoGenManualModelSelection } from "./models";
import { videoGenModelDefinitions, VideoGenModelId } from "./models";

/** Primary alias used to register the generate_video AI tool */
export const VIDEO_GEN_ALIAS = "generate_video" as const;

/** Tool name used in synthetic tool-call/result messages for natively-generated video */
export const VIDEO_GEN_TOOL_NAME = "video_gen" as const;

export { DEFAULT_VIDEO_DURATION_SECONDS } from "./models";

/** The longest clip a call may name; a route gives its nearest length. */
export const VIDEO_DURATION_MAX_SECONDS = 120;

export const DEFAULT_VIDEO_GEN_MODEL_SELECTION: VideoGenManualModelSelection = {
  selectionType: ModelSelectionType.MANUAL,
  manualModelId: VideoGenModelId.WAN_3_0_UNCENSORED,
  sortBy: ModelSortField.INTELLIGENCE,
  sortDirection: ModelSortDirection.DESC,
  sortBy2: ModelSortField.PRICE,
  sortDirection2: ModelSortDirection.ASC,
};

registerSystemPick({
  kind: "video",
  selection: DEFAULT_VIDEO_GEN_MODEL_SELECTION,
  catalog: videoGenModelDefinitions,
  source: "default",
});
