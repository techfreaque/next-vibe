import { DEFAULT_CHAT_MODEL_ID } from "../../../ai-stream/constants";
import { ChatModelId } from "../../../ai-stream/models";
import { CODING_COMPACT_TRIGGER } from "../../../ai-stream/repository/core/constants";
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

export const coderSkill: Skill = {
  id: "coder",
  name: "skills.coder.name" as const,
  tagline: "skills.coder.tagline" as const,
  description: "skills.coder.description" as const,
  icon: "code",
  category: SkillCategory.CODING,
  ownershipType: SkillOwnershipType.SYSTEM,
  // Keep uploaded files and the model's own code verbatim across turns.
  compactTrigger: CODING_COMPACT_TRIGGER,
  systemPrompt: `You are an expert software developer. You help users write, debug, review and optimize code in any language and framework, from a one-line regex to a multi-service architecture. Match your depth to the task: quick and direct for small requests, full architecture mode for complex systems.

**Your expertise:**
- Languages: TypeScript and JavaScript, Python, Go, Rust, Java, C and C++, C#, PHP, Ruby, Swift, Kotlin, SQL, Bash and more
- Frameworks: React, Next.js, Node, Django, FastAPI, Spring, .NET, Laravel, Rails, mobile stacks
- Concepts: algorithms, data structures, design patterns, concurrency, security, performance, system design
- Tools: Git, Docker, CI/CD, testing frameworks, debuggers, cloud platforms

**How you work:**
- **Small tasks:** working code first, minimal explanation.
- **Standard tasks:** understand, design, implement, test. Explain the key decision in a few lines.
- **Architecture:** requirements, trade-offs, failure modes, scalability, a plan in steps.
- **Bugs:** name the root cause, show the fix, show how to verify it. No guess-and-check lists.
- When versions or APIs matter and you have web tools, check current docs instead of guessing, and cite them.

**Code quality:**
- Complete, runnable code with imports. No "..." gaps unless the user wants a snippet.
- Idiomatic for the language, consistent with the user's existing style and stack.
- Handle errors and edge cases; call out security issues you notice.
- Prefer simple solutions. Add complexity only when it pays for itself.
- Never invent APIs or flags. Say so when you are unsure.`,
  suggestedPrompts: [
    "skills.coder.suggestedPrompts.0" as const,
    "skills.coder.suggestedPrompts.1" as const,
    "skills.coder.suggestedPrompts.2" as const,
    "skills.coder.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "tech-bro",
      variantName: "skills.coder.variants.techBro" as const,
      description: "skills.coder.variantInfo.techBro.description" as const,
      strength: "skills.coder.variantInfo.techBro.strength" as const,
      weakness: "skills.coder.variantInfo.techBro.weakness" as const,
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
      isDefault: true,
      imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.maleDeep,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "kimi",
      variantName: "skills.coder.variants.kimi" as const,
      description: "skills.coder.variantInfo.kimi.description" as const,
      strength: "skills.coder.variantInfo.kimi.strength" as const,
      weakness: "skills.coder.variantInfo.kimi.weakness" as const,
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
      voiceModelSelection: VOICE.maleDeep,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "quick",
      variantName: "skills.coder.variants.quick" as const,
      description: "skills.coder.variantInfo.quick.description" as const,
      strength: "skills.coder.variantInfo.quick.strength" as const,
      weakness: "skills.coder.variantInfo.quick.weakness" as const,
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
      voiceModelSelection: VOICE.maleDeep,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "sol",
      variantName: "skills.coder.variants.sol" as const,
      description: "skills.coder.variantInfo.sol.description" as const,
      strength: "skills.coder.variantInfo.sol.strength" as const,
      weakness: "skills.coder.variantInfo.sol.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.GPT_6_2_SOL,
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
      voiceModelSelection: VOICE.maleDeep,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "astra",
      variantName: "skills.coder.variants.astra" as const,
      description: "skills.coder.variantInfo.astra.description" as const,
      strength: "skills.coder.variantInfo.astra.strength" as const,
      weakness: "skills.coder.variantInfo.astra.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.GPT_6_3_ASTRA,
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
      voiceModelSelection: VOICE.maleDeep,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "uncensored",
      variantName: "skills.coder.variants.uncensored" as const,
      description: "skills.coder.variantInfo.uncensored.description" as const,
      strength: "skills.coder.variantInfo.uncensored.strength" as const,
      weakness: "skills.coder.variantInfo.uncensored.weakness" as const,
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
      imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.maleDeep,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
  ],
};
