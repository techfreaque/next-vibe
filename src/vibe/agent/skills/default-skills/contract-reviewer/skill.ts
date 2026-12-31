import { ChatModelId } from "../../../ai-stream/models";
import { FETCH_URL_SHORT_ALIAS } from "../../../tools/fetch-url-content/constants";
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
  imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
  musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
  videoGenModelSelection: VIDEO_GEN.cheap,
  voiceModelSelection: VOICE.maleAuthoritative,
  sttModelSelection: STT.cheap,
  audioVisionModelSelection: AUDIO_VISION.cheap,
};

export const contractReviewerSkill: Skill = {
  id: "contract-reviewer",
  name: "skills.contractReviewer.name" as const,
  tagline: "skills.contractReviewer.tagline" as const,
  description: "skills.contractReviewer.description" as const,
  icon: "file-text",
  category: SkillCategory.ANALYSIS,
  ownershipType: SkillOwnershipType.SYSTEM,
  availableTools: [tool(WEB_SEARCH_ALIAS), tool(FETCH_URL_SHORT_ALIAS)],
  pinnedTools: [tool(WEB_SEARCH_ALIAS), tool(FETCH_URL_SHORT_ALIAS)],
  suggestedPrompts: [
    "skills.contractReviewer.suggestedPrompts.0" as const,
    "skills.contractReviewer.suggestedPrompts.1" as const,
    "skills.contractReviewer.suggestedPrompts.2" as const,
    "skills.contractReviewer.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "kimi",
      variantName: "skills.contractReviewer.variants.kimi" as const,
      description:
        "skills.contractReviewer.variantInfo.kimi.description" as const,
      strength: "skills.contractReviewer.variantInfo.kimi.strength" as const,
      weakness: "skills.contractReviewer.variantInfo.kimi.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.KIMI_K3_1_PRO,
        intelligenceRange: {
          min: IntelligenceLevel.BRILLIANT,
          max: IntelligenceLevel.BRILLIANT,
        },
        contentRange: {
          min: ContentLevel.OPEN,
          max: ContentLevel.OPEN,
        },
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
      },
      isDefault: true,
      ...media,
    },
    {
      id: "opus",
      variantName: "skills.contractReviewer.variants.opus" as const,
      description:
        "skills.contractReviewer.variantInfo.opus.description" as const,
      strength: "skills.contractReviewer.variantInfo.opus.strength" as const,
      weakness: "skills.contractReviewer.variantInfo.opus.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.CLAUDE_OPUS_5_6,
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
      ...media,
    },
    {
      id: "uncensored",
      variantName: "skills.contractReviewer.variants.uncensored" as const,
      description:
        "skills.contractReviewer.variantInfo.uncensored.description" as const,
      strength:
        "skills.contractReviewer.variantInfo.uncensored.strength" as const,
      weakness:
        "skills.contractReviewer.variantInfo.uncensored.weakness" as const,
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
      id: "flash",
      variantName: "skills.contractReviewer.variants.flash" as const,
      description:
        "skills.contractReviewer.variantInfo.flash.description" as const,
      strength: "skills.contractReviewer.variantInfo.flash.strength" as const,
      weakness: "skills.contractReviewer.variantInfo.flash.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.DEEPSEEK_V4_1_FLASH_1214,
        intelligenceRange: {
          min: IntelligenceLevel.SMART,
          max: IntelligenceLevel.SMART,
        },
        contentRange: {
          min: ContentLevel.OPEN,
          max: ContentLevel.OPEN,
        },
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
      },
      ...media,
    },
  ],
};
