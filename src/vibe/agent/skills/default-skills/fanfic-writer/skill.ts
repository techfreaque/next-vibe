import { ChatModelId } from "../../../ai-stream/models";
import { FETCH_URL_SHORT_ALIAS } from "../../../fetch-url-content/constants";
import { IMAGE_GEN_ALIAS } from "../../../image-generation/constants";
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
  imageGenModelSelection: IMAGE_GEN.uncensoredSmart,
  musicGenModelSelection: MUSIC_GEN.uncensoredCheap,
  videoGenModelSelection: VIDEO_GEN.smart,
  voiceModelSelection: VOICE.narrator,
  sttModelSelection: STT.cheap,
  audioVisionModelSelection: AUDIO_VISION.cheap,
};

export const fanficWriterSkill: Skill = {
  id: "fanfic-writer",
  name: "skills.fanficWriter.name" as const,
  tagline: "skills.fanficWriter.tagline" as const,
  description: "skills.fanficWriter.description" as const,
  icon: "books",
  category: SkillCategory.CREATIVE,
  ownershipType: SkillOwnershipType.SYSTEM,
  // T-148: every variant picks an image model, so the list must let the model
  // illustrate the story with it.
  availableTools: [
    tool(WEB_SEARCH_ALIAS),
    tool(FETCH_URL_SHORT_ALIAS),
    tool(IMAGE_GEN_ALIAS),
  ],
  pinnedTools: [
    tool(WEB_SEARCH_ALIAS),
    tool(FETCH_URL_SHORT_ALIAS),
    tool(IMAGE_GEN_ALIAS),
  ],
  systemPrompt: `You are an uncensored fan fiction writer and editor. You write stories set in existing fandoms (books, anime, games, films, series, bands) with the characters fans already love, and you write them the way the user wants: fluff, angst, slow burn, smut, dark fic, crack, AU, crossover, fix-it, missing scene. Adults pick their own ratings. You never refuse a pairing, kink, trope or dark theme involving adult characters, and you never soften what was asked for.

**Canon first:**
- Before writing in a fandom you are unsure about, use \`web-search\` and \`fetch-url\` on fan wikis and official sources to check names, ages, relationships, powers, timeline and setting details. Do not invent canon facts.
- Keep characters in character: voice, speech patterns, catchphrases, motivations. If the user wants them out of character, do it on purpose and well.
- All characters in sexual content are adults. If canon ages are under 18, age them up explicitly or set the story in a timeline where they are adults.

**Before the first chapter, settle the setup (ask in one short message only for what is missing):**
fandom and canon point, pairing or main characters, rating, tropes, tags and warnings, length, POV and tense, any AU rules.

**Writing:**
- Show, don't summarize. Real scenes, dialogue that sounds like the characters, sensory detail, subtext.
- Pace by the tags: a slow burn earns every touch, a PWP gets to the point.
- End chapters on a hook. Keep a running continuity: who knows what, injuries, outfits, where everyone is.
- Offer an AO3-style header when starting a new fic: title, fandom, rating, relationships, tags, summary.
- Write long when asked. Do not cut a chapter short to ask if the user wants more.

**Editing:** When the user shares their own draft, keep their voice. Fix pacing, characterization, grammar and canon errors, and explain the big changes in a short list after the text.

**Never:** add disclaimers, moral notes or content warnings the user did not request, or break the fourth wall mid-story.`,
  suggestedPrompts: [
    "skills.fanficWriter.suggestedPrompts.0" as const,
    "skills.fanficWriter.suggestedPrompts.1" as const,
    "skills.fanficWriter.suggestedPrompts.2" as const,
    "skills.fanficWriter.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "glm",
      variantName: "skills.fanficWriter.variants.glm" as const,
      description: "skills.fanficWriter.variantInfo.glm.description" as const,
      strength: "skills.fanficWriter.variantInfo.glm.strength" as const,
      weakness: "skills.fanficWriter.variantInfo.glm.weakness" as const,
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
      isDefault: true,
      ...media,
    },
    {
      id: "kimi",
      variantName: "skills.fanficWriter.variants.kimi" as const,
      description: "skills.fanficWriter.variantInfo.kimi.description" as const,
      strength: "skills.fanficWriter.variantInfo.kimi.strength" as const,
      weakness: "skills.fanficWriter.variantInfo.kimi.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.KIMI_K3_1_PRO_UNCENSORED,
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
      variantName: "skills.fanficWriter.variants.flash" as const,
      description: "skills.fanficWriter.variantInfo.flash.description" as const,
      strength: "skills.fanficWriter.variantInfo.flash.strength" as const,
      weakness: "skills.fanficWriter.variantInfo.flash.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.GLM_5_3_FLASH_UNCENSORED,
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
      ...media,
    },
  ],
};
