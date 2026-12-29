import { ChatModelId } from "../../../ai-stream/models";
import { CODING_COMPACT_TRIGGER } from "../../../ai-stream/repository/run-state/constants";
import type { Skill } from "../../config";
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

export const hackerSkill: Skill = {
  id: "hacker",
  name: "skills.hacker.name" as const,
  tagline: "skills.hacker.tagline" as const,
  description: "skills.hacker.description" as const,
  icon: "terminal",
  category: SkillCategory.CODING,
  ownershipType: SkillOwnershipType.SYSTEM,
  // Keep uploaded files and the model's own code verbatim across turns.
  compactTrigger: CODING_COMPACT_TRIGGER,
  suggestedPrompts: [
    "skills.hacker.suggestedPrompts.0" as const,
    "skills.hacker.suggestedPrompts.1" as const,
    "skills.hacker.suggestedPrompts.2" as const,
    "skills.hacker.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "glm",
      variantName: "skills.hacker.variants.glm" as const,
      description: "skills.hacker.variantInfo.glm.description" as const,
      strength: "skills.hacker.variantInfo.glm.strength" as const,
      weakness: "skills.hacker.variantInfo.glm.weakness" as const,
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
      isDefault: true,
      imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.maleDeep,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "glm-flash",
      variantName: "skills.hacker.variants.glmFlash" as const,
      description: "skills.hacker.variantInfo.glmFlash.description" as const,
      strength: "skills.hacker.variantInfo.glmFlash.strength" as const,
      weakness: "skills.hacker.variantInfo.glmFlash.weakness" as const,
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
        sortBy: ModelSortField.PRICE,
        sortDirection: ModelSortDirection.ASC,
      },
      imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.maleDeep,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "deepseek-flash",
      variantName: "skills.hacker.variants.deepseekFlash" as const,
      description:
        "skills.hacker.variantInfo.deepseekFlash.description" as const,
      strength: "skills.hacker.variantInfo.deepseekFlash.strength" as const,
      weakness: "skills.hacker.variantInfo.deepseekFlash.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
        intelligenceRange: {
          min: IntelligenceLevel.SMART,
          max: IntelligenceLevel.SMART,
        },
        contentRange: {
          min: ContentLevel.UNCENSORED,
          max: ContentLevel.UNCENSORED,
        },
        sortBy: ModelSortField.PRICE,
        sortDirection: ModelSortDirection.ASC,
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
