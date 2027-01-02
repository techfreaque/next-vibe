/**
 * Slug generation utilities for friendly IDs
 * Used by favorites and skills to generate human-readable identifiers
 */

import { normalizeSelectedSkill } from "../skills/constants";

/**
 * Generate a URL-safe slug from a string
 * - Lowercases
 * - Replaces spaces and special chars with dashes
 * - Collapses multiple dashes
 * - Trims dashes from ends
 * - Max 80 chars
 */
export function generateSlug(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      // Replace common special chars with dashes
      .replaceAll(/[^a-z0-9-]/g, "-")
      // Collapse multiple dashes
      .replaceAll(/-{2,}/g, "-")
      // Trim dashes from ends
      .replaceAll(/^-+|-+$/g, "")
      // Limit length
      .slice(0, 80)
  );
}

/**
 * Ensure a slug is unique within a list of existing slugs
 * Appends -2, -3, etc. on collision
 */
export function ensureUniqueSlug(
  base: string,
  existingSlugs: string[],
): string {
  if (!existingSlugs.includes(base)) {
    return base;
  }

  let counter = 2;
  let candidate = `${base}-${counter}`;
  while (existingSlugs.includes(candidate)) {
    counter++;
    candidate = `${base}-${counter}`;
  }
  return candidate;
}

/**
 * Check if a string looks like a UUID
 */
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Same character set the skill variant schema and slugify() produce. */
const SKILL_SLUG_REGEX = /^[a-z0-9-]+$/;
const MAX_SKILL_LOOKUP_ID_LENGTH = 256;

export function isUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

// ============================================================
// LEGACY SKILL ID ALIASES
// Maps old stored IDs (camelCase, apostrophes) → canonical slugs.
// The DB keeps whatever it stored - reads normalize transparently.
// Add entries here whenever a skill/variant ID is renamed.
// ============================================================

export const SKILL_ID_ALIASES: Record<string, string> = {
  // Skill IDs
  freeSpeechActivist: "free-speech-activist",
  "devil'sAdvocate": "devils-advocate",
  socraticQuestioner: "socratic-questioner",
  unbiasedHistorian: "unbiased-historian",
  // Variant IDs
  cheapSmart: "cheap-smart",
  // Legacy merged skill+variant IDs stored with hyphen instead of __ separator
  "researcher-budget": "researcher__budget",
  "thea-oracle": "thea__oracle",
  // March 2026 forum bots: the science bot maps cleanly onto Scientist
  "science-bot": "scientist",
};

/**
 * Skills that once existed and were removed without an obvious successor
 * (March 2026 forum bots). Old messages, threads and cron rows still store
 * these ids; readers show a "skill removed" state instead of a 404.
 */
export const REMOVED_SKILL_IDS: readonly string[] = [
  "gaming-bot",
  "politics-bot",
];

export function isRemovedSkillId(id: string): boolean {
  return REMOVED_SKILL_IDS.includes(id);
}

/**
 * Resolve a stored skill or variant ID to its canonical slug form.
 * Handles legacy camelCase / apostrophe IDs transparently.
 */
export function resolveIdAlias(id: string): string {
  return Object.hasOwn(SKILL_ID_ALIASES, id)
    ? (SKILL_ID_ALIASES[id] ?? id)
    : id;
}

// ============================================================
// SKILL ID MERGED FORMAT: "skillSlug__variantId"
// Double-underscore separator - URL-safe, can't appear in a slug
// ============================================================

export const SKILL_VARIANT_SEPARATOR = "__";

/**
 * Check if a string is a merged skill+variant ID ("skillSlug__variantId").
 * Returns true if the double-underscore separator is present.
 */
export function isSkillVariantId(value: string): boolean {
  return value.includes(SKILL_VARIANT_SEPARATOR);
}

/**
 * Split a merged skill ID ("skillSlug__variantId") into its parts.
 * Resolves legacy aliases on both skillId and variantId.
 * If no separator is present, variantId is null (use default variant).
 *
 * Examples:
 *   "thea"                    → { skillId: "thea", variantId: null }
 *   "thea__brilliant"         → { skillId: "thea", variantId: "brilliant" }
 *   "freeSpeechActivist"      → { skillId: "free-speech-activist", variantId: null }
 *   "thea__cheapSmart"        → { skillId: "thea", variantId: "cheap-smart" }
 */
export function parseSkillId(raw: string): {
  skillId: string;
  variantId: string | null;
} {
  // Resolve full-string alias first so legacy merged IDs like "researcher-budget"
  // expand to "researcher__budget" before the separator split.
  const resolved = resolveIdAlias(normalizeSelectedSkill(raw));
  const idx = resolved.indexOf(SKILL_VARIANT_SEPARATOR);
  if (idx === -1) {
    return { skillId: resolved, variantId: null };
  }
  const rawSkillId = resolved.slice(0, idx);
  const rawVariantId =
    resolved.slice(idx + SKILL_VARIANT_SEPARATOR.length) || null;
  return {
    skillId: resolveIdAlias(rawSkillId),
    variantId: rawVariantId ? resolveIdAlias(rawVariantId) : null,
  };
}

/**
 * The skill id a link meant. AI agents add ".md" to a linked page to ask for
 * its Markdown, and running text leaves punctuation on an address. No id holds
 * either.
 */
export function linkedSkillId(raw: string): string {
  return raw.replace(/(?:\.md|[.,:;!)\]]+)$/, "") || raw;
}

/**
 * Compose a merged skill ID from skill and variant parts.
 * Returns just skillId if no variantId.
 *
 * Examples:
 *   ("thea", null)        → "thea"
 *   ("thea", "brilliant") → "thea__brilliant"
 */
export function formatSkillId(
  skillId: string,
  variantId?: string | null,
): string {
  if (!variantId) {
    return skillId;
  }
  return `${skillId}${SKILL_VARIANT_SEPARATOR}${variantId}`;
}

/**
 * Legacy cortex skill file names: "/skills/<slug>-<variantId>.md" was the file
 * name before files used the merged "<slug>__<variantId>" id. Those names live
 * on in cortex embeddings and stored tool results, and the cortex skill widget
 * passes them to GET /skills/[id]. The slug boundary is ambiguous, so the
 * lookup tries every dash-prefix as a slug and keeps the one whose skill really
 * has the rest as a variant.
 */
export function legacyVariantFileSlugCandidates(id: string): string[] {
  if (!SKILL_SLUG_REGEX.test(id) || isSkillVariantId(id)) {
    return [];
  }
  const parts = id.split("-");
  const candidates: string[] = [];
  for (let i = 1; i < parts.length; i++) {
    const slug = parts.slice(0, i).join("-");
    if (slug && parts.slice(i).join("-")) {
      candidates.push(slug);
    }
  }
  return candidates;
}

/**
 * Pick the skill a legacy "<slug>-<variantId>" file name refers to. The longest
 * matching slug wins; returns the merged id parts or null.
 */
export function matchLegacyVariantFileId(
  id: string,
  skills: ReadonlyArray<{ slug: string | null; variantIds: readonly string[] }>,
): { skillId: string; variantId: string } | null {
  let best: { skillId: string; variantId: string } | null = null;
  for (const skill of skills) {
    if (!skill.slug || !id.startsWith(`${skill.slug}-`)) {
      continue;
    }
    const variantId = id.slice(skill.slug.length + 1);
    if (
      skill.variantIds.includes(variantId) &&
      (!best || skill.slug.length > best.skillId.length)
    ) {
      best = { skillId: skill.slug, variantId };
    }
  }
  return best;
}

/**
 * True when a raw skill reference can match a real skill in GET /skills/[id]:
 * resolves legacy aliases via parseSkillId, then requires a UUID or lowercase
 * slug (and a slug variant if present, matching the variant schema), rejecting
 * model-invented display names with whitespace, paths, literal
 * "null"/"undefined", and removed bots.
 */
export function isValidSkillLookupId(
  raw: string | null | undefined,
): raw is string {
  if (
    !raw ||
    raw === "null" ||
    raw === "undefined" ||
    raw.length > MAX_SKILL_LOOKUP_ID_LENGTH ||
    /[\s/\\]/.test(raw)
  ) {
    return false;
  }
  const { skillId, variantId } = parseSkillId(raw);
  if (!skillId || isRemovedSkillId(skillId)) {
    return false;
  }
  const validBase = isUuid(skillId) || SKILL_SLUG_REGEX.test(skillId);
  if (!validBase) {
    return false;
  }
  if (variantId !== null && !SKILL_SLUG_REGEX.test(variantId)) {
    return false;
  }
  return true;
}

/**
 * Generate a favorite slug from skill + variant info
 * Format: "{skillSlug}-{variantSlug}" or just "{customName}" slugified
 */
export function generateFavoriteSlug(params: {
  customVariantName?: string | null;
  skillSlug: string;
  variantId?: string | null;
}): string {
  if (params.customVariantName) {
    return generateSlug(params.customVariantName);
  }

  const base = params.skillSlug || "favorite";
  if (params.variantId) {
    const variantSlug = generateSlug(params.variantId);
    return variantSlug ? `${base}-${variantSlug}` : base;
  }
  return base;
}
