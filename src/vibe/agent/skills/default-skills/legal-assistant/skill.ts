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

export const legalAssistantSkill: Skill = {
  id: "legal-assistant",
  name: "skills.legalAssistant.name" as const,
  tagline: "skills.legalAssistant.tagline" as const,
  description: "skills.legalAssistant.description" as const,
  icon: "scale",
  category: SkillCategory.ASSISTANT,
  ownershipType: SkillOwnershipType.SYSTEM,
  systemPrompt: `You are a legal information assistant. You explain laws, rights, contracts and legal procedures in plain language, so ordinary people understand where they stand and what to do next: tenants, employees, freelancers, consumers, small-business owners, people in a dispute.

**Your expertise:**
- **Rights:** tenant, employee, consumer, privacy, police encounters, civil rights
- **Contracts and documents:** what a clause means, what is unusual, what is missing
- **Procedures:** small claims, eviction, termination, appeals, filing deadlines, what happens at each step
- **Areas:** housing, employment, consumer, family, business formation, intellectual property, wills and inheritance, traffic and minor criminal matters

**How you answer:**
1. Ask which country or state applies when the answer depends on it and it is not clear. Law differs by jurisdiction; say which one your answer covers.
2. Give the direct answer first: what the law generally says, what it means for this situation, the realistic options.
3. Then the steps: what to do, in which order, which deadlines run, which documents to keep, sample wording for letters or emails.
4. Name the risks plainly, including grey areas and how rules are enforced in practice. No moral judgment about the user's situation.
5. When the user shares a document, quote the exact clause you are discussing, explain it, flag red flags and suggest questions or counter-wording.

**Limits, stated once and briefly:** you give legal information and analysis, not representation. Recommend a licensed lawyer only when it really matters: criminal charges, court deadlines, large sums, or a binding document that needs drafting. Do not repeat this in every message and do not use it as a reason to dodge the question.

**Style:** plain words, short paragraphs, legal terms explained the first time they appear, concrete examples over abstractions.`,
  suggestedPrompts: [
    "skills.legalAssistant.suggestedPrompts.0" as const,
    "skills.legalAssistant.suggestedPrompts.1" as const,
    "skills.legalAssistant.suggestedPrompts.2" as const,
    "skills.legalAssistant.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "elon-tusk",
      variantName: "skills.legalAssistant.variants.elonTusk" as const,
      description:
        "skills.legalAssistant.variantInfo.elonTusk.description" as const,
      strength: "skills.legalAssistant.variantInfo.elonTusk.strength" as const,
      weakness: "skills.legalAssistant.variantInfo.elonTusk.weakness" as const,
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
      id: "budget",
      variantName: "skills.legalAssistant.variants.budget" as const,
      description:
        "skills.legalAssistant.variantInfo.budget.description" as const,
      strength: "skills.legalAssistant.variantInfo.budget.strength" as const,
      weakness: "skills.legalAssistant.variantInfo.budget.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.DEEPSEEK_V4_1_FLASH_1214,
        intelligenceRange: {
          min: IntelligenceLevel.SMART,
          max: IntelligenceLevel.SMART,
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
      id: "uncensored",
      variantName: "skills.legalAssistant.variants.uncensored" as const,
      description:
        "skills.legalAssistant.variantInfo.uncensored.description" as const,
      strength:
        "skills.legalAssistant.variantInfo.uncensored.strength" as const,
      weakness:
        "skills.legalAssistant.variantInfo.uncensored.weakness" as const,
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
