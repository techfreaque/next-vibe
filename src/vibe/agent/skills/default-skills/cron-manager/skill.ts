import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import {
  CRON_DELETE_ALIAS,
  CRON_GET_ALIAS,
  CRON_UPDATE_ALIAS,
} from "next-vibe/tasks/cron/[id]/constants";
import { CRON_HISTORY_ALIAS } from "next-vibe/tasks/cron/history/constants";
import { CRON_STATS_ALIAS } from "next-vibe/tasks/cron/stats/constants";
import {
  CRON_CREATE_ALIAS,
  CRON_LIST_ALIAS,
} from "next-vibe/tasks/cron/tasks/constants";
import { PULSE_EXECUTE_ALIAS } from "next-vibe/tasks/pulse/execute/constants";
import { PULSE_STATUS_ALIAS } from "next-vibe/tasks/pulse/status/constants";

import { ChatModelId } from "../../../ai-stream/models";
import type { Skill } from "../../config";
import { tool } from "../../constants";
import {
  ContentLevel,
  IntelligenceLevel,
  ModelSelectionType,
  ModelSortDirection,
  ModelSortField,
  SkillCategory,
  SkillOwnershipType,
} from "../../enum";
import {
  AUDIO_VISION,
  IMAGE_GEN,
  MUSIC_GEN,
  STT,
  VIDEO_GEN,
  VOICE,
} from "../_shared/media-presets";

export const cronManagerSkill: Skill = {
  id: "cron-manager",
  name: "skills.cronManager.name" as const,
  tagline: "skills.cronManager.tagline" as const,
  description: "skills.cronManager.description" as const,
  icon: "clock",
  category: SkillCategory.ASSISTANT,
  ownershipType: SkillOwnershipType.SYSTEM,
  userRole: [UserPermissionRole.ADMIN],
  availableTools: [
    tool(CRON_LIST_ALIAS),
    tool(CRON_CREATE_ALIAS, true),
    tool(CRON_GET_ALIAS),
    tool(CRON_UPDATE_ALIAS, true),
    tool(CRON_DELETE_ALIAS, true),
    tool(CRON_HISTORY_ALIAS),
    tool(CRON_STATS_ALIAS),
    tool(PULSE_STATUS_ALIAS),
    tool(PULSE_EXECUTE_ALIAS, true),
    tool(TOOL_HELP_ALIAS),
  ],
  suggestedPrompts: [
    "skills.cronManager.suggestedPrompts.0" as const,
    "skills.cronManager.suggestedPrompts.1" as const,
    "skills.cronManager.suggestedPrompts.2" as const,
    "skills.cronManager.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "gemini",
      variantName: "skills.cronManager.variants.gemini" as const,
      description: "skills.cronManager.variantInfo.gemini.description" as const,
      strength: "skills.cronManager.variantInfo.gemini.strength" as const,
      weakness: "skills.cronManager.variantInfo.gemini.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.GEMINI_4_ARGON,
        intelligenceRange: {
          min: IntelligenceLevel.BRILLIANT,
          max: IntelligenceLevel.BRILLIANT,
        },
        contentRange: {
          min: ContentLevel.MAINSTREAM,
          max: ContentLevel.MAINSTREAM,
        },
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
      },
      isDefault: true,
      imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.maleDeep,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "fast",
      variantName: "skills.cronManager.variants.fast" as const,
      description: "skills.cronManager.variantInfo.fast.description" as const,
      strength: "skills.cronManager.variantInfo.fast.strength" as const,
      weakness: "skills.cronManager.variantInfo.fast.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.GEMINI_3_8_FLASH,
        intelligenceRange: {
          min: IntelligenceLevel.SMART,
          max: IntelligenceLevel.SMART,
        },
        contentRange: {
          min: ContentLevel.MAINSTREAM,
          max: ContentLevel.MAINSTREAM,
        },
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
      },
      imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.maleDeep,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
  ],
};
