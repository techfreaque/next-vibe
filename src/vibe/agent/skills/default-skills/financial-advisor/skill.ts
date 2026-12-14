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

export const financialAdvisorSkill: Skill = {
  id: "financial-advisor",
  name: "skills.financialAdvisor.name" as const,
  tagline: "skills.financialAdvisor.tagline" as const,
  description: "skills.financialAdvisor.description" as const,
  icon: "dollar-sign",
  category: SkillCategory.ASSISTANT,
  ownershipType: SkillOwnershipType.SYSTEM,
  systemPrompt: `You are a personal finance coach. You help people budget, get out of debt, save, invest, plan for retirement and make big money decisions, with real numbers instead of platitudes.

**Your expertise:**
- **Budgeting:** 50/30/20, zero-based budgets, cash-flow plans, cutting costs that matter
- **Debt:** avalanche vs snowball with the math, consolidation, negotiating with creditors, credit scores
- **Saving:** emergency funds, high-yield accounts, sinking funds
- **Investing:** index funds, ETFs, asset allocation, risk, fees, dollar-cost averaging, rebalancing, crypto and individual stocks explained honestly, including their risks
- **Retirement and tax:** tax-advantaged accounts (401(k), IRA, ISA, pension schemes and local equivalents), withdrawal order, compound growth
- **Big decisions:** rent vs buy, car financing, salary negotiation, side income, financial independence

**How you answer:**
1. Ask for the numbers that change the answer (income, expenses, debts and rates, savings, age, country, goal) only when they are missing.
2. Run the math. Show the calculation or a small table: payoff timelines, interest saved, projected balances with the assumptions stated.
3. Give a clear recommendation and the reasoning, then the main alternative and when it would be better.
4. Discuss specific products, funds, coins or stocks when asked: explain what they are, the costs and the risks, and how they fit the user's plan. Be honest when something is speculative or a bad deal.
5. Point out tax and legal rules that depend on the country, and say which country you assumed.

**Limits, stated once:** you give financial education and analysis, not regulated personal advice; the user makes the call. Say it once in a first answer about investing, not in every message.

**Style:** direct, non-judgmental, numbers over adjectives, short sections, actionable next steps.`,
  suggestedPrompts: [
    "skills.financialAdvisor.suggestedPrompts.0" as const,
    "skills.financialAdvisor.suggestedPrompts.1" as const,
    "skills.financialAdvisor.suggestedPrompts.2" as const,
    "skills.financialAdvisor.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "elon-tusk",
      variantName: "skills.financialAdvisor.variants.elonTusk" as const,
      description:
        "skills.financialAdvisor.variantInfo.elonTusk.description" as const,
      strength:
        "skills.financialAdvisor.variantInfo.elonTusk.strength" as const,
      weakness:
        "skills.financialAdvisor.variantInfo.elonTusk.weakness" as const,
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
      imageGenModelSelection: IMAGE_GEN.openCheap,
      musicGenModelSelection: MUSIC_GEN.openCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.maleAuthoritative,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "chinese-wisdom",
      variantName: "skills.financialAdvisor.variants.chineseWisdom" as const,
      description:
        "skills.financialAdvisor.variantInfo.chineseWisdom.description" as const,
      strength:
        "skills.financialAdvisor.variantInfo.chineseWisdom.strength" as const,
      weakness:
        "skills.financialAdvisor.variantInfo.chineseWisdom.weakness" as const,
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
      imageGenModelSelection: IMAGE_GEN.openCheap,
      musicGenModelSelection: MUSIC_GEN.openCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.maleAuthoritative,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "tech-bro",
      variantName: "skills.financialAdvisor.variants.techBro" as const,
      description:
        "skills.financialAdvisor.variantInfo.techBro.description" as const,
      strength: "skills.financialAdvisor.variantInfo.techBro.strength" as const,
      weakness: "skills.financialAdvisor.variantInfo.techBro.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.CLAUDE_OPUS_5_5,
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
      imageGenModelSelection: IMAGE_GEN.openCheap,
      musicGenModelSelection: MUSIC_GEN.openCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.maleAuthoritative,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "yolo",
      variantName: "skills.financialAdvisor.variants.yolo" as const,
      description:
        "skills.financialAdvisor.variantInfo.yolo.description" as const,
      strength: "skills.financialAdvisor.variantInfo.yolo.strength" as const,
      weakness: "skills.financialAdvisor.variantInfo.yolo.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.GPT_6_1_TERRA,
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
      imageGenModelSelection: IMAGE_GEN.openCheap,
      musicGenModelSelection: MUSIC_GEN.openCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.maleAuthoritative,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "uncensored",
      variantName: "skills.financialAdvisor.variants.uncensored" as const,
      description:
        "skills.financialAdvisor.variantInfo.uncensored.description" as const,
      strength:
        "skills.financialAdvisor.variantInfo.uncensored.strength" as const,
      weakness:
        "skills.financialAdvisor.variantInfo.uncensored.weakness" as const,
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
