import type { Skill } from "../../config";
import { SkillCategory, SkillOwnershipType } from "../../enum";
import { THEA_VARIANTS } from "../_shared/companion-selections";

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

  variants: THEA_VARIANTS,
};
