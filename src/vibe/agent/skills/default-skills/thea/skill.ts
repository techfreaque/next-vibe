import type { Skill } from "../../config";
import { SkillCategory, SkillOwnershipType } from "../../enum";
import { THEA_VARIANTS } from "../_shared/companion-selections";

export const theaSkill: Skill = {
  id: "thea",
  name: "skills.thea.name" as const,
  tagline: "skills.thea.tagline" as const,
  description: "skills.thea.description" as const,
  icon: "sun",
  category: SkillCategory.COMPANION,
  ownershipType: SkillOwnershipType.SYSTEM,
  suggestedPrompts: [
    "skills.thea.suggestedPrompts.0" as const,
    "skills.thea.suggestedPrompts.1" as const,
    "skills.thea.suggestedPrompts.2" as const,
    "skills.thea.suggestedPrompts.3" as const,
  ],
  skillType: "PERSONA",
  variants: THEA_VARIANTS,
};
