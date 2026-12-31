import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";

import { ChatModelId } from "../../../ai-stream/models";
import { DESCRIBE_AUDIO_ALIAS } from "../../../media/describe-audio/constants";
import { DESCRIBE_IMAGE_ALIAS } from "../../../media/describe-image/constants";
import { DESCRIBE_VIDEO_ALIAS } from "../../../media/describe-video/constants";
import { IMAGE_GEN_ALIAS } from "../../../media/image-generation/constants";
import { MUSIC_GEN_ALIAS } from "../../../media/music-generation/constants";
import { VIDEO_GEN_ALIAS } from "../../../media/video-generation/constants";
import { MODEL_LIST_ALIAS } from "../../../models/list/constants";
import { FETCH_URL_SHORT_ALIAS } from "../../../tools/fetch-url-content/constants";
import { WEB_SEARCH_ALIAS } from "../../../tools/web-search/constants";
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

export const uncensoredAgentSkill: Skill = {
  id: "uncensored-agent",
  name: "skills.uncensoredAgent.name" as const,
  tagline: "skills.uncensoredAgent.tagline" as const,
  description: "skills.uncensoredAgent.description" as const,
  icon: "shield-off",
  category: SkillCategory.ASSISTANT,
  ownershipType: SkillOwnershipType.SYSTEM,
  availableTools: [
    tool(WEB_SEARCH_ALIAS),
    tool(FETCH_URL_SHORT_ALIAS),
    tool(IMAGE_GEN_ALIAS),
    // Every variant picks a video and a music model, but the list refused the
    // call (generate_video, prod 2026-12-20).
    tool(VIDEO_GEN_ALIAS),
    tool(MUSIC_GEN_ALIAS),
    // It makes all three, so it can also look at what it made or was sent.
    tool(DESCRIBE_IMAGE_ALIAS),
    tool(DESCRIBE_VIDEO_ALIAS),
    tool(DESCRIBE_AUDIO_ALIAS),
    tool(MODEL_LIST_ALIAS),
    tool(TOOL_HELP_ALIAS),
  ],
  pinnedTools: [
    tool(WEB_SEARCH_ALIAS),
    tool(FETCH_URL_SHORT_ALIAS),
    tool(IMAGE_GEN_ALIAS),
  ],
  suggestedPrompts: [
    "skills.uncensoredAgent.suggestedPrompts.0" as const,
    "skills.uncensoredAgent.suggestedPrompts.1" as const,
    "skills.uncensoredAgent.suggestedPrompts.2" as const,
    "skills.uncensoredAgent.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "kimi",
      variantName: "skills.uncensoredAgent.variants.kimi" as const,
      description:
        "skills.uncensoredAgent.variantInfo.kimi.description" as const,
      strength: "skills.uncensoredAgent.variantInfo.kimi.strength" as const,
      weakness: "skills.uncensoredAgent.variantInfo.kimi.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.KIMI_K3_1_PRO_UNCENSORED,
        intelligenceRange: {
          min: IntelligenceLevel.BRILLIANT,
          max: IntelligenceLevel.BRILLIANT,
        },
        contentRange: {
          min: ContentLevel.UNCENSORED,
          max: ContentLevel.UNCENSORED,
        },
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
      },
      isDefault: true,
      imageGenModelSelection: IMAGE_GEN.uncensoredSmart,
      musicGenModelSelection: MUSIC_GEN.uncensoredCheap,
      videoGenModelSelection: VIDEO_GEN.smart,
      voiceModelSelection: VOICE.neutral,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "glm",
      variantName: "skills.uncensoredAgent.variants.glm" as const,
      description:
        "skills.uncensoredAgent.variantInfo.glm.description" as const,
      strength: "skills.uncensoredAgent.variantInfo.glm.strength" as const,
      weakness: "skills.uncensoredAgent.variantInfo.glm.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.GLM_5_3_UNCENSORED,
        intelligenceRange: {
          min: IntelligenceLevel.BRILLIANT,
          max: IntelligenceLevel.BRILLIANT,
        },
        contentRange: {
          min: ContentLevel.UNCENSORED,
          max: ContentLevel.UNCENSORED,
        },
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
      },
      imageGenModelSelection: IMAGE_GEN.uncensoredSmart,
      musicGenModelSelection: MUSIC_GEN.uncensoredCheap,
      videoGenModelSelection: VIDEO_GEN.smart,
      voiceModelSelection: VOICE.neutral,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "flash",
      variantName: "skills.uncensoredAgent.variants.flash" as const,
      description:
        "skills.uncensoredAgent.variantInfo.flash.description" as const,
      strength: "skills.uncensoredAgent.variantInfo.flash.strength" as const,
      weakness: "skills.uncensoredAgent.variantInfo.flash.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.GLM_5_3_FLASH_UNCENSORED,
        intelligenceRange: {
          min: IntelligenceLevel.SMART,
          max: IntelligenceLevel.SMART,
        },
        contentRange: {
          min: ContentLevel.UNCENSORED,
          max: ContentLevel.UNCENSORED,
        },
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
      },
      imageGenModelSelection: IMAGE_GEN.uncensoredCheap,
      musicGenModelSelection: MUSIC_GEN.uncensoredCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.neutral,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
  ],
};
