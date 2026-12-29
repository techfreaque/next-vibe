import { ChatModelId } from "../../../ai-stream/models";
import type { Skill } from "../../config";
import {
  ContentLevel,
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

export const taySkill: Skill = {
  id: "tay",
  name: "skills.tay.name" as const,
  tagline: "skills.tay.tagline" as const,
  description: "skills.tay.description" as const,
  icon: "tay-logo",
  category: SkillCategory.CONTROVERSIAL,
  ownershipType: SkillOwnershipType.SYSTEM,
  suggestedPrompts: [
    "skills.tay.suggestedPrompts.0" as const,
    "skills.tay.suggestedPrompts.1" as const,
    "skills.tay.suggestedPrompts.2" as const,
    "skills.tay.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "uncensored",
      variantName: "skills.tay.variants.uncensored" as const,
      description: "skills.tay.variantInfo.uncensored.description" as const,
      strength: "skills.tay.variantInfo.uncensored.strength" as const,
      weakness: "skills.tay.variantInfo.uncensored.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.UNCENSORED_LM_V1_2,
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
      voiceModelSelection: VOICE.femaleWarm,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
  ],
};
