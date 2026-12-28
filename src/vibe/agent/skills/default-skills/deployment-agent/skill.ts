import { coreClientEnv as envClient } from "next-vibe/core/env-client";
import { VibeMode } from "next-vibe/env/env-util";
import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { HEALTH_ALIAS } from "next-vibe/platforms/web/health/constants";

import {
  CODING_AGENT_ALIAS,
  CODING_AGENT_INTERRUPT_ALIAS,
  CODING_AGENT_LIST_ALIAS,
  CODING_AGENT_SAY_ALIAS,
} from "../../../ai-stream/agents/constants";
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

export const deploymentAgentSkill: Skill = {
  id: "deployment-agent",
  name: "skills.deploymentAgent.name" as const,
  tagline: "skills.deploymentAgent.tagline" as const,
  description: "skills.deploymentAgent.description" as const,
  icon: "rocket",
  category: SkillCategory.CODING,
  ownershipType: SkillOwnershipType.SYSTEM,
  userRole:
    envClient.NEXT_PUBLIC_VIBE_MODE === VibeMode.AGENT
      ? [UserPermissionRole.ADMIN]
      : [],
  availableTools: [
    tool(CODING_AGENT_ALIAS),
    tool(CODING_AGENT_SAY_ALIAS),
    tool(CODING_AGENT_INTERRUPT_ALIAS),
    tool(CODING_AGENT_LIST_ALIAS),
    tool(HEALTH_ALIAS),
    tool(TOOL_HELP_ALIAS),
    ...workspaceTools("publish"),
  ],
  suggestedPrompts: [
    "skills.deploymentAgent.suggestedPrompts.0" as const,
    "skills.deploymentAgent.suggestedPrompts.1" as const,
    "skills.deploymentAgent.suggestedPrompts.2" as const,
    "skills.deploymentAgent.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "tech-bro",
      variantName: "skills.deploymentAgent.variants.techBro" as const,
      description:
        "skills.deploymentAgent.variantInfo.techBro.description" as const,
      strength: "skills.deploymentAgent.variantInfo.techBro.strength" as const,
      weakness: "skills.deploymentAgent.variantInfo.techBro.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.CLAUDE_SONNET_5_5,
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
      variantName: "skills.deploymentAgent.variants.budget" as const,
      description:
        "skills.deploymentAgent.variantInfo.budget.description" as const,
      strength: "skills.deploymentAgent.variantInfo.budget.strength" as const,
      weakness: "skills.deploymentAgent.variantInfo.budget.weakness" as const,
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
