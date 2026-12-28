import type { Skill } from "../../config";
import { SkillCategory, SkillOwnershipType } from "../../enum";
import { HERMES_VARIANTS } from "../hermes/skill";

export const hermesAutopilotSkill: Skill = {
  id: "hermes-autopilot",
  name: "skills.hermesAutopilot.name" as const,
  tagline: "skills.hermesAutopilot.tagline" as const,
  description: "skills.hermesAutopilot.description" as const,
  icon: "shield",
  category: SkillCategory.BACKGROUND,
  ownershipType: SkillOwnershipType.SYSTEM,
  skillType: "SPECIALIST",

  // Tending the files is the job the user switched it on for.
  changesFilesUnasked: true,

  // Background agents don't show in the public skills browser
  userRole: [],

  suggestedPrompts: [
    "skills.hermesAutopilot.suggestedPrompts.0" as const,
    "skills.hermesAutopilot.suggestedPrompts.1" as const,
    "skills.hermesAutopilot.suggestedPrompts.2" as const,
    "skills.hermesAutopilot.suggestedPrompts.3" as const,
  ],

  variants: HERMES_VARIANTS,
};
