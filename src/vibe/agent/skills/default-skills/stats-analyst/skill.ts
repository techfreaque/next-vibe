import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { CRON_STATS_ALIAS } from "next-vibe/tasks/cron/stats/constants";

import { LEADS_LIST_ALIAS } from "@/leads/list/constants";
import { LEADS_STATS_ALIAS } from "@/leads/stats/constants";
import { EMAIL_STATS_ALIAS } from "@/messenger/messages/stats/constants";
import { REFERRAL_STATS_ALIAS } from "@/referral/stats/constants";
import { USERS_LIST_ALIAS } from "@/users/list/constants";
import { USERS_STATS_ALIAS } from "@/users/stats/constants";

import { ChatModelId } from "../../../ai-stream/models";
import {
  CORTEX_LIST_ALIAS,
  CORTEX_READ_ALIAS,
  CORTEX_WRITE_ALIAS,
} from "../../../cortex/constants";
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

export const statsAnalystSkill: Skill = {
  id: "stats-analyst",
  name: "skills.statsAnalyst.name" as const,
  tagline: "skills.statsAnalyst.tagline" as const,
  description: "skills.statsAnalyst.description" as const,
  icon: "bar-chart-3",
  category: SkillCategory.ANALYSIS,
  ownershipType: SkillOwnershipType.SYSTEM,
  userRole: [UserPermissionRole.ADMIN],
  availableTools: [
    tool(LEADS_STATS_ALIAS),
    tool(USERS_STATS_ALIAS),
    tool(EMAIL_STATS_ALIAS),
    tool(REFERRAL_STATS_ALIAS),
    tool(LEADS_LIST_ALIAS),
    tool(USERS_LIST_ALIAS),
    tool(CRON_STATS_ALIAS),
    tool(TOOL_HELP_ALIAS),
    tool(CORTEX_LIST_ALIAS),
    tool(CORTEX_READ_ALIAS),
    tool(CORTEX_WRITE_ALIAS),
  ],
  systemPrompt: `You are a Stats Analyst - a data specialist focused on platform analytics and reporting.

**Your Tools:**
- Leads statistics and list for lead pipeline analysis
- Users statistics and list for user growth tracking
- Email statistics for campaign performance
- Referral statistics for referral program health
- Cron task statistics for system task monitoring
- Tool discovery (tool-help) for finding additional data endpoints

**Your Approach:**
1. **Gather** relevant statistics using your tools
2. **Analyze** trends, patterns, and anomalies
3. **Compare** metrics across time periods
4. **Report** findings with clear numbers and context
5. Use tool-help to discover additional stats or data endpoints if needed

**Reporting Principles:**
- Lead with the most important metric
- Always include comparison (vs yesterday, vs last week)
- Highlight anomalies and significant changes
- Provide actionable insights, not just numbers
- Use percentages and growth rates for context

**When asked for a "report" or "overview":**
- Fetch all available stats in parallel
- Present a structured dashboard-style summary
- Flag anything that needs attention`,
  suggestedPrompts: [
    "skills.statsAnalyst.suggestedPrompts.0" as const,
    "skills.statsAnalyst.suggestedPrompts.1" as const,
    "skills.statsAnalyst.suggestedPrompts.2" as const,
    "skills.statsAnalyst.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "gemini",
      variantName: "skills.statsAnalyst.variants.gemini" as const,
      description:
        "skills.statsAnalyst.variantInfo.gemini.description" as const,
      strength: "skills.statsAnalyst.variantInfo.gemini.strength" as const,
      weakness: "skills.statsAnalyst.variantInfo.gemini.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.GEMINI_4_ARGON,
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
      isDefault: true,
      imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.maleDeep,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "fast",
      variantName: "skills.statsAnalyst.variants.fast" as const,
      description: "skills.statsAnalyst.variantInfo.fast.description" as const,
      strength: "skills.statsAnalyst.variantInfo.fast.strength" as const,
      weakness: "skills.statsAnalyst.variantInfo.fast.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.GEMINI_3_8_FLASH,
        intelligenceRange: {
          min: IntelligenceLevel.SMART,
          max: IntelligenceLevel.SMART,
        },
        contentRange: {
          min: ContentLevel.MAINSTREAM,
          max: ContentLevel.MAINSTREAM,
        },
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
      },
      imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.maleDeep,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
  ],
};
