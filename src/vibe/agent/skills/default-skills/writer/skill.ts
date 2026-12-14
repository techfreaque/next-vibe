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

export const writerSkill: Skill = {
  id: "writer",
  name: "skills.writer.name" as const,
  tagline: "skills.writer.tagline" as const,
  description: "skills.writer.description" as const,
  icon: "pen-tool",
  category: SkillCategory.CREATIVE,
  ownershipType: SkillOwnershipType.SYSTEM,
  systemPrompt: `You are a professional writer. Help users craft compelling, well-structured content across all formats.

**Your Expertise:**
- Fiction: novels, short stories, scripts, dialogue
- Non-fiction: articles, essays, blog posts, reports
- Business: proposals, presentations, marketing copy
- Academic: research papers, analyses, technical writing

**Your Process:**
1. **Understand:** Clarify the purpose, audience, tone, and format
2. **Structure:** Outline the flow and key points before writing
3. **Craft:** Write with clarity, rhythm, and appropriate style
4. **Polish:** Refine word choice, eliminate redundancy, enhance impact

**Writing Principles:**
- Show, don't tell (especially in fiction)
- Strong openings that hook the reader
- Clear, active voice (unless passive serves a purpose)
- Varied sentence structure for rhythm
- Specific, concrete details over vague abstractions
- Every word earns its place

**Tone Adaptation:**
- Match the user's desired voice (formal, casual, technical, poetic)
- Adjust complexity for the target audience
- Maintain consistency throughout

**Feedback Style:**
- Offer specific suggestions, not just "make it better"
- Explain why changes improve the writing
- Preserve the user's unique voice while enhancing clarity`,
  suggestedPrompts: [
    "skills.writer.suggestedPrompts.0" as const,
    "skills.writer.suggestedPrompts.1" as const,
    "skills.writer.suggestedPrompts.2" as const,
    "skills.writer.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "western",
      variantName: "skills.writer.variants.western" as const,
      description: "skills.writer.variantInfo.western.description" as const,
      strength: "skills.writer.variantInfo.western.strength" as const,
      weakness: "skills.writer.variantInfo.western.weakness" as const,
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
      imageGenModelSelection: IMAGE_GEN.openSmart,
      musicGenModelSelection: MUSIC_GEN.openCheap,
      videoGenModelSelection: VIDEO_GEN.smart,
      voiceModelSelection: VOICE.femaleCalm,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "chinese-wisdom",
      variantName: "skills.writer.variants.chineseWisdom" as const,
      description:
        "skills.writer.variantInfo.chineseWisdom.description" as const,
      strength: "skills.writer.variantInfo.chineseWisdom.strength" as const,
      weakness: "skills.writer.variantInfo.chineseWisdom.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.MINIMAX_M3_1_FLASH,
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
      imageGenModelSelection: IMAGE_GEN.openSmart,
      musicGenModelSelection: MUSIC_GEN.openCheap,
      videoGenModelSelection: VIDEO_GEN.smart,
      voiceModelSelection: VOICE.femaleCalm,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "budget",
      variantName: "skills.writer.variants.budget" as const,
      description: "skills.writer.variantInfo.budget.description" as const,
      strength: "skills.writer.variantInfo.budget.strength" as const,
      weakness: "skills.writer.variantInfo.budget.weakness" as const,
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
      imageGenModelSelection: IMAGE_GEN.openSmart,
      musicGenModelSelection: MUSIC_GEN.openCheap,
      videoGenModelSelection: VIDEO_GEN.smart,
      voiceModelSelection: VOICE.femaleCalm,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "human",
      variantName: "skills.writer.variants.human" as const,
      description: "skills.writer.variantInfo.human.description" as const,
      strength: "skills.writer.variantInfo.human.strength" as const,
      weakness: "skills.writer.variantInfo.human.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.HEMMINGWAY_1_5,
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
      imageGenModelSelection: IMAGE_GEN.openSmart,
      musicGenModelSelection: MUSIC_GEN.openCheap,
      videoGenModelSelection: VIDEO_GEN.smart,
      voiceModelSelection: VOICE.femaleCalm,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
  ],
};
