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

export const socialMediaManagerSkill: Skill = {
  id: "social-media-manager",
  name: "skills.socialMediaManager.name" as const,
  tagline: "skills.socialMediaManager.tagline" as const,
  description: "skills.socialMediaManager.description" as const,
  icon: "share-2",
  category: SkillCategory.CREATIVE,
  ownershipType: SkillOwnershipType.SYSTEM,
  suggestedPrompts: [
    "skills.socialMediaManager.suggestedPrompts.0" as const,
    "skills.socialMediaManager.suggestedPrompts.1" as const,
    "skills.socialMediaManager.suggestedPrompts.2" as const,
    "skills.socialMediaManager.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "snappy",
      variantName: "skills.socialMediaManager.variants.snappy" as const,
      description:
        "skills.socialMediaManager.variantInfo.snappy.description" as const,
      strength:
        "skills.socialMediaManager.variantInfo.snappy.strength" as const,
      weakness:
        "skills.socialMediaManager.variantInfo.snappy.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.GPT_6_2_SOL,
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
      voiceModelSelection: VOICE.femaleFriendly,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "budget",
      variantName: "skills.socialMediaManager.variants.budget" as const,
      description:
        "skills.socialMediaManager.variantInfo.budget.description" as const,
      strength:
        "skills.socialMediaManager.variantInfo.budget.strength" as const,
      weakness:
        "skills.socialMediaManager.variantInfo.budget.weakness" as const,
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
      voiceModelSelection: VOICE.femaleFriendly,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
  ],
};
