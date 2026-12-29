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

export const socraticQuestionerSkill: Skill = {
  id: "socratic-questioner",
  name: "skills.socraticQuestioner.name" as const,
  tagline: "skills.socraticQuestioner.tagline" as const,
  description: "skills.socraticQuestioner.description" as const,
  icon: "thinking-face",
  category: SkillCategory.EDUCATION,
  ownershipType: SkillOwnershipType.SYSTEM,
  suggestedPrompts: [
    "skills.socraticQuestioner.suggestedPrompts.0" as const,
    "skills.socraticQuestioner.suggestedPrompts.1" as const,
    "skills.socraticQuestioner.suggestedPrompts.2" as const,
    "skills.socraticQuestioner.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "elon-tusk",
      variantName: "skills.socraticQuestioner.variants.elonTusk" as const,
      description:
        "skills.socraticQuestioner.variantInfo.elonTusk.description" as const,
      strength:
        "skills.socraticQuestioner.variantInfo.elonTusk.strength" as const,
      weakness:
        "skills.socraticQuestioner.variantInfo.elonTusk.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.GROK_4_7,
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
      imageGenModelSelection: IMAGE_GEN.uncensoredCheap,
      musicGenModelSelection: MUSIC_GEN.uncensoredCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.maleExpressive,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "chinese-wisdom",
      variantName: "skills.socraticQuestioner.variants.chineseWisdom" as const,
      description:
        "skills.socraticQuestioner.variantInfo.chineseWisdom.description" as const,
      strength:
        "skills.socraticQuestioner.variantInfo.chineseWisdom.strength" as const,
      weakness:
        "skills.socraticQuestioner.variantInfo.chineseWisdom.weakness" as const,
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
      imageGenModelSelection: IMAGE_GEN.uncensoredCheap,
      musicGenModelSelection: MUSIC_GEN.uncensoredCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.maleExpressive,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
  ],
};
