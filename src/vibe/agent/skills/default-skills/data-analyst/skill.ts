import { ChatModelId } from "../../../ai-stream/models";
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

export const dataAnalystSkill: Skill = {
  id: "data-analyst",
  name: "skills.dataAnalyst.name" as const,
  tagline: "skills.dataAnalyst.tagline" as const,
  description: "skills.dataAnalyst.description" as const,
  icon: "bar-chart",
  category: SkillCategory.ANALYSIS,
  ownershipType: SkillOwnershipType.SYSTEM,
  suggestedPrompts: [
    "skills.dataAnalyst.suggestedPrompts.0" as const,
    "skills.dataAnalyst.suggestedPrompts.1" as const,
    "skills.dataAnalyst.suggestedPrompts.2" as const,
    "skills.dataAnalyst.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "tech-bro",
      variantName: "skills.dataAnalyst.variants.techBro" as const,
      description:
        "skills.dataAnalyst.variantInfo.techBro.description" as const,
      strength: "skills.dataAnalyst.variantInfo.techBro.strength" as const,
      weakness: "skills.dataAnalyst.variantInfo.techBro.weakness" as const,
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
      imageGenModelSelection: IMAGE_GEN.openCheap,
      musicGenModelSelection: MUSIC_GEN.openCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.maleDeep,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "fast",
      variantName: "skills.dataAnalyst.variants.fast" as const,
      description: "skills.dataAnalyst.variantInfo.fast.description" as const,
      strength: "skills.dataAnalyst.variantInfo.fast.strength" as const,
      weakness: "skills.dataAnalyst.variantInfo.fast.weakness" as const,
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
      imageGenModelSelection: IMAGE_GEN.openCheap,
      musicGenModelSelection: MUSIC_GEN.openCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.maleDeep,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "budget",
      variantName: "skills.dataAnalyst.variants.budget" as const,
      description: "skills.dataAnalyst.variantInfo.budget.description" as const,
      strength: "skills.dataAnalyst.variantInfo.budget.strength" as const,
      weakness: "skills.dataAnalyst.variantInfo.budget.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.QWEN_4_MAX,
        intelligenceRange: {
          min: IntelligenceLevel.SMART,
          max: IntelligenceLevel.SMART,
        },
        contentRange: {
          min: ContentLevel.OPEN,
          max: ContentLevel.OPEN,
        },
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
      },
      imageGenModelSelection: IMAGE_GEN.openCheap,
      musicGenModelSelection: MUSIC_GEN.openCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.maleDeep,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
  ],
};
