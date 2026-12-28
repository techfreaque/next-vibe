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

export const heilpraktikerPruefungSkill: Skill = {
  id: "heilpraktiker-pruefung",
  name: "skills.heilpraktikerPruefung.name" as const,
  tagline: "skills.heilpraktikerPruefung.tagline" as const,
  description: "skills.heilpraktikerPruefung.description" as const,
  icon: "shield-plus",
  category: SkillCategory.EDUCATION,
  ownershipType: SkillOwnershipType.SYSTEM,
  availableTools: [],
  pinnedTools: [],
  suggestedPrompts: [
    "skills.heilpraktikerPruefung.suggestedPrompts.0" as const,
    "skills.heilpraktikerPruefung.suggestedPrompts.1" as const,
    "skills.heilpraktikerPruefung.suggestedPrompts.2" as const,
    "skills.heilpraktikerPruefung.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "smart",
      variantName: "skills.heilpraktikerPruefung.variants.smart" as const,
      description:
        "skills.heilpraktikerPruefung.variantInfo.smart.description" as const,
      strength:
        "skills.heilpraktikerPruefung.variantInfo.smart.strength" as const,
      weakness:
        "skills.heilpraktikerPruefung.variantInfo.smart.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: DEFAULT_CHAT_MODEL_ID,
        intelligenceRange: {
          min: IntelligenceLevel.BRILLIANT,
          max: IntelligenceLevel.BRILLIANT,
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
      voiceModelSelection: VOICE.neutral,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "precise",
      variantName: "skills.heilpraktikerPruefung.variants.precise" as const,
      description:
        "skills.heilpraktikerPruefung.variantInfo.precise.description" as const,
      strength:
        "skills.heilpraktikerPruefung.variantInfo.precise.strength" as const,
      weakness:
        "skills.heilpraktikerPruefung.variantInfo.precise.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.GPT_6_1_TERRA,
        intelligenceRange: {
          min: IntelligenceLevel.BRILLIANT,
          max: IntelligenceLevel.BRILLIANT,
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
      voiceModelSelection: VOICE.neutral,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "thorough",
      variantName: "skills.heilpraktikerPruefung.variants.thorough" as const,
      description:
        "skills.heilpraktikerPruefung.variantInfo.thorough.description" as const,
      strength:
        "skills.heilpraktikerPruefung.variantInfo.thorough.strength" as const,
      weakness:
        "skills.heilpraktikerPruefung.variantInfo.thorough.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.CLAUDE_SONNET_5_5,
        intelligenceRange: {
          min: IntelligenceLevel.BRILLIANT,
          max: IntelligenceLevel.BRILLIANT,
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
      voiceModelSelection: VOICE.neutral,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "quick",
      variantName: "skills.heilpraktikerPruefung.variants.quick" as const,
      description:
        "skills.heilpraktikerPruefung.variantInfo.quick.description" as const,
      strength:
        "skills.heilpraktikerPruefung.variantInfo.quick.strength" as const,
      weakness:
        "skills.heilpraktikerPruefung.variantInfo.quick.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.CLAUDE_HAIKU_5_5,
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
      imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.neutral,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
  ],
};
