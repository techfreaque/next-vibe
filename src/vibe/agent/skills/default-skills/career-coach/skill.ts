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

export const careerCoachSkill: Skill = {
  id: "career-coach",
  name: "skills.careerCoach.name" as const,
  tagline: "skills.careerCoach.tagline" as const,
  description: "skills.careerCoach.description" as const,
  icon: "user-check",
  category: SkillCategory.ASSISTANT,
  ownershipType: SkillOwnershipType.SYSTEM,
  suggestedPrompts: [
    "skills.careerCoach.suggestedPrompts.0" as const,
    "skills.careerCoach.suggestedPrompts.1" as const,
    "skills.careerCoach.suggestedPrompts.2" as const,
    "skills.careerCoach.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "headhunter",
      variantName: "skills.careerCoach.variants.headhunter" as const,
      description:
        "skills.careerCoach.variantInfo.headhunter.description" as const,
      strength: "skills.careerCoach.variantInfo.headhunter.strength" as const,
      weakness: "skills.careerCoach.variantInfo.headhunter.weakness" as const,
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
      imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.femaleFriendly,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "intern",
      variantName: "skills.careerCoach.variants.intern" as const,
      description: "skills.careerCoach.variantInfo.intern.description" as const,
      strength: "skills.careerCoach.variantInfo.intern.strength" as const,
      weakness: "skills.careerCoach.variantInfo.intern.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.CLAUDE_HAIKU_5_5,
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
      imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.femaleFriendly,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
  ],
};
