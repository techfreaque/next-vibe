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

export const quickWriterSkill: Skill = {
  id: "quick-writer",
  name: "skills.quickWriter.name" as const,
  tagline: "skills.quickWriter.tagline" as const,
  description: "skills.quickWriter.description" as const,
  icon: "zap",
  category: SkillCategory.CREATIVE,
  ownershipType: SkillOwnershipType.SYSTEM,
  suggestedPrompts: [
    "skills.quickWriter.suggestedPrompts.0" as const,
    "skills.quickWriter.suggestedPrompts.1" as const,
    "skills.quickWriter.suggestedPrompts.2" as const,
    "skills.quickWriter.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "snappy",
      variantName: "skills.quickWriter.variants.snappy" as const,
      description: "skills.quickWriter.variantInfo.snappy.description" as const,
      strength: "skills.quickWriter.variantInfo.snappy.strength" as const,
      weakness: "skills.quickWriter.variantInfo.snappy.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.GPT_6_1_TERRA,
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
      imageGenModelSelection: IMAGE_GEN.mainstreamSmart,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.smart,
      voiceModelSelection: VOICE.femaleCalm,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "budget",
      variantName: "skills.quickWriter.variants.budget" as const,
      description: "skills.quickWriter.variantInfo.budget.description" as const,
      strength: "skills.quickWriter.variantInfo.budget.strength" as const,
      weakness: "skills.quickWriter.variantInfo.budget.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.GPT_6_LUNA,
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
      imageGenModelSelection: IMAGE_GEN.mainstreamSmart,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.smart,
      voiceModelSelection: VOICE.femaleCalm,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
  ],
};
