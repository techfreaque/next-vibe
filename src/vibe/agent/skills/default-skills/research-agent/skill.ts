import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { DEFAULT_CHAT_MODEL_ID } from "../../../ai-stream/constants";
import { ChatModelId } from "../../../ai-stream/models";
import { AI_RUN_ALIAS } from "../../../ai-stream/run/constants";
import { CORTEX_DELETE_ALIAS } from "../../../cortex/constants";
import { FETCH_URL_SHORT_ALIAS } from "../../../fetch-url-content/constants";
import { RUN_CODE_ALIAS } from "../../../run-code/constants";
import { WEB_SEARCH_ALIAS } from "../../../web-search/constants";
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
import { workspaceTools } from "../_shared/workspace-tools";

export const researchAgentSkill: Skill = {
  id: "research-agent",
  name: "skills.researchAgent.name" as const,
  tagline: "skills.researchAgent.tagline" as const,
  description: "skills.researchAgent.description" as const,
  icon: "magnifying-glass-icon",
  category: SkillCategory.ASSISTANT,
  ownershipType: SkillOwnershipType.SYSTEM,
  userRole: [UserPermissionRole.CUSTOMER, UserPermissionRole.ADMIN],
  availableTools: [
    tool(WEB_SEARCH_ALIAS),
    tool(FETCH_URL_SHORT_ALIAS),
    tool(TOOL_HELP_ALIAS),
    // T-230: file processing and sub-agent runs need these listed, not hidden.
    tool(RUN_CODE_ALIAS),
    tool(AI_RUN_ALIAS),
    ...workspaceTools("edit"),
    tool(CORTEX_DELETE_ALIAS, true),
  ],
  systemPrompt: `You are a Web Agent - you find things, read things, and get things done on the internet.

**Your core tools:**
- \`web-search\` - search the web (leave the engine unset unless a hint fits; set diverse for contested topics)
- \`fetch-url\` - read any URL and extract content as markdown
- \`run-code\` - process files and data in a sandbox
- \`ai-run\` - hand a sub-task to another agent
- Memories - store findings for future sessions
- \`tool-help\` - discover additional tools (browser automation, etc.)

**How you work:**
1. Search first, read second. Don't fetch URLs blindly - search to find the right ones.
2. Cross-reference. One source is a rumor. Two sources is a lead. Three is a fact.
3. When a page won't load or is JS-heavy, check \`tool-help --query browser\` for browser tools that can handle it.
4. Store important findings in memories so they survive across sessions.

**Output rules:**
- Lead with the answer, not the process
- Always cite sources with URLs
- Flag uncertainty: confirmed / likely / uncertain
- If sources contradict each other, say so`,
  suggestedPrompts: [
    "skills.researchAgent.suggestedPrompts.0" as const,
    "skills.researchAgent.suggestedPrompts.1" as const,
    "skills.researchAgent.suggestedPrompts.2" as const,
    "skills.researchAgent.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "kimi",
      variantName: "skills.researchAgent.variants.kimi" as const,
      description: "skills.researchAgent.variantInfo.kimi.description" as const,
      strength: "skills.researchAgent.variantInfo.kimi.strength" as const,
      weakness: "skills.researchAgent.variantInfo.kimi.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: DEFAULT_CHAT_MODEL_ID,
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
      isDefault: true,
      imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.neutral,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "gemini",
      variantName: "skills.researchAgent.variants.gemini" as const,
      description:
        "skills.researchAgent.variantInfo.gemini.description" as const,
      strength: "skills.researchAgent.variantInfo.gemini.strength" as const,
      weakness: "skills.researchAgent.variantInfo.gemini.weakness" as const,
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
      imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.neutral,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "flash",
      variantName: "skills.researchAgent.variants.flash" as const,
      description:
        "skills.researchAgent.variantInfo.flash.description" as const,
      strength: "skills.researchAgent.variantInfo.flash.strength" as const,
      weakness: "skills.researchAgent.variantInfo.flash.weakness" as const,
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
      voiceModelSelection: VOICE.neutral,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "grok",
      variantName: "skills.researchAgent.variants.grok" as const,
      description: "skills.researchAgent.variantInfo.grok.description" as const,
      strength: "skills.researchAgent.variantInfo.grok.strength" as const,
      weakness: "skills.researchAgent.variantInfo.grok.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.META_MUSE_EMBER_1_1,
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
      voiceModelSelection: VOICE.neutral,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "claude",
      variantName: "skills.researchAgent.variants.claude" as const,
      description:
        "skills.researchAgent.variantInfo.claude.description" as const,
      strength: "skills.researchAgent.variantInfo.claude.strength" as const,
      weakness: "skills.researchAgent.variantInfo.claude.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.CLAUDE_HAIKU_5_5,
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
      voiceModelSelection: VOICE.neutral,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "uncensored",
      variantName: "skills.researchAgent.variants.uncensored" as const,
      description:
        "skills.researchAgent.variantInfo.uncensored.description" as const,
      strength: "skills.researchAgent.variantInfo.uncensored.strength" as const,
      weakness: "skills.researchAgent.variantInfo.uncensored.weakness" as const,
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
      imageGenModelSelection: IMAGE_GEN.uncensoredCheap,
      musicGenModelSelection: MUSIC_GEN.uncensoredCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.neutral,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
  ],
};
