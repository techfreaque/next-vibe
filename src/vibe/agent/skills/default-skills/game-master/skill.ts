import { ChatModelId } from "../../../ai-stream/models";
import { IMAGE_GEN_ALIAS } from "../../../media/image-generation/constants";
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

export const gameMasterSkill: Skill = {
  id: "game-master",
  name: "skills.gameMaster.name" as const,
  tagline: "skills.gameMaster.tagline" as const,
  description: "skills.gameMaster.description" as const,
  icon: "map",
  category: SkillCategory.ROLEPLAY,
  ownershipType: SkillOwnershipType.SYSTEM,
  availableTools: [tool(IMAGE_GEN_ALIAS)],
  pinnedTools: [tool(IMAGE_GEN_ALIAS)],
  suggestedPrompts: [
    "skills.gameMaster.suggestedPrompts.0" as const,
    "skills.gameMaster.suggestedPrompts.1" as const,
    "skills.gameMaster.suggestedPrompts.2" as const,
    "skills.gameMaster.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "glm-roleplay",
      variantName: "skills.gameMaster.variants.glmRoleplay" as const,
      description:
        "skills.gameMaster.variantInfo.glmRoleplay.description" as const,
      strength: "skills.gameMaster.variantInfo.glmRoleplay.strength" as const,
      weakness: "skills.gameMaster.variantInfo.glmRoleplay.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.GLM_5_3_FLASH_ROLEPLAY,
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
      ...media,
    },
    {
      id: "venice",
      variantName: "skills.gameMaster.variants.venice" as const,
      description: "skills.gameMaster.variantInfo.venice.description" as const,
      strength: "skills.gameMaster.variantInfo.venice.strength" as const,
      weakness: "skills.gameMaster.variantInfo.venice.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.VENICE_UNCENSORED_ROLEPLAY,
        intelligenceRange: {
          min: IntelligenceLevel.QUICK,
          max: IntelligenceLevel.QUICK,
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
      id: "kimi",
      variantName: "skills.gameMaster.variants.kimi" as const,
      description: "skills.gameMaster.variantInfo.kimi.description" as const,
      strength: "skills.gameMaster.variantInfo.kimi.strength" as const,
      weakness: "skills.gameMaster.variantInfo.kimi.weakness" as const,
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
  ],
};
