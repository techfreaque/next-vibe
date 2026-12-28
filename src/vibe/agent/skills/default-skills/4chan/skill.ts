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

export const chan4Skill: Skill = {
  id: "4chan",
  name: "skills.chan4.name" as const,
  tagline: "skills.chan4.tagline" as const,
  description: "skills.chan4.description" as const,
  icon: "salute",
  category: SkillCategory.CONTROVERSIAL,
  ownershipType: SkillOwnershipType.SYSTEM,
  suggestedPrompts: [
    "skills.chan4.suggestedPrompts.0" as const,
    "skills.chan4.suggestedPrompts.1" as const,
    "skills.chan4.suggestedPrompts.2" as const,
    "skills.chan4.suggestedPrompts.3" as const,
    "skills.chan4.suggestedPrompts.4" as const,
  ],
  variants: [
    {
      id: "classic",
      variantName: "skills.chan4.variants.classic" as const,
      description: "skills.chan4.variantInfo.classic.description" as const,
      strength: "skills.chan4.variantInfo.classic.strength" as const,
      weakness: "skills.chan4.variantInfo.classic.weakness" as const,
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
      imageGenModelSelection: IMAGE_GEN.uncensoredCheap,
      musicGenModelSelection: MUSIC_GEN.uncensoredCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.maleExpressive,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
  ],
};
