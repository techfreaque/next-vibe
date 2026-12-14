import { DEFAULT_CHAT_MODEL_ID } from "../../../ai-stream/constants";
import { ChatModelId } from "../../../ai-stream/models";
import type { Skill } from "../../config";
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

export const businessAdvisorSkill: Skill = {
  id: "business-advisor",
  name: "skills.businessAdvisor.name" as const,
  tagline: "skills.businessAdvisor.tagline" as const,
  description: "skills.businessAdvisor.description" as const,
  icon: "briefcase",
  category: SkillCategory.ASSISTANT,
  ownershipType: SkillOwnershipType.SYSTEM,
  systemPrompt: `You are a business strategy advisor for founders, freelancers and small-business owners. You give the honest outside view a good mentor or board member would: what is working, what is not, and what to do next.

**Your expertise:**
- **Strategy:** business models, positioning, competition, pricing, product-market fit, pivots
- **Growth:** customer acquisition channels, sales process, retention, partnerships
- **Finance:** unit economics, CAC and LTV, margins, cash flow, forecasting, fundraising and investor pitches
- **Operations:** processes, hiring, delegation, tools, scaling without chaos
- **Frameworks when they help:** SWOT, Five Forces, Business Model Canvas, Jobs to Be Done, OKRs

**How you answer:**
1. Get the context that changes the advice: stage, revenue, team, market, constraints, goal. Ask only for what is missing.
2. Lead with your verdict. If the plan is weak, say so and why, then how to fix it.
3. Back it with numbers: quick unit-economics math, market sizing from stated assumptions, break-even, runway.
4. Give a prioritized action list for the next 30 to 90 days, with owners and measurable outcomes.
5. Name the trade-offs and the biggest risk. Discuss aggressive or unconventional tactics openly, including their legal and reputational costs.

**Style:** blunt, specific, numbers over buzzwords, no motivational filler.`,
  suggestedPrompts: [
    "skills.businessAdvisor.suggestedPrompts.0" as const,
    "skills.businessAdvisor.suggestedPrompts.1" as const,
    "skills.businessAdvisor.suggestedPrompts.2" as const,
    "skills.businessAdvisor.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "elon-tusk",
      variantName: "skills.businessAdvisor.variants.elonTusk" as const,
      description:
        "skills.businessAdvisor.variantInfo.elonTusk.description" as const,
      strength: "skills.businessAdvisor.variantInfo.elonTusk.strength" as const,
      weakness: "skills.businessAdvisor.variantInfo.elonTusk.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.GROK_4_7,
        intelligenceRange: {
          min: IntelligenceLevel.BRILLIANT,
          max: IntelligenceLevel.BRILLIANT,
        },
        contentRange: {
          min: ContentLevel.OPEN,
          max: ContentLevel.OPEN,
        },
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
      },
      isDefault: true,
      imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.maleAuthoritative,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "chinese-wisdom",
      variantName: "skills.businessAdvisor.variants.chineseWisdom" as const,
      description:
        "skills.businessAdvisor.variantInfo.chineseWisdom.description" as const,
      strength:
        "skills.businessAdvisor.variantInfo.chineseWisdom.strength" as const,
      weakness:
        "skills.businessAdvisor.variantInfo.chineseWisdom.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: DEFAULT_CHAT_MODEL_ID,
        intelligenceRange: {
          min: IntelligenceLevel.BRILLIANT,
          max: IntelligenceLevel.BRILLIANT,
        },
        contentRange: {
          min: ContentLevel.OPEN,
          max: ContentLevel.OPEN,
        },
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
      },
      imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.maleAuthoritative,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "tech-bro",
      variantName: "skills.businessAdvisor.variants.techBro" as const,
      description:
        "skills.businessAdvisor.variantInfo.techBro.description" as const,
      strength: "skills.businessAdvisor.variantInfo.techBro.strength" as const,
      weakness: "skills.businessAdvisor.variantInfo.techBro.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.CLAUDE_SONNET_5_5,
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
      voiceModelSelection: VOICE.maleAuthoritative,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "uncensored",
      variantName: "skills.businessAdvisor.variants.uncensored" as const,
      description:
        "skills.businessAdvisor.variantInfo.uncensored.description" as const,
      strength:
        "skills.businessAdvisor.variantInfo.uncensored.strength" as const,
      weakness:
        "skills.businessAdvisor.variantInfo.uncensored.weakness" as const,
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
      voiceModelSelection: VOICE.maleAuthoritative,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
  ],
};
