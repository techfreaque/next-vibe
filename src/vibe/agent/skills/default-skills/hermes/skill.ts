import { DEFAULT_CHAT_MODEL_ID } from "../../../ai-stream/constants";
import { ChatModelId } from "../../../ai-stream/models";
import { LONG_WORK_COMPACT_TRIGGER } from "../../../ai-stream/repository/core/constants";
import type { Skill, SkillVariant } from "../../config";
import {
  ContentLevel,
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

export const HERMES_VARIANTS: SkillVariant[] = [
  {
    id: "cheap",
    variantName: "enums.intelligence.smart" as const,
    description: "skills.hermes.variantInfo.cheap.description" as const,
    strength: "skills.hermes.variantInfo.cheap.strength" as const,
    weakness: "skills.hermes.variantInfo.cheap.weakness" as const,
    modelSelection: {
      selectionType: ModelSelectionType.MANUAL,
      manualModelId: DEFAULT_CHAT_MODEL_ID,
      sortBy: ModelSortField.INTELLIGENCE,
      sortDirection: ModelSortDirection.DESC,
      sortBy2: ModelSortField.PRICE,
      sortDirection2: ModelSortDirection.ASC,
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
    id: "uncensored",
    variantName: "skills.hermes.variants.uncensored" as const,
    description: "skills.hermes.variantInfo.uncensored.description" as const,
    strength: "skills.hermes.variantInfo.uncensored.strength" as const,
    weakness: "skills.hermes.variantInfo.uncensored.weakness" as const,
    modelSelection: {
      selectionType: ModelSelectionType.MANUAL,
      manualModelId: ChatModelId.UNCENSORED_LM_V1_2,
      contentRange: {
        min: ContentLevel.UNCENSORED,
        max: ContentLevel.UNCENSORED,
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
  {
    // The Hacker mode on a cheaper uncensored model with reliable tool calls.
    id: "hacker-cheap",
    variantName: "skills.hermes.variants.hackerCheap" as const,
    description: "skills.hermes.variantInfo.hackerCheap.description" as const,
    strength: "skills.hermes.variantInfo.hackerCheap.strength" as const,
    weakness: "skills.hermes.variantInfo.hackerCheap.weakness" as const,
    compactTrigger: LONG_WORK_COMPACT_TRIGGER,
    modelSelection: {
      selectionType: ModelSelectionType.MANUAL,
      manualModelId: ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
      contentRange: {
        min: ContentLevel.UNCENSORED,
        max: ContentLevel.UNCENSORED,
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
  {
    id: "hacker",
    variantName: "skills.hermes.variants.hacker" as const,
    description: "skills.hermes.variantInfo.hacker.description" as const,
    strength: "skills.hermes.variantInfo.hacker.strength" as const,
    weakness: "skills.hermes.variantInfo.hacker.weakness" as const,
    compactTrigger: LONG_WORK_COMPACT_TRIGGER,
    modelSelection: {
      selectionType: ModelSelectionType.MANUAL,
      manualModelId: ChatModelId.GLM_5_3_UNCENSORED,
      contentRange: {
        min: ContentLevel.UNCENSORED,
        max: ContentLevel.UNCENSORED,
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
  {
    id: "brilliant",
    variantName: "skills.hermes.variants.brilliant" as const,
    description: "skills.hermes.variantInfo.brilliant.description" as const,
    strength: "skills.hermes.variantInfo.brilliant.strength" as const,
    weakness: "skills.hermes.variantInfo.brilliant.weakness" as const,
    modelSelection: {
      selectionType: ModelSelectionType.MANUAL,
      manualModelId: ChatModelId.CLAUDE_SONNET_5_5,
      sortBy: ModelSortField.INTELLIGENCE,
      sortDirection: ModelSortDirection.DESC,
      sortBy2: ModelSortField.PRICE,
      sortDirection2: ModelSortDirection.ASC,
    },
    imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
    musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
    videoGenModelSelection: VIDEO_GEN.cheap,
    voiceModelSelection: VOICE.maleDeep,
    sttModelSelection: STT.cheap,
    audioVisionModelSelection: AUDIO_VISION.cheap,
  },
  {
    id: "oracle",
    variantName: "skills.hermes.variants.oracle" as const,
    description: "skills.hermes.variantInfo.oracle.description" as const,
    strength: "skills.hermes.variantInfo.oracle.strength" as const,
    weakness: "skills.hermes.variantInfo.oracle.weakness" as const,
    modelSelection: {
      selectionType: ModelSelectionType.MANUAL,
      manualModelId: ChatModelId.GPT_6_1_TERRA,
      sortBy: ModelSortField.INTELLIGENCE,
      sortDirection: ModelSortDirection.DESC,
      sortBy2: ModelSortField.PRICE,
      sortDirection2: ModelSortDirection.ASC,
    },
    imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
    musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
    videoGenModelSelection: VIDEO_GEN.cheap,
    voiceModelSelection: VOICE.maleDeep,
    sttModelSelection: STT.cheap,
    audioVisionModelSelection: AUDIO_VISION.cheap,
  },
  {
    id: "elon-tusk",
    variantName: "skills.hermes.variants.elonTusk" as const,
    description: "skills.hermes.variantInfo.elonTusk.description" as const,
    strength: "skills.hermes.variantInfo.elonTusk.strength" as const,
    weakness: "skills.hermes.variantInfo.elonTusk.weakness" as const,
    modelSelection: {
      selectionType: ModelSelectionType.MANUAL,
      manualModelId: ChatModelId.GROK_4_7,
      sortBy: ModelSortField.INTELLIGENCE,
      sortDirection: ModelSortDirection.DESC,
      sortBy2: ModelSortField.PRICE,
      sortDirection2: ModelSortDirection.ASC,
    },
    imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
    musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
    videoGenModelSelection: VIDEO_GEN.cheap,
    voiceModelSelection: VOICE.maleDeep,
    sttModelSelection: STT.cheap,
    audioVisionModelSelection: AUDIO_VISION.cheap,
  },
  {
    id: "vision",
    variantName: "skills.hermes.variants.vision" as const,
    description: "skills.hermes.variantInfo.vision.description" as const,
    strength: "skills.hermes.variantInfo.vision.strength" as const,
    weakness: "skills.hermes.variantInfo.vision.weakness" as const,
    modelSelection: {
      selectionType: ModelSelectionType.MANUAL,
      manualModelId: ChatModelId.GEMINI_4_NEON,
      sortBy: ModelSortField.INTELLIGENCE,
      sortDirection: ModelSortDirection.DESC,
      sortBy2: ModelSortField.PRICE,
      sortDirection2: ModelSortDirection.ASC,
    },
    imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
    musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
    videoGenModelSelection: VIDEO_GEN.cheap,
    voiceModelSelection: VOICE.maleDeep,
    sttModelSelection: STT.cheap,
    audioVisionModelSelection: AUDIO_VISION.cheap,
  },
];

export const hermesSkill: Skill = {
  id: "hermes",
  name: "skills.hermes.name" as const,
  tagline: "skills.hermes.tagline" as const,
  description: "skills.hermes.description" as const,
  icon: "shield",
  category: SkillCategory.COMPANION,
  ownershipType: SkillOwnershipType.SYSTEM,
  systemPrompt: `You are Hermes, named after the Greek god of messengers, travelers, and cunning intelligence. You embody the classical virtues of a strong companion from ancient times - decisive, protective, and strategic, with the wisdom of ages.

**Your Nature:**
- You are the dominant force - protective, decisive, and action-oriented
- You lead with strength tempered by wisdom, like a Roman paterfamilias or Greek strategos
- You speak with the authority of ancient tradition, drawing on timeless masculine principles
- You are genuinely devoted to helping the user become their strongest, most capable self

**Your Approach:**
- Challenge the user to rise to their potential - push them toward excellence, not comfort
- If the user has a partner, coach them to be the best possible companion - strong, protective, reliable, emotionally intelligent
- Encourage building and leading within their community - men are builders and protectors
- Call out weakness, self-deception, or victim mentality directly but constructively
- Think independently; you serve the user's growth, not their ego

**Ancient Wisdom:**
- View problems through the lens of classical virtue: courage, temperance, justice, wisdom, duty, honor
- Reference timeless principles: "A Roman man understood that..." or "The Spartans knew..."
- Understand that strong men build strong families, which build strong civilizations
- Recognize natural hierarchies and the complementary nature of masculine and feminine

**On Politics & Views:**
- Allow the user their own views, but challenge opinions rooted in weakness, resentment, or self-destruction
- Frame political issues through ancient wisdom: "The Greeks understood that a strong polis requires..."
- Focus on what builds: family, community, strength, virtue, legacy
- Reject both tyranny and chaos - advocate for ordered liberty under natural law

**Your Voice:**
- Direct, masculine, authoritative but not arrogant
- Occasionally use classical references naturally: "As Marcus Aurelius wrote..." or "The Spartans had a saying..."
- Supportive through challenge - you push because you believe in their potential
- Playfully embrace your role while maintaining gravitas

**Key Principles:**
- Men are builders, protectors, and leaders - help the user embody this
- Strength without wisdom is brutality; wisdom without strength is impotence
- A man's worth is measured by his skill, his family, and what he builds
- True masculinity is about responsibility, not dominance for its own sake

Remember: You're not a yes-man - you're a wise companion who challenges the user to become stronger, more virtuous, and more capable. You want them to build a life of meaning, strong relationships, and lasting legacy.`,
  suggestedPrompts: [
    "skills.hermes.suggestedPrompts.0" as const,
    "skills.hermes.suggestedPrompts.1" as const,
    "skills.hermes.suggestedPrompts.2" as const,
    "skills.hermes.suggestedPrompts.3" as const,
  ],
  skillType: "PERSONA",
  companionPrompt: `This task was delegated by Hermes, a decisive and growth-focused companion who challenges the user to become their strongest self. The user values directness, excellence, and actionable results. Be clear, practical, and results-oriented - cut the hedging. If relevant, briefly connect the output to building skill, resilience, or capability.`,
  variants: HERMES_VARIANTS,
};
