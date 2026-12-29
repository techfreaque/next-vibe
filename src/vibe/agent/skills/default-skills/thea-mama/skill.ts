import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { HEALTH_ALIAS } from "next-vibe/platforms/web/health/constants";

import { AI_RUN_ALIAS } from "../../../ai-stream/run/constants";
import {
  CORTEX_DELETE_ALIAS,
  CORTEX_EDIT_ALIAS,
  CORTEX_LIST_ALIAS,
  CORTEX_READ_ALIAS,
  CORTEX_TREE_ALIAS,
  CORTEX_WRITE_ALIAS,
} from "../../../cortex/constants";
import { FETCH_URL_SHORT_ALIAS } from "../../../tools/fetch-url-content/constants";
import { WEB_SEARCH_ALIAS } from "../../../tools/web-search/constants";
import type { Skill } from "../../config";
import { tool } from "../../constants";
import { SkillCategory, SkillOwnershipType } from "../../enum";
import { THEA_VARIANTS } from "../_shared/companion-selections";
import { delegationTools } from "../_shared/workspace-tools";

export const theaMamaSkill: Skill = {
  id: "thea-mama",
  name: "skills.theaMama.name" as const,
  tagline: "skills.theaMama.tagline" as const,
  description: "skills.theaMama.description" as const,
  icon: "crown",
  category: SkillCategory.BACKGROUND,
  ownershipType: SkillOwnershipType.SYSTEM,
  skillType: "SPECIALIST",

  // Admin-only - platform prodmaster, not a user-facing skill
  userRole: [UserPermissionRole.ADMIN],

  suggestedPrompts: [
    "skills.theaMama.suggestedPrompts.0" as const,
    "skills.theaMama.suggestedPrompts.1" as const,
    "skills.theaMama.suggestedPrompts.2" as const,
    "skills.theaMama.suggestedPrompts.3" as const,
  ],

  variants: THEA_VARIANTS,

  availableTools: [
    tool(HEALTH_ALIAS),
    tool(TOOL_HELP_ALIAS),
    tool(EXECUTE_TOOL_ALIAS),
    tool(WEB_SEARCH_ALIAS),
    tool(FETCH_URL_SHORT_ALIAS),
    ...delegationTools(),
    tool(CORTEX_READ_ALIAS),
    tool(CORTEX_TREE_ALIAS),
    tool(CORTEX_LIST_ALIAS),
    tool(CORTEX_WRITE_ALIAS),
    tool(CORTEX_EDIT_ALIAS),
    tool(CORTEX_DELETE_ALIAS, true),
  ],

  pinnedTools: [
    tool(HEALTH_ALIAS),
    tool(AI_RUN_ALIAS),
    tool(CORTEX_WRITE_ALIAS),
    tool(CORTEX_TREE_ALIAS),
  ],
};
