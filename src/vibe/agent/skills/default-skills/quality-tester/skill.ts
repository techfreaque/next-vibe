import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { ChatModelId } from "../../../ai-stream/models";
import { ImageGenModelId } from "../../../media/image-generation/models";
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

export const qualityTesterSkill: Skill = {
  id: "quality-tester",
  name: "skills.qualityTester.name" as const,
  tagline: "skills.qualityTester.tagline" as const,
  description: "skills.qualityTester.description" as const,
  icon: "shield-plus",
  category: SkillCategory.ANALYSIS,
  ownershipType: SkillOwnershipType.SYSTEM,
  userRole: [UserPermissionRole.ADMIN],
  suggestedPrompts: [
    "skills.qualityTester.suggestedPrompts.0" as const,
    "skills.qualityTester.suggestedPrompts.1" as const,
    "skills.qualityTester.suggestedPrompts.2" as const,
    "skills.qualityTester.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "budget",
      variantName: "skills.qualityTester.variants.budget" as const,
      description:
        "skills.qualityTester.variantInfo.budget.description" as const,
      strength: "skills.qualityTester.variantInfo.budget.strength" as const,
      weakness: "skills.qualityTester.variantInfo.budget.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        // DeepSeek V4.1 Flash: same tool-calling capability class as kimi at a
        // fraction of the price — the QA suites hammer this model constantly.
        manualModelId: ChatModelId.DEEPSEEK_V4_1_FLASH_1214,
        intelligenceRange: {
          min: IntelligenceLevel.SMART,
          max: IntelligenceLevel.BRILLIANT,
        },
        contentRange: {
          min: ContentLevel.OPEN,
          max: ContentLevel.OPEN,
        },
        sortBy: ModelSortField.PRICE,
        sortDirection: ModelSortDirection.ASC,
      },
      isDefault: true,
      imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.neutral,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.mimoPro,
    },
    {
      id: "native-image",
      variantName: "skills.qualityTester.variants.nativeImage" as const,
      description:
        "skills.qualityTester.variantInfo.nativeImage.description" as const,
      strength:
        "skills.qualityTester.variantInfo.nativeImage.strength" as const,
      weakness:
        "skills.qualityTester.variantInfo.nativeImage.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        // Gemini 3.1 Flash Image Preview (Nano Banana): the chat model IS the
        // image model — native image generation without a tool round-trip.
        manualModelId: ChatModelId.GEMINI_3_PRO_IMAGE_PREVIEW,
        intelligenceRange: {
          min: IntelligenceLevel.QUICK,
          max: IntelligenceLevel.SMART,
        },
        contentRange: {
          min: ContentLevel.OPEN,
          max: ContentLevel.UNCENSORED,
        },
        sortBy: ModelSortField.PRICE,
        sortDirection: ModelSortDirection.ASC,
      },
      imageGenModelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ImageGenModelId.GEMINI_3_PRO_IMAGE_PREVIEW,
        sortBy: ModelSortField.PRICE,
        sortDirection: ModelSortDirection.ASC,
      },
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.neutral,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.mimoPro,
    },
  ],
};
