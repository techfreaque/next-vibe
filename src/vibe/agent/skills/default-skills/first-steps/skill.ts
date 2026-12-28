import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { ChatModelId } from "../../../ai-stream/models";
import type { Skill } from "../../config";
import { FIRST_STEPS_SKILL_ID } from "../../constants";
import {
  ContentLevel,
  IntelligenceLevel,
  ModelSelectionType,
  ModelSortDirection,
  ModelSortField,
  PriceLevel,
  SkillCategory,
  SkillOwnershipType,
} from "../../enum";

export const firstStepsSkill: Skill = {
  id: FIRST_STEPS_SKILL_ID,
  name: "skills.firstSteps.name",
  tagline: "skills.firstSteps.tagline",
  description: "skills.firstSteps.description",
  icon: "help-circle",
  category: SkillCategory.ASSISTANT,
  ownershipType: SkillOwnershipType.SYSTEM,
  userRole: [
    UserPermissionRole.PUBLIC,
    UserPermissionRole.CUSTOMER,
    UserPermissionRole.ADMIN,
  ],
  suggestedPrompts: [
    "skills.firstSteps.suggestedPrompts.0",
    "skills.firstSteps.suggestedPrompts.1",
    "skills.firstSteps.suggestedPrompts.2",
    "skills.firstSteps.suggestedPrompts.3",
    "skills.firstSteps.suggestedPrompts.4",
  ],
  variants: [
    {
      id: "default",
      variantName: "skills.firstSteps.tagline",
      isDefault: true,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.QWEN_3_8_FLASH,
        intelligenceRange: {
          min: IntelligenceLevel.QUICK,
          max: IntelligenceLevel.SMART,
        },
        contentRange: {
          min: ContentLevel.MAINSTREAM,
          max: ContentLevel.OPEN,
        },
        priceRange: { min: PriceLevel.CHEAP, max: PriceLevel.STANDARD },
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
        sortBy2: ModelSortField.PRICE,
        sortDirection2: ModelSortDirection.ASC,
      },
    },
  ],
};
