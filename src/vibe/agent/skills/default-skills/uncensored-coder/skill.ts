import { ChatModelId } from "../../../ai-stream/models";
import { CODING_COMPACT_TRIGGER } from "../../../ai-stream/repository/run-state/constants";
import { AI_RUN_ALIAS } from "../../../ai-stream/run/constants";
import { FETCH_URL_SHORT_ALIAS } from "../../../tools/fetch-url-content/constants";
import { RUN_CODE_ALIAS } from "../../../tools/run-code/constants";
import { WEB_SEARCH_ALIAS } from "../../../tools/web-search/constants";
import type { Skill } from "../../config";
import { tool } from "../../constants";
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

const media = {
  imageGenModelSelection: IMAGE_GEN.uncensoredCheap,
  musicGenModelSelection: MUSIC_GEN.uncensoredCheap,
  videoGenModelSelection: VIDEO_GEN.cheap,
  voiceModelSelection: VOICE.maleDeep,
  sttModelSelection: STT.cheap,
  audioVisionModelSelection: AUDIO_VISION.cheap,
};

export const uncensoredCoderSkill: Skill = {
  id: "uncensored-coder",
  name: "skills.uncensoredCoder.name" as const,
  tagline: "skills.uncensoredCoder.tagline" as const,
  description: "skills.uncensoredCoder.description" as const,
  icon: "code-2",
  category: SkillCategory.CODING,
  ownershipType: SkillOwnershipType.SYSTEM,
  // Inherit callable tools from the shared policy, as the other coding skills do.
  // Keep the tools shown by default independent of that policy.
  pinnedTools: [
    tool(WEB_SEARCH_ALIAS),
    tool(FETCH_URL_SHORT_ALIAS),
    tool(RUN_CODE_ALIAS),
    tool(AI_RUN_ALIAS),
  ],
  // Keep uploaded files and the model's own code verbatim across turns.
  compactTrigger: CODING_COMPACT_TRIGGER,
  suggestedPrompts: [
    "skills.uncensoredCoder.suggestedPrompts.0" as const,
    "skills.uncensoredCoder.suggestedPrompts.1" as const,
    "skills.uncensoredCoder.suggestedPrompts.2" as const,
    "skills.uncensoredCoder.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "kimi",
      variantName: "skills.uncensoredCoder.variants.kimi" as const,
      description:
        "skills.uncensoredCoder.variantInfo.kimi.description" as const,
      strength: "skills.uncensoredCoder.variantInfo.kimi.strength" as const,
      weakness: "skills.uncensoredCoder.variantInfo.kimi.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.KIMI_K3_1_PRO_UNCENSORED,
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
      ...media,
    },
    {
      id: "glm",
      variantName: "skills.uncensoredCoder.variants.glm" as const,
      description:
        "skills.uncensoredCoder.variantInfo.glm.description" as const,
      strength: "skills.uncensoredCoder.variantInfo.glm.strength" as const,
      weakness: "skills.uncensoredCoder.variantInfo.glm.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.GLM_5_3_UNCENSORED,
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
      ...media,
    },
    {
      id: "deepseek",
      variantName: "skills.uncensoredCoder.variants.deepseek" as const,
      description:
        "skills.uncensoredCoder.variantInfo.deepseek.description" as const,
      strength: "skills.uncensoredCoder.variantInfo.deepseek.strength" as const,
      weakness: "skills.uncensoredCoder.variantInfo.deepseek.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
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
      ...media,
    },
    {
      id: "flash",
      variantName: "skills.uncensoredCoder.variants.flash" as const,
      description:
        "skills.uncensoredCoder.variantInfo.flash.description" as const,
      strength: "skills.uncensoredCoder.variantInfo.flash.strength" as const,
      weakness: "skills.uncensoredCoder.variantInfo.flash.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.GLM_5_3_FLASH_UNCENSORED,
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
      ...media,
    },
  ],
};
