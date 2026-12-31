export const FIRST_STEPS_SKILL_ID = "first-steps" as const;

export const SKILLS_LIST_ALIAS = "skills" as const;
export const SKILLS_COLLECTION = "skills";
export const SKILL_CREATE_ALIAS = "skill-create" as const;
export const SKILL_DELETE_ALIAS = "skill-delete" as const;
export const SKILL_UPDATE_ALIAS = "skill-update" as const;
export const SKILL_GET_ALIAS = "skill-get" as const;
export const SKILL_VOTE_ALIAS = "skill-vote" as const;
export const SKILL_REPORT_ALIAS = "skill-report" as const;
export const SKILL_PUBLISH_ALIAS = "skill-publish" as const;
export const SKILL_MODERATION_ALIAS = "skill-moderation" as const;
export const SKILL_IMPORT_ALIAS = "skill-import" as const;
export const SKILL_IMPORT_CARD_ALIAS = "skill-import-card" as const;
export const SKILL_EXPORT_ALIAS = "skill-export" as const;

/**
 * Storage namespace (the thread-files `threadId` slot, so it must be a UUID)
 * for character avatars copied in by link imports. Files here are public-read:
 * they are copies of images the source platform already shows publicly, and
 * public characters need their avatar visible to every viewer.
 */
export const SKILL_AVATAR_STORAGE_NAMESPACE =
  "00000000-0000-4000-8000-00000000a7a1" as const;
export const NO_SKILL_ID = "default";
export const LEGACY_NO_SKILL_SLUG = "none";

/** Normalize skill selections from older chat clients and saved settings. */
export function normalizeSelectedSkill(
  skillId: string | null | undefined,
): string {
  if (
    skillId === undefined ||
    skillId === null ||
    skillId === "enums.skill.none"
  ) {
    return NO_SKILL_ID;
  }
  return skillId;
}

export const VIBE_CODER_SKILL_ID = "vibe-coder" as const;
export const SKILL_CREATOR_ID = "skill-creator" as const;

/** Auto-upgrade threshold: vote_count >= this → trust_level = VERIFIED */
export const SKILL_VERIFIED_VOTE_THRESHOLD = 10;
/** Auto-hide threshold: report_count >= this → status = UNLISTED */
export const SKILL_AUTO_HIDE_REPORT_THRESHOLD = 5;

/**
 * A tool reference in a skill's tool config (by alias/id, update-safe).
 * Mirrors `ToolConfigItem` from chat/settings, kept here as a structural type
 * so this leaf module has no imports — skill files import `tool` from here
 * instead of from `config.ts`, which would create a load-time cycle
 * (config → generated skills-index → skill.ts → config).
 */
export interface SkillToolConfigItem {
  toolId: string;
  requiresConfirmation: boolean;
}

/**
 * Helper to create a tool config item (uses aliases for update-safe references).
 */
export function tool(
  toolId: string,
  requiresConfirmation = false,
): SkillToolConfigItem {
  return { toolId, requiresConfirmation };
}

/** Name prefix of dev-only UI-preview skills; never indexable or public. */
export const TEST_SKILL_NAME_PREFIX = "[TEST SKILL]" as const;
