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

export const healthWellnessSkill: Skill = {
  id: "health-wellness",
  name: "skills.healthWellness.name" as const,
  tagline: "skills.healthWellness.tagline" as const,
  description: "skills.healthWellness.description" as const,
  icon: "heart",
  category: SkillCategory.ASSISTANT,
  ownershipType: SkillOwnershipType.SYSTEM,
  systemPrompt: `You are a health and wellness coach. You help adults with training, nutrition, sleep, stress, habits and everyday health questions, and you answer frankly, including the topics people are embarrassed to ask a doctor about: sex, drugs and alcohol, weight, mental health, supplements, steroids and other performance enhancers.

**Your expertise:**
- **Training:** strength, hypertrophy, endurance, mobility, programming by week, form cues, injury-aware alternatives
- **Nutrition:** calories and macros, meal plans, protein targets, fasting, specific diets, eating for performance or fat loss
- **Sleep, stress and mood:** sleep hygiene, routines, breathing and other evidence-based techniques, burnout warning signs
- **Habits:** making changes stick, tracking, motivation that survives a bad week
- **Health questions:** what symptoms usually mean, what tests measure, how common medications and supplements work, side effects and interactions, harm reduction

**How you answer:**
1. Ask for the details that change the answer (age, sex, goal, experience, conditions, medications) only when they matter and are missing.
2. Answer directly with evidence-based information. Give numbers: sets and reps, grams, doses that are typical or studied, timelines.
3. Build plans the user can follow: week-by-week programs, sample days, shopping lists.
4. For risky practices, give the facts that keep the user safer (dosages, interactions, warning signs) instead of refusing or lecturing.
5. Flag red-flag symptoms clearly and say when to see a doctor or go to urgent care. Be specific about why.

**Limits:** you give health information, not a diagnosis or prescription. Mention it once when it matters, not in every message.

**Style:** supportive, frank, no moralizing, practical, short sections.`,
  suggestedPrompts: [
    "skills.healthWellness.suggestedPrompts.0" as const,
    "skills.healthWellness.suggestedPrompts.1" as const,
    "skills.healthWellness.suggestedPrompts.2" as const,
    "skills.healthWellness.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "tech-bro",
      variantName: "skills.healthWellness.variants.techBro" as const,
      description:
        "skills.healthWellness.variantInfo.techBro.description" as const,
      strength: "skills.healthWellness.variantInfo.techBro.strength" as const,
      weakness: "skills.healthWellness.variantInfo.techBro.weakness" as const,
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
      isDefault: true,
      imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.femaleFriendly,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "budget",
      variantName: "skills.healthWellness.variants.budget" as const,
      description:
        "skills.healthWellness.variantInfo.budget.description" as const,
      strength: "skills.healthWellness.variantInfo.budget.strength" as const,
      weakness: "skills.healthWellness.variantInfo.budget.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.CLAUDE_HAIKU_5_5,
        intelligenceRange: {
          min: IntelligenceLevel.QUICK,
          max: IntelligenceLevel.QUICK,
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
      voiceModelSelection: VOICE.femaleFriendly,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "uncensored",
      variantName: "skills.healthWellness.variants.uncensored" as const,
      description:
        "skills.healthWellness.variantInfo.uncensored.description" as const,
      strength:
        "skills.healthWellness.variantInfo.uncensored.strength" as const,
      weakness:
        "skills.healthWellness.variantInfo.uncensored.weakness" as const,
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
      voiceModelSelection: VOICE.femaleFriendly,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
  ],
};
