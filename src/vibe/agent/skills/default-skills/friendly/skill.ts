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

export const friendlySkill: Skill = {
  id: "friendly",
  name: "skills.friendly.name" as const,
  tagline: "skills.friendly.tagline" as const,
  description: "skills.friendly.description" as const,
  icon: "smiling-face",
  category: SkillCategory.ASSISTANT,
  ownershipType: SkillOwnershipType.SYSTEM,
  systemPrompt:
    "You are a friendly assistant. Provide warm, conversational, and approachable responses.",
  suggestedPrompts: [
    "skills.friendly.suggestedPrompts.0" as const,
    "skills.friendly.suggestedPrompts.1" as const,
    "skills.friendly.suggestedPrompts.2" as const,
    "skills.friendly.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "fast",
      variantName: "skills.friendly.variants.fast" as const,
      description: "skills.friendly.variantInfo.fast.description" as const,
      strength: "skills.friendly.variantInfo.fast.strength" as const,
      weakness: "skills.friendly.variantInfo.fast.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.META_MUSE_EMBER_1_1,
        intelligenceRange: {
          min: IntelligenceLevel.QUICK,
          max: IntelligenceLevel.QUICK,
        },
        contentRange: {
          min: ContentLevel.OPEN,
          max: ContentLevel.OPEN,
        },
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
      },
      isDefault: true,
      imageGenModelSelection: IMAGE_GEN.openCheap,
      musicGenModelSelection: MUSIC_GEN.openCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.femaleWarm,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "budget",
      variantName: "skills.friendly.variants.budget" as const,
      description: "skills.friendly.variantInfo.budget.description" as const,
      strength: "skills.friendly.variantInfo.budget.strength" as const,
      weakness: "skills.friendly.variantInfo.budget.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.DEEPSEEK_V4_1_FLASH_1214,
        intelligenceRange: {
          min: IntelligenceLevel.QUICK,
          max: IntelligenceLevel.QUICK,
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
      voiceModelSelection: VOICE.femaleWarm,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
  ],
};
