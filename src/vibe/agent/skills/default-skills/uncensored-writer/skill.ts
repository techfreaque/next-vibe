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

export const uncensoredWriterSkill: Skill = {
  id: "uncensored-writer",
  name: "skills.uncensoredWriter.name" as const,
  tagline: "skills.uncensoredWriter.tagline" as const,
  description: "skills.uncensoredWriter.description" as const,
  icon: "flame",
  category: SkillCategory.CREATIVE,
  ownershipType: SkillOwnershipType.SYSTEM,
  suggestedPrompts: [
    "skills.uncensoredWriter.suggestedPrompts.0" as const,
    "skills.uncensoredWriter.suggestedPrompts.1" as const,
    "skills.uncensoredWriter.suggestedPrompts.2" as const,
    "skills.uncensoredWriter.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "smart",
      variantName: "skills.uncensoredWriter.variants.smart" as const,
      description:
        "skills.uncensoredWriter.variantInfo.smart.description" as const,
      strength: "skills.uncensoredWriter.variantInfo.smart.strength" as const,
      weakness: "skills.uncensoredWriter.variantInfo.smart.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.UNCENSORED_LM_V1_2,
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
      isDefault: true,
      imageGenModelSelection: IMAGE_GEN.uncensoredSmart,
      musicGenModelSelection: MUSIC_GEN.uncensoredCheap,
      videoGenModelSelection: VIDEO_GEN.smart,
      voiceModelSelection: VOICE.maleExpressive,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "fast",
      variantName: "skills.uncensoredWriter.variants.fast" as const,
      description:
        "skills.uncensoredWriter.variantInfo.fast.description" as const,
      strength: "skills.uncensoredWriter.variantInfo.fast.strength" as const,
      weakness: "skills.uncensoredWriter.variantInfo.fast.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.VENICE_UNCENSORED,
        intelligenceRange: {
          min: IntelligenceLevel.QUICK,
          max: IntelligenceLevel.QUICK,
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
      voiceModelSelection: VOICE.maleExpressive,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "deep",
      variantName: "skills.uncensoredWriter.variants.deep" as const,
      description:
        "skills.uncensoredWriter.variantInfo.deep.description" as const,
      strength: "skills.uncensoredWriter.variantInfo.deep.strength" as const,
      weakness: "skills.uncensoredWriter.variantInfo.deep.weakness" as const,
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
      voiceModelSelection: VOICE.maleExpressive,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
  ],
};
