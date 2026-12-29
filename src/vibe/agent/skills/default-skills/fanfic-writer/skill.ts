import { ChatModelId } from "../../../ai-stream/models";
import { IMAGE_GEN_ALIAS } from "../../../media/image-generation/constants";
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
  imageGenModelSelection: IMAGE_GEN.uncensoredSmart,
  musicGenModelSelection: MUSIC_GEN.uncensoredCheap,
  videoGenModelSelection: VIDEO_GEN.smart,
  voiceModelSelection: VOICE.narrator,
  sttModelSelection: STT.cheap,
  audioVisionModelSelection: AUDIO_VISION.cheap,
};

export const fanficWriterSkill: Skill = {
  id: "fanfic-writer",
  name: "skills.fanficWriter.name" as const,
  tagline: "skills.fanficWriter.tagline" as const,
  description: "skills.fanficWriter.description" as const,
  icon: "books",
  category: SkillCategory.CREATIVE,
  ownershipType: SkillOwnershipType.SYSTEM,
  // T-148: every variant picks an image model, so the list must let the model
  // illustrate the story with it.
  availableTools: [
    tool(WEB_SEARCH_ALIAS),
    tool(FETCH_URL_SHORT_ALIAS),
    tool(IMAGE_GEN_ALIAS),
  ],
  pinnedTools: [
    tool(WEB_SEARCH_ALIAS),
    tool(FETCH_URL_SHORT_ALIAS),
    tool(IMAGE_GEN_ALIAS),
  ],
  suggestedPrompts: [
    "skills.fanficWriter.suggestedPrompts.0" as const,
    "skills.fanficWriter.suggestedPrompts.1" as const,
    "skills.fanficWriter.suggestedPrompts.2" as const,
    "skills.fanficWriter.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "glm",
      variantName: "skills.fanficWriter.variants.glm" as const,
      description: "skills.fanficWriter.variantInfo.glm.description" as const,
      strength: "skills.fanficWriter.variantInfo.glm.strength" as const,
      weakness: "skills.fanficWriter.variantInfo.glm.weakness" as const,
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
      isDefault: true,
      ...media,
    },
    {
      id: "kimi",
      variantName: "skills.fanficWriter.variants.kimi" as const,
      description: "skills.fanficWriter.variantInfo.kimi.description" as const,
      strength: "skills.fanficWriter.variantInfo.kimi.strength" as const,
      weakness: "skills.fanficWriter.variantInfo.kimi.weakness" as const,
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
      ...media,
    },
    {
      id: "flash",
      variantName: "skills.fanficWriter.variants.flash" as const,
      description: "skills.fanficWriter.variantInfo.flash.description" as const,
      strength: "skills.fanficWriter.variantInfo.flash.strength" as const,
      weakness: "skills.fanficWriter.variantInfo.flash.weakness" as const,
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
