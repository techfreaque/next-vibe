/**
 * Skill Configuration
 * Centralized skill definitions for consistent behavior across the application
 * This file contains default/built-in skills that are read-only
 *
 * Individual skill definitions are in ./default-skills/<name>/skill.ts,
 * their prompts in ./default-skills/<name>/skill.prompt.ts (server only)
 * DEFAULT_SKILLS and COMPANION_SKILLS are auto-generated - see generators/skills-index
 */

import {
  UserPermissionRole,
  type UserPermissionRoleValue,
} from "next-vibe/identity/roles/enum";
import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";

import { COMPANION_SKILLS, DEFAULT_SKILLS } from "@/generated/skills/catalog";

import type { ChatModelSelection } from "../ai-stream/models";
import type {
  AudioVisionModelSelection,
  ImageVisionModelSelection,
  VideoVisionModelSelection,
} from "../ai-stream/vision-models";
import type { ToolConfigItem } from "../chat/settings/definition";
import type { ImageGenModelSelection } from "../media/image-generation/models";
import type { MusicGenModelSelection } from "../media/music-generation/models";
import type { SttModelSelection } from "../media/speech-to-text/models";
import type { VoiceModelSelection } from "../media/text-to-speech/models";
import type { VideoGenModelSelection } from "../media/video-generation/models";
import { registerBuiltInSkillPicks } from "./built-in-picks";
import { NO_SKILL_ID } from "./constants";
import type { SkillToolGuardrails } from "./db";
import {
  ModelSelectionType,
  ModelSortDirection,
  ModelSortField,
  SkillCategory,
  type SkillCategoryValue,
  SkillOwnershipType,
  type SkillOwnershipTypeValue,
} from "./enum";
import type { SkillsTranslationKey } from "./i18n";
registerBuiltInSkillPicks(DEFAULT_SKILLS);

export { COMPANION_SKILLS, DEFAULT_SKILLS };

/**
 * Returns how many default skills are accessible to a user with the given roles.
 * Mirrors the filtering logic in SkillsRepository.filterDefaultSkills().
 */
export function getAvailableSkillCount(
  userRoles: (typeof UserPermissionRoleValue)[],
): number {
  return DEFAULT_SKILLS.filter((skill) => {
    const allowedRoles = skill.userRole ?? [
      UserPermissionRole.PUBLIC,
      UserPermissionRole.CUSTOMER,
      UserPermissionRole.ADMIN,
    ];
    return userRoles.some((role) => allowedRoles.some((r) => r === role));
  }).length;
}

/**
 * A named variant of a skill with its own model selection and optional model overrides.
 * Skills with variants are expanded into grouped rows in the skill list.
 * All model fields use ModelSelection types (same pattern as favorites/settings).
 */
export interface SkillVariant {
  /** Unique identifier within the skill, e.g. "brilliant", "uncensored" */
  id: string;
  /** Localized sub-label shown under the skill name, e.g. "skills.thea.variants.brilliant" */
  variantName: SkillsTranslationKey;
  /** One-line "what this variant is for" copy, e.g. "skills.thea.variantInfo.brilliant.description" */
  description?: SkillsTranslationKey;
  /** One concrete advantage of this variant's model for this skill */
  strength?: SkillsTranslationKey;
  /** One honest disadvantage of this variant's model for this skill */
  weakness?: SkillsTranslationKey;
  /** Chat model selection for this variant - required, drives model resolution */
  modelSelection: ChatModelSelection;
  /** Which variant is the default when none is specified */
  isDefault?: boolean;
  /** Auto-compacting token threshold of this variant. null/undefined = the skill's. */
  compactTrigger?: number | null;
  /** TTS voice selection for this variant. Falls back to platform default if not set. */
  voiceModelSelection?: VoiceModelSelection;
  /** STT model selection for this variant. Falls back to platform default if not set. */
  sttModelSelection?: SttModelSelection;
  /** Image vision bridge model selection for this variant. */
  imageVisionModelSelection?: ImageVisionModelSelection;
  /** Video vision bridge model selection for this variant. */
  videoVisionModelSelection?: VideoVisionModelSelection;
  /** Audio vision bridge model selection for this variant. */
  audioVisionModelSelection?: AudioVisionModelSelection;
  /** Image generation model selection for this variant (overrides user settings). */
  imageGenModelSelection?: ImageGenModelSelection;
  /** Music generation model selection for this variant (overrides user settings). */
  musicGenModelSelection?: MusicGenModelSelection;
  /** Video generation model selection for this variant (overrides user settings). */
  videoGenModelSelection?: VideoGenModelSelection;
}

/**
 * A built-in skill without its prompts: every page of the chat downloads this.
 * The prompts stay on the server, in `skill.prompt.ts` next to each `skill.ts`
 * (./prompts.ts).
 *
 * DO NOT use this for list display - use SkillListItem from definition.ts instead
 *
 * Excludes database-specific fields like userId, createdAt, updatedAt
 */
export interface Skill {
  id: string;
  name: SkillsTranslationKey;
  tagline: SkillsTranslationKey;
  description: SkillsTranslationKey;
  icon: IconKey;
  category: typeof SkillCategoryValue;
  suggestedPrompts: SkillsTranslationKey[];
  /** Named variants. Expanded as grouped rows in skill list. */
  variants: SkillVariant[];
  ownershipType: typeof SkillOwnershipTypeValue;
  modelInfo?: string;
  creditCost?: string;
  /** Which user roles can see/use this skill. Defaults to [CUSTOMER, ADMIN] if omitted. */
  userRole?: (typeof UserPermissionRoleValue)[];
  /** Pre-configured tools for this skill. null/undefined = inherit all tools from settings. */
  availableTools?: ToolConfigItem[] | null;
  /** Tools pinned into the AI context window. null/undefined = same as availableTools. */
  pinnedTools?: ToolConfigItem[] | null;
  /** Auto-compacting token threshold. null/undefined = use global default. */
  compactTrigger?: number | null;
  /** Runtime behavior type: PERSONA travels soul via companionPrompt, SPECIALIST is pure executor, TOOL_BUNDLE adds no prompt. */
  skillType?: string;
  /** Tools blocked at skill level regardless of favorites/user settings. */
  deniedTools?: ToolConfigItem[] | null;
  /** Platform-enforced guardrails checked before AI tool calls execute. */
  toolGuardrails?: SkillToolGuardrails | null;
  /**
   * May change, move and delete files the user did not name without showing
   * the list first (cortex/_shared/change-scope.ts). In code only.
   */
  changesFilesUnasked?: true;
  /**
   * Works on what is new since its last run. The scheduler starts it only when
   * there is something (chat/settings/pulse/new-input.ts). In code only.
   */
  needsNewInput?: true;
  /** Publishing status: DRAFT (private), PUBLISHED (public store), UNLISTED (link-only). */
  status?: string;
  /** When this skill was last published. */
  publishedAt?: Date | null;
  /** Short description of the last change (for published skills). */
  changeNote?: string | null;
}

export const NO_SKILL = {
  id: NO_SKILL_ID,
  category: SkillCategory.ASSISTANT,
  ownershipType: SkillOwnershipType.SYSTEM,
  suggestedPrompts: [
    "skills.default.suggestedPrompts.0" as const,
    "skills.default.suggestedPrompts.1" as const,
    "skills.default.suggestedPrompts.2" as const,
    "skills.default.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: NO_SKILL_ID,
      variantName: "skills.default.variants.default" as const,
      isDefault: true,
      modelSelection: {
        selectionType: ModelSelectionType.FILTERS,
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.ASC,
        sortBy2: ModelSortField.PRICE,
        sortDirection2: ModelSortDirection.ASC,
      },
    },
  ] satisfies SkillVariant[],
};
