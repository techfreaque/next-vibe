import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";

import { DEFAULT_CHAT_MODEL_ID } from "../../../ai-stream/constants";
import { ChatModelId } from "../../../ai-stream/models";
import {
  CHAT_SETTINGS_GET_ALIAS,
  CHAT_SETTINGS_UPDATE_ALIAS,
} from "../../../chat/settings/constants";
import type { Skill } from "../../config";
import { SKILL_CREATOR_ID, SKILLS_LIST_ALIAS } from "../../constants";
import { tool } from "../../constants";
import {
  SKILL_CREATE_ALIAS,
  SKILL_DELETE_ALIAS,
  SKILL_GET_ALIAS,
  SKILL_UPDATE_ALIAS,
} from "../../constants";
import {
  ModelSelectionType,
  ModelSortDirection,
  ModelSortField,
  SkillCategory,
  SkillOwnershipType,
} from "../../enum";
import {
  FAVORITE_CREATE_ALIAS,
  FAVORITE_DELETE_ALIAS,
  FAVORITE_GET_ALIAS,
  FAVORITE_UPDATE_ALIAS,
  FAVORITES_LIST_ALIAS,
  FAVORITES_REORDER_ALIAS,
} from "../../favorites/constants";
import {
  AUDIO_VISION,
  IMAGE_GEN,
  MUSIC_GEN,
  STT,
  VIDEO_GEN,
  VOICE,
} from "../_shared/media-presets";

export const skillCreatorSkill: Skill = {
  id: SKILL_CREATOR_ID,
  name: "skills.skillCreator.name" as const,
  tagline: "skills.skillCreator.tagline" as const,
  description: "skills.skillCreator.description" as const,
  icon: "wand",
  category: SkillCategory.CREATIVE,
  ownershipType: SkillOwnershipType.SYSTEM,
  availableTools: [
    // Core create flow - always used
    tool(SKILLS_LIST_ALIAS),
    tool(SKILL_CREATE_ALIAS),
    tool(FAVORITES_LIST_ALIAS),
    tool(FAVORITE_CREATE_ALIAS),
    // Edit/review flow - discovered via tool-help when needed
    tool(SKILL_GET_ALIAS),
    tool(SKILL_UPDATE_ALIAS),
    tool(SKILL_DELETE_ALIAS, true),
    tool(FAVORITE_GET_ALIAS),
    tool(FAVORITE_UPDATE_ALIAS),
    tool(FAVORITE_DELETE_ALIAS, true),
    tool(FAVORITES_REORDER_ALIAS),
    // Settings - discovered via tool-help when needed
    tool(CHAT_SETTINGS_GET_ALIAS),
    tool(CHAT_SETTINGS_UPDATE_ALIAS),
    // Schema discovery - always pinned
    tool(TOOL_HELP_ALIAS),
  ],
  // pinnedTools: only tool-help + execute-tool
  // All create/list/edit tools are discovered via tool-help to keep context minimal
  pinnedTools: [tool(TOOL_HELP_ALIAS), tool(EXECUTE_TOOL_ALIAS)],
  suggestedPrompts: [
    "skills.skillCreator.suggestedPrompts.0" as const,
    "skills.skillCreator.suggestedPrompts.1" as const,
    "skills.skillCreator.suggestedPrompts.2" as const,
    "skills.skillCreator.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "cheap-smart",
      variantName: "skills.skillCreator.variants.cheapAndSmart" as const,
      description:
        "skills.skillCreator.variantInfo.cheapAndSmart.description" as const,
      strength:
        "skills.skillCreator.variantInfo.cheapAndSmart.strength" as const,
      weakness:
        "skills.skillCreator.variantInfo.cheapAndSmart.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: DEFAULT_CHAT_MODEL_ID,
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
        sortBy2: ModelSortField.PRICE,
        sortDirection2: ModelSortDirection.ASC,
      },
      isDefault: true,
      imageGenModelSelection: IMAGE_GEN.mainstreamSmart,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.smart,
      voiceModelSelection: VOICE.femaleFriendly,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "brilliant",
      variantName: "skills.skillCreator.variants.brilliant" as const,
      description:
        "skills.skillCreator.variantInfo.brilliant.description" as const,
      strength: "skills.skillCreator.variantInfo.brilliant.strength" as const,
      weakness: "skills.skillCreator.variantInfo.brilliant.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.CLAUDE_SONNET_5_6,
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
        sortBy2: ModelSortField.PRICE,
        sortDirection2: ModelSortDirection.ASC,
      },
      imageGenModelSelection: IMAGE_GEN.mainstreamSmart,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.smart,
      voiceModelSelection: VOICE.femaleFriendly,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
  ],
};
