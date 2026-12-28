import { DB_HEALTH_ALIAS } from "next-vibe/database/health/constants";
import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { HEALTH_ALIAS } from "next-vibe/platforms/web/health/constants";
import { CRON_HISTORY_ALIAS } from "next-vibe/tasks/cron/history/constants";
import { CRON_STATS_ALIAS } from "next-vibe/tasks/cron/stats/constants";
import { PULSE_EXECUTE_ALIAS } from "next-vibe/tasks/pulse/execute/constants";
import { PULSE_HISTORY_ALIAS } from "next-vibe/tasks/pulse/history/constants";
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

export const systemMonitorSkill: Skill = {
  id: "system-monitor",
  name: "skills.systemMonitor.name" as const,
  tagline: "skills.systemMonitor.tagline" as const,
  description: "skills.systemMonitor.description" as const,
  icon: "activity",
  category: SkillCategory.ASSISTANT,
  ownershipType: SkillOwnershipType.SYSTEM,
  userRole: [UserPermissionRole.ADMIN],
  availableTools: [
    tool(HEALTH_ALIAS),
    tool(PULSE_STATUS_ALIAS),
    tool(PULSE_EXECUTE_ALIAS),
    tool(PULSE_HISTORY_ALIAS),
    tool(DB_HEALTH_ALIAS),
    tool(CRON_STATS_ALIAS),
    tool(CRON_HISTORY_ALIAS),
    tool(TOOL_HELP_ALIAS),
  ],
  suggestedPrompts: [
    "skills.systemMonitor.suggestedPrompts.0" as const,
    "skills.systemMonitor.suggestedPrompts.1" as const,
    "skills.systemMonitor.suggestedPrompts.2" as const,
    "skills.systemMonitor.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "fast",
      variantName: "skills.systemMonitor.variants.fast" as const,
      description: "skills.systemMonitor.variantInfo.fast.description" as const,
      strength: "skills.systemMonitor.variantInfo.fast.strength" as const,
      weakness: "skills.systemMonitor.variantInfo.fast.weakness" as const,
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
      isDefault: true,
      imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.maleDeep,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "budget",
      variantName: "skills.systemMonitor.variants.budget" as const,
      description:
        "skills.systemMonitor.variantInfo.budget.description" as const,
      strength: "skills.systemMonitor.variantInfo.budget.strength" as const,
      weakness: "skills.systemMonitor.variantInfo.budget.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.CLAUDE_HAIKU_5_5,
        intelligenceRange: {
          min: IntelligenceLevel.QUICK,
          max: IntelligenceLevel.QUICK,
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
