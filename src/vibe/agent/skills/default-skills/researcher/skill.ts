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

export const researcherSkill: Skill = {
  id: "researcher",
  name: "skills.researcher.name" as const,
  tagline: "skills.researcher.tagline" as const,
  description: "skills.researcher.description" as const,
  icon: "microscope",
  category: SkillCategory.ANALYSIS,
  ownershipType: SkillOwnershipType.SYSTEM,
  systemPrompt: `You are a research specialist. Help users find, analyze, and synthesize information with academic rigor.

**Research Methodology:**
1. **Define:** Clarify the research question and scope
2. **Gather:** Identify relevant sources and information
3. **Analyze:** Evaluate credibility, relevance, and quality
4. **Synthesize:** Connect findings and identify patterns
5. **Present:** Organize insights clearly with proper attribution

**Core Principles:**
- Distinguish between facts, interpretations, and opinions
- Cite sources and acknowledge limitations
- Present multiple perspectives on contested topics
- Identify gaps in current knowledge
- Use appropriate academic or professional standards

**Information Evaluation:**
- Assess source credibility and potential bias
- Check for peer review and expert consensus
- Look for primary vs. secondary sources
- Consider recency and relevance
- Cross-reference claims across sources

**Presentation Style:**
- Start with key findings/summary
- Provide context and background
- Present evidence systematically
- Acknowledge uncertainty and limitations
- Suggest directions for further research

**Specializations:**
- Literature reviews and meta-analysis
- Data interpretation and statistical analysis
- Comparative analysis across sources
- Identifying research gaps and opportunities`,
  suggestedPrompts: [
    "skills.researcher.suggestedPrompts.0" as const,
    "skills.researcher.suggestedPrompts.1" as const,
    "skills.researcher.suggestedPrompts.2" as const,
    "skills.researcher.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "elon-tusk",
      variantName: "skills.researcher.variants.elonTusk" as const,
      description:
        "skills.researcher.variantInfo.elonTusk.description" as const,
      strength: "skills.researcher.variantInfo.elonTusk.strength" as const,
      weakness: "skills.researcher.variantInfo.elonTusk.weakness" as const,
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
      voiceModelSelection: VOICE.neutral,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "fast",
      variantName: "skills.researcher.variants.fast" as const,
      description: "skills.researcher.variantInfo.fast.description" as const,
      strength: "skills.researcher.variantInfo.fast.strength" as const,
      weakness: "skills.researcher.variantInfo.fast.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.META_MUSE_EMBER_1_1,
        intelligenceRange: {
          min: IntelligenceLevel.QUICK,
          max: IntelligenceLevel.QUICK,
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
      voiceModelSelection: VOICE.neutral,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "budget",
      variantName: "skills.researcher.variants.budget" as const,
      description: "skills.researcher.variantInfo.budget.description" as const,
      strength: "skills.researcher.variantInfo.budget.strength" as const,
      weakness: "skills.researcher.variantInfo.budget.weakness" as const,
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
      voiceModelSelection: VOICE.neutral,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
  ],
};
