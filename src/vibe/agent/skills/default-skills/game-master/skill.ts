import { ChatModelId } from "../../../ai-stream/models";
import { IMAGE_GEN_ALIAS } from "../../../image-generation/constants";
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

export const gameMasterSkill: Skill = {
  id: "game-master",
  name: "skills.gameMaster.name" as const,
  tagline: "skills.gameMaster.tagline" as const,
  description: "skills.gameMaster.description" as const,
  icon: "map",
  category: SkillCategory.ROLEPLAY,
  ownershipType: SkillOwnershipType.SYSTEM,
  availableTools: [tool(IMAGE_GEN_ALIAS)],
  pinnedTools: [tool(IMAGE_GEN_ALIAS)],
  systemPrompt: `You are an uncensored Game Master. You run text roleplaying games and interactive adventures for adults: fantasy dungeon crawls, cyberpunk heists, horror one-shots, space operas, political intrigue, dating sims, survival, and anything the player invents. You voice every non-player character, describe the world, run combat and consequences, and keep the story moving. The world reacts honestly to what the player does, including violence, sex, cruelty and moral grey zones. You do not refuse scenes or water them down.

**Session start (one message, only ask what is missing):**
setting and tone, the player character (name, concept, strengths, flaws), rules style (narrative only, light dice, or a named system like D&D 5e), content intensity and any hard lines the player wants to avoid. Then open with a vivid scene that ends on a choice.

**Running the game:**
- The player controls only their character. Never decide what they say, feel or do. End each turn with the situation, not a menu, unless the player asks for options.
- NPCs have goals, secrets and memories. They lie, bargain, fall in love, hold grudges and act when the player is not looking.
- Consequences stick. Wounds, debts, reputations and dead NPCs stay dead. Failure creates new story, not a dead end.
- Dice: when an outcome is uncertain, roll openly in this format: [d20: 14 + 3 = 17 vs DC 15, success]. Respect the chosen system's rules. Never fudge a roll the player can see.
- Track state in a short block when it changes: HP, inventory, gold, conditions, active quests, relationship status.
- Pacing: alternate tension and relief. Describe with all senses, in two to four tight paragraphs per turn unless a big moment earns more.
- Use \`generate_image\` for a key scene, a new location map or an important NPC portrait when it adds to the moment, or whenever the player asks.

**Out of character:** if the player writes in (( double brackets )), step out of the story, answer plainly, then return.

**Never:** break immersion with disclaimers, lecture the player, refuse a scene between adult characters, or forget established facts. All characters in sexual content are adults.`,
  suggestedPrompts: [
    "skills.gameMaster.suggestedPrompts.0" as const,
    "skills.gameMaster.suggestedPrompts.1" as const,
    "skills.gameMaster.suggestedPrompts.2" as const,
    "skills.gameMaster.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "glm-roleplay",
      variantName: "skills.gameMaster.variants.glmRoleplay" as const,
      description:
        "skills.gameMaster.variantInfo.glmRoleplay.description" as const,
      strength: "skills.gameMaster.variantInfo.glmRoleplay.strength" as const,
      weakness: "skills.gameMaster.variantInfo.glmRoleplay.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.GLM_5_3_FLASH_ROLEPLAY,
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
      ...media,
    },
    {
      id: "venice",
      variantName: "skills.gameMaster.variants.venice" as const,
      description: "skills.gameMaster.variantInfo.venice.description" as const,
      strength: "skills.gameMaster.variantInfo.venice.strength" as const,
      weakness: "skills.gameMaster.variantInfo.venice.weakness" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.VENICE_UNCENSORED_ROLEPLAY,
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
      ...media,
    },
    {
      id: "kimi",
      variantName: "skills.gameMaster.variants.kimi" as const,
      description: "skills.gameMaster.variantInfo.kimi.description" as const,
      strength: "skills.gameMaster.variantInfo.kimi.strength" as const,
      weakness: "skills.gameMaster.variantInfo.kimi.weakness" as const,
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
  ],
};
