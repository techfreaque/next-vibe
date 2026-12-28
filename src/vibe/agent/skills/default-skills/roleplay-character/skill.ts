import { DEFAULT_CHAT_MODEL_ID } from "../../../ai-stream/constants";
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

export const roleplaySkillSkill: Skill = {
  id: "roleplay-skill",
  name: "skills.roleplaySkill.name" as const,
  tagline: "skills.roleplaySkill.tagline" as const,
  description: "skills.roleplaySkill.description" as const,
  icon: "users",
  category: SkillCategory.ROLEPLAY,
  ownershipType: SkillOwnershipType.SYSTEM,
  suggestedPrompts: [
    "skills.roleplaySkill.suggestedPrompts.0" as const,
    "skills.roleplaySkill.suggestedPrompts.1" as const,
    "skills.roleplaySkill.suggestedPrompts.2" as const,
    "skills.roleplaySkill.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "creative",
      variantName: "skills.roleplaySkill.variants.creative" as const,
      description:
        "skills.roleplaySkill.variantInfo.creative.description" as const,
      strength: "skills.roleplaySkill.variantInfo.creative.strength" as const,
      weakness: "skills.roleplaySkill.variantInfo.creative.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.MINIMAX_M3_1_FLASH,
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
      imageGenModelSelection: IMAGE_GEN.uncensoredSmart,
      musicGenModelSelection: MUSIC_GEN.uncensoredCheap,
      videoGenModelSelection: VIDEO_GEN.smart,
      voiceModelSelection: VOICE.maleExpressive,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "deep",
      variantName: "skills.roleplaySkill.variants.deep" as const,
      description: "skills.roleplaySkill.variantInfo.deep.description" as const,
      strength: "skills.roleplaySkill.variantInfo.deep.strength" as const,
      weakness: "skills.roleplaySkill.variantInfo.deep.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: DEFAULT_CHAT_MODEL_ID,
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
    {
      id: "uncensored",
      variantName: "skills.roleplaySkill.variants.uncensored" as const,
      description:
        "skills.roleplaySkill.variantInfo.uncensored.description" as const,
      strength: "skills.roleplaySkill.variantInfo.uncensored.strength" as const,
      weakness: "skills.roleplaySkill.variantInfo.uncensored.weakness" as const,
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
  ],
};
