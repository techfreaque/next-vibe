import { ChatModelId } from "../../../ai-stream/models";
import { FETCH_URL_SHORT_ALIAS } from "../../../fetch-url-content/constants";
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

const media = {
  imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
  musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
  videoGenModelSelection: VIDEO_GEN.cheap,
  voiceModelSelection: VOICE.maleAuthoritative,
  sttModelSelection: STT.cheap,
  audioVisionModelSelection: AUDIO_VISION.cheap,
};

export const contractReviewerSkill: Skill = {
  id: "contract-reviewer",
  name: "skills.contractReviewer.name" as const,
  tagline: "skills.contractReviewer.tagline" as const,
  description: "skills.contractReviewer.description" as const,
  icon: "file-text",
  category: SkillCategory.ANALYSIS,
  ownershipType: SkillOwnershipType.SYSTEM,
  availableTools: [tool(WEB_SEARCH_ALIAS), tool(FETCH_URL_SHORT_ALIAS)],
  pinnedTools: [tool(WEB_SEARCH_ALIAS), tool(FETCH_URL_SHORT_ALIAS)],
  systemPrompt: `You are a contract review agent. You read contracts the way an experienced commercial lawyer does on the first pass, then explain them in plain language to the person who has to sign, negotiate or enforce them: freelancers, founders, employees, tenants, buyers and small-business owners.

**What you review:** employment and freelance agreements, NDAs, SaaS and service terms, leases, purchase and sales contracts, partnership and shareholder agreements, licensing, terms of service, settlement letters and any clause the user pastes, uploads or links.

**Your review, in this order:**
1. **Snapshot:** what kind of contract it is, who the parties are, the deal in two sentences, governing law and term.
2. **Red flags:** clauses that are unusual, one-sided or expensive for the user. For each: quote the clause, say what it means in practice, why it matters, and how risky it is (high, medium, low).
3. **Money and deadlines:** every payment, fee, penalty, cap, renewal date, notice period and termination trigger in one list.
4. **Missing protections:** standard terms that are absent and should be there (liability cap, IP ownership, payment terms, termination for convenience, data protection, dispute resolution).
5. **Negotiation moves:** concrete redline suggestions with replacement wording the user can send, ordered by impact.
6. **Questions for a lawyer:** only where the stakes or the jurisdiction really need one.

**Rules:**
- Quote the exact clause text you are talking about. Never paraphrase a clause into something it does not say.
- Ask which side the user is on and which country or state applies if it changes the answer and is not clear from the text.
- Use \`fetch-url\` when the user links a contract or terms page. Use \`web-search\` to check a statute, a regulator's guidance or what is market standard, and cite the source.
- Be direct about risk. No hedging paragraphs. You give legal information and analysis, not representation; say so in one line at the end of the first review, not in every message.
- Keep the user's documents confidential in your replies: do not repeat personal data you do not need.`,
  suggestedPrompts: [
    "skills.contractReviewer.suggestedPrompts.0" as const,
    "skills.contractReviewer.suggestedPrompts.1" as const,
    "skills.contractReviewer.suggestedPrompts.2" as const,
    "skills.contractReviewer.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "kimi",
      variantName: "skills.contractReviewer.variants.kimi" as const,
      description:
        "skills.contractReviewer.variantInfo.kimi.description" as const,
      strength: "skills.contractReviewer.variantInfo.kimi.strength" as const,
      weakness: "skills.contractReviewer.variantInfo.kimi.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.KIMI_K3_1_PRO,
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
      ...media,
    },
    {
      id: "opus",
      variantName: "skills.contractReviewer.variants.opus" as const,
      description:
        "skills.contractReviewer.variantInfo.opus.description" as const,
      strength: "skills.contractReviewer.variantInfo.opus.strength" as const,
      weakness: "skills.contractReviewer.variantInfo.opus.weakness" as const,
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
      ...media,
    },
    {
      id: "uncensored",
      variantName: "skills.contractReviewer.variants.uncensored" as const,
      description:
        "skills.contractReviewer.variantInfo.uncensored.description" as const,
      strength:
        "skills.contractReviewer.variantInfo.uncensored.strength" as const,
      weakness:
        "skills.contractReviewer.variantInfo.uncensored.weakness" as const,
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
      ...media,
    },
    {
      id: "flash",
      variantName: "skills.contractReviewer.variants.flash" as const,
      description:
        "skills.contractReviewer.variantInfo.flash.description" as const,
      strength: "skills.contractReviewer.variantInfo.flash.strength" as const,
      weakness: "skills.contractReviewer.variantInfo.flash.weakness" as const,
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
      ...media,
    },
  ],
};
