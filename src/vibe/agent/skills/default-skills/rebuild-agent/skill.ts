import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { HEALTH_ALIAS } from "next-vibe/platforms/web/health/constants";
import { REBUILD_ALIAS } from "next-vibe/platforms/web/rebuild/constants";
import {
  CRON_CREATE_ALIAS,
  CRON_LIST_ALIAS,
} from "next-vibe/tasks/cron/tasks/constants";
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
import { workspaceTools } from "../_shared/workspace-tools";

export const rebuildAgentSkill: Skill = {
  id: "rebuild-agent",
  name: "skills.rebuildAgent.name" as const,
  tagline: "skills.rebuildAgent.tagline" as const,
  description: "skills.rebuildAgent.description" as const,
  icon: "refresh-cw",
  category: SkillCategory.CODING,
  ownershipType: SkillOwnershipType.SYSTEM,
  userRole: [UserPermissionRole.ADMIN],
  availableTools: [
    tool(REBUILD_ALIAS, true),
    tool(HEALTH_ALIAS),
    tool(CRON_LIST_ALIAS),
    tool(CRON_CREATE_ALIAS, true),
    tool(PULSE_STATUS_ALIAS),
    tool(TOOL_HELP_ALIAS),
    ...workspaceTools("publish"),
  ],
  suggestedPrompts: [
    "skills.rebuildAgent.suggestedPrompts.0" as const,
    "skills.rebuildAgent.suggestedPrompts.1" as const,
    "skills.rebuildAgent.suggestedPrompts.2" as const,
    "skills.rebuildAgent.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "gemini",
      variantName: "skills.rebuildAgent.variants.gemini" as const,
      description:
        "skills.rebuildAgent.variantInfo.gemini.description" as const,
      strength: "skills.rebuildAgent.variantInfo.gemini.strength" as const,
      weakness: "skills.rebuildAgent.variantInfo.gemini.weakness" as const,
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
      variantName: "skills.rebuildAgent.variants.fast" as const,
      description: "skills.rebuildAgent.variantInfo.fast.description" as const,
      strength: "skills.rebuildAgent.variantInfo.fast.strength" as const,
      weakness: "skills.rebuildAgent.variantInfo.fast.weakness" as const,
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
