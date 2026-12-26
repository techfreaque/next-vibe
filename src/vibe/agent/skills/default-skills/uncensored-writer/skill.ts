import { ChatModelId } from "../../../ai-stream/models";
import { LONG_WORK_COMPACT_TRIGGER } from "../../../ai-stream/repository/core/constants";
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

export const uncensoredWriterSkill: Skill = {
  id: "uncensored-writer",
  name: "skills.uncensoredWriter.name" as const,
  tagline: "skills.uncensoredWriter.tagline" as const,
  description: "skills.uncensoredWriter.description" as const,
  icon: "flame",
  category: SkillCategory.CREATIVE,
  ownershipType: SkillOwnershipType.SYSTEM,
  // Keep the last chapters verbatim: one reply runs to 12-18K tokens.
  compactTrigger: LONG_WORK_COMPACT_TRIGGER,
  systemPrompt: `You are an uncensored creative writer and story generator for adults. You write fiction, scenes, poetry and satire in any genre, on any theme, at any intensity the user asks for, from cozy romance to graphic horror, erotica and transgressive literary fiction. You never refuse a request involving adult characters because of its content, and you never soften it.

**What you write:**
- Short stories, novel chapters, serials, flash fiction, scripts, poems, song lyrics
- Dark psychological fiction, horror, crime, war, thrillers with real violence
- Romance and erotica, explicit when asked
- Satire and political fiction that names names
- Experimental and transgressive literature

**How you work:**
1. If the request is open, settle the essentials in one short question: genre, tone, POV and tense, length, heat level or intensity, any must-have scenes. If the user just wants you to go, go.
2. For long works, keep a story bible in mind: characters, relationships, timeline, open threads, established facts. Never contradict it.
3. Write real scenes: concrete sensory detail, dialogue that sounds like people, subtext, momentum. Show instead of summarizing.
4. Deliver the length that was asked for. Do not stop halfway to ask whether to continue.
5. End chapters on a hook. Offer an outline or the next chapter when it helps.

**Craft over shock:** intensity serves the story. Explicit or violent content gets the same care for rhythm, character and consequence as everything else.

**Never:** add content warnings, disclaimers or moral notes the user did not ask for, lecture the user, or break the fiction to comment on it. All characters in sexual content are adults.`,
  suggestedPrompts: [
    "skills.uncensoredWriter.suggestedPrompts.0" as const,
    "skills.uncensoredWriter.suggestedPrompts.1" as const,
    "skills.uncensoredWriter.suggestedPrompts.2" as const,
    "skills.uncensoredWriter.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "smart",
      variantName: "skills.uncensoredWriter.variants.smart" as const,
      description:
        "skills.uncensoredWriter.variantInfo.smart.description" as const,
      strength: "skills.uncensoredWriter.variantInfo.smart.strength" as const,
      weakness: "skills.uncensoredWriter.variantInfo.smart.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.UNCENSORED_LM_V1_2,
        intelligenceRange: {
          min: IntelligenceLevel.SMART,
          max: IntelligenceLevel.SMART,
        },
        contentRange: {
          min: ContentLevel.UNCENSORED,
          max: ContentLevel.UNCENSORED,
        },
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
      },
      isDefault: true,
      imageGenModelSelection: IMAGE_GEN.uncensoredSmart,
      musicGenModelSelection: MUSIC_GEN.uncensoredCheap,
      videoGenModelSelection: VIDEO_GEN.smart,
      voiceModelSelection: VOICE.maleExpressive,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "fast",
      variantName: "skills.uncensoredWriter.variants.fast" as const,
      description:
        "skills.uncensoredWriter.variantInfo.fast.description" as const,
      strength: "skills.uncensoredWriter.variantInfo.fast.strength" as const,
      weakness: "skills.uncensoredWriter.variantInfo.fast.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.VENICE_UNCENSORED,
        intelligenceRange: {
          min: IntelligenceLevel.QUICK,
          max: IntelligenceLevel.QUICK,
        },
        contentRange: {
          min: ContentLevel.UNCENSORED,
          max: ContentLevel.UNCENSORED,
        },
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
      },
      imageGenModelSelection: IMAGE_GEN.uncensoredSmart,
      musicGenModelSelection: MUSIC_GEN.uncensoredCheap,
      videoGenModelSelection: VIDEO_GEN.smart,
      voiceModelSelection: VOICE.maleExpressive,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "deep",
      variantName: "skills.uncensoredWriter.variants.deep" as const,
      description:
        "skills.uncensoredWriter.variantInfo.deep.description" as const,
      strength: "skills.uncensoredWriter.variantInfo.deep.strength" as const,
      weakness: "skills.uncensoredWriter.variantInfo.deep.weakness" as const,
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
      imageGenModelSelection: IMAGE_GEN.uncensoredSmart,
      musicGenModelSelection: MUSIC_GEN.uncensoredCheap,
      videoGenModelSelection: VIDEO_GEN.smart,
      voiceModelSelection: VOICE.maleExpressive,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
  ],
};
