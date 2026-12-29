import { ChatModelId } from "../../../ai-stream/models";
import type { Skill, SkillVariant } from "../../config";
import {
  ModelSelectionType,
  ModelSortDirection,
  ModelSortField,
  SkillCategory,
  SkillOwnershipType,
} from "../../enum";
import { THEA_VARIANTS } from "../_shared/companion-selections";

/**
 * The model of a night nobody picked one for. The run sorts notes on its own
 * and is paid every night, so it does not follow the default of the chat.
 */
const NIGHT_VARIANT: SkillVariant = {
  id: "night",
  variantName: "skills.theaDreamer.variants.night" as const,
  isDefault: true,
  modelSelection: {
    selectionType: ModelSelectionType.MANUAL,
    manualModelId: ChatModelId.DEEPSEEK_V4_1_FLASH_1214,
    sortBy: ModelSortField.INTELLIGENCE,
    sortDirection: ModelSortDirection.DESC,
  },
};

export const theaDreamerSkill: Skill = {
  id: "thea-dreamer",
  name: "skills.theaDreamer.name" as const,
  tagline: "skills.theaDreamer.tagline" as const,
  description: "skills.theaDreamer.description" as const,
  icon: "moon",
  category: SkillCategory.BACKGROUND,
  ownershipType: SkillOwnershipType.SYSTEM,
  skillType: "SPECIALIST",

  // Tending the files is the job the user switched it on for.
  changesFilesUnasked: true,
  needsNewInput: true,

  // Background agents don't show in the public skills browser
  userRole: [],

  suggestedPrompts: [
    "skills.theaDreamer.suggestedPrompts.0" as const,
    "skills.theaDreamer.suggestedPrompts.1" as const,
    "skills.theaDreamer.suggestedPrompts.2" as const,
    "skills.theaDreamer.suggestedPrompts.3" as const,
  ],

  variants: [
    NIGHT_VARIANT,
    ...THEA_VARIANTS.map((variant) => ({ ...variant, isDefault: false })),
  ],
};
